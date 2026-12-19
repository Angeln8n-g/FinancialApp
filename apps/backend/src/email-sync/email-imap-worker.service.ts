import {
  BadRequestException,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
  Optional,
} from '@nestjs/common';
import { EmailConnectionStatus, EmailSyncResultStatus } from '@prisma/client';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EventsGateway } from '../events/events.gateway';
import { decryptSecret } from './email-crypto.util';
import { EmailSyncService } from './email-sync.service';

interface ActiveWorkerSession {
  connectionId: string;
  client: ImapFlow | null;
  reconnectTimer: NodeJS.Timeout | null;
  heartbeatTimer: NodeJS.Timeout | null;
  isStopping: boolean;
  retryCount: number;
  syncQueue: Promise<void>;
}

@Injectable()
export class EmailImapWorkerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(EmailImapWorkerService.name);
  private sessions: Map<string, ActiveWorkerSession> = new Map();

  constructor(
    private prisma: PrismaService,
    private emailSyncService: EmailSyncService,
    @Optional() private notificationsService?: NotificationsService,
    @Optional() private eventsGateway?: EventsGateway,
  ) {}

  onModuleInit() {
    if (
      process.env.NODE_ENV === 'test' ||
      process.env.JEST_WORKER_ID !== undefined
    ) {
      return;
    }

    setTimeout(() => {
      this.bootActiveConnections().catch((err) =>
        this.logger.error('Error iniciando workers IMAP:', err),
      );
    }, 4000);
  }

  async onModuleDestroy() {
    const ids = Array.from(this.sessions.keys());
    await Promise.all(ids.map((id) => this.stopWorker(id)));
  }

  private async bootActiveConnections() {
    const connections = await this.prisma.emailConnection.findMany({
      where: { isActive: true },
      select: { id: true, emailAddress: true },
    });

    if (connections.length > 0) {
      this.logger.log(
        `Iniciando escucha IMAP en tiempo real para ${connections.length} cuenta(s) de correo...`,
      );
    }

    for (const conn of connections) {
      this.startWorker(conn.id).catch((err) =>
        this.logger.warn(
          `No se pudo iniciar worker IMAP para ${conn.emailAddress}: ${err?.message}`,
        ),
      );
    }
  }

  private createImapClient(params: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
  }): ImapFlow {
    return new ImapFlow({
      host: params.host,
      port: params.port,
      secure: params.secure,
      auth: {
        user: params.user,
        pass: params.pass,
      },
      logger: false,
      connectionTimeout: 15000,
      greetingTimeout: 10000,
    });
  }

  private isAuthError(err: any): boolean {
    if (!err) return false;
    if (err.authenticationFailed) return true;
    const msg = `${err.message || ''} ${err.responseText || ''} ${err.response || ''}`;
    return /(AUTHENTICATIONFAILED|Invalid credentials|Application-specific|auth|LOGIN failed|User is authenticated but not connected)/i.test(
      msg,
    );
  }

  private formatImapError(err: any): string {
    if (this.isAuthError(err)) {
      return 'Error de autenticación IMAP. Verifica que estés usando una "Contraseña de aplicación" de 16 caracteres (no tu clave normal) y que IMAP esté habilitado en tu correo.';
    }
    if (err?.code === 'ENOTFOUND' || err?.code === 'ECONNREFUSED') {
      return `No se pudo conectar al servidor IMAP (${err?.hostname || err?.address || 'host'}). Verifica el host y puerto.`;
    }
    if (err?.code === 'ETIMEDOUT' || err?.code === 'ESOCKET') {
      return 'Tiempo de espera agotado al conectar con el servidor IMAP.';
    }
    return err?.message || 'Error desconocido al conectar vía IMAP.';
  }

  /**
   * Tests IMAP credentials and returns mailbox UID baseline.
   */
  async verifyImapCredentials(params: {
    emailAddress: string;
    appPassword: string;
    imapHost: string;
    imapPort: number;
    imapSecure: boolean;
    mailboxFolder: string;
  }): Promise<{ uidNext: number; uidValidity: string; exists: number }> {
    const client = this.createImapClient({
      host: params.imapHost,
      port: params.imapPort,
      secure: params.imapSecure,
      user: params.emailAddress.trim(),
      pass: params.appPassword.trim(),
    });

    try {
      await client.connect();
      const mailbox = await client.mailboxOpen(params.mailboxFolder || 'INBOX', {
        readOnly: true,
      });

      const uidNext = Number(mailbox?.uidNext ?? 1);
      const uidValidity = String(mailbox?.uidValidity ?? '0');
      const exists = Number(mailbox?.exists ?? 0);

      await client.logout().catch(() => {});
      return { uidNext, uidValidity, exists };
    } catch (err: any) {
      try {
        client.close();
      } catch {
        // ignore
      }
      throw new BadRequestException(this.formatImapError(err));
    }
  }

  async stopWorker(connectionId: string) {
    const session = this.sessions.get(connectionId);
    if (!session) return;

    session.isStopping = true;
    if (session.reconnectTimer) {
      clearTimeout(session.reconnectTimer);
      session.reconnectTimer = null;
    }
    if (session.heartbeatTimer) {
      clearInterval(session.heartbeatTimer);
      session.heartbeatTimer = null;
    }

    if (session.client) {
      try {
        await Promise.race([
          session.client.logout().catch(() => {}),
          new Promise((resolve) => setTimeout(resolve, 2000)),
        ]);
      } catch {
        // ignore
      }
      try {
        session.client.close();
      } catch {
        // ignore
      }
      session.client = null;
    }

    this.sessions.delete(connectionId);
  }

  async startWorker(connectionId: string) {
    await this.stopWorker(connectionId);

    const conn = await this.prisma.emailConnection.findUnique({
      where: { id: connectionId },
    });
    if (!conn || !conn.isActive) return;

    const session: ActiveWorkerSession = {
      connectionId,
      client: null,
      reconnectTimer: null,
      heartbeatTimer: null,
      isStopping: false,
      retryCount: 0,
      syncQueue: Promise.resolve(),
    };
    this.sessions.set(connectionId, session);

    await this.connectAndListen(session);
  }

  private async connectAndListen(session: ActiveWorkerSession) {
    if (session.isStopping) return;

    const conn = await this.prisma.emailConnection.findUnique({
      where: { id: session.connectionId },
    });
    if (!conn || !conn.isActive) {
      await this.stopWorker(session.connectionId);
      return;
    }

    let plainPassword: string;
    try {
      plainPassword = decryptSecret(conn.encryptedPassword);
    } catch (err: any) {
      await this.prisma.emailConnection.update({
        where: { id: conn.id },
        data: {
          status: EmailConnectionStatus.ERROR,
          lastError: 'No se pudo descifrar la credencial almacenada. Reingresa tu App Password.',
        },
      });
      return;
    }

    const client = this.createImapClient({
      host: conn.imapHost,
      port: conn.imapPort,
      secure: conn.imapSecure,
      user: conn.emailAddress,
      pass: plainPassword,
    });
    session.client = client;

    client.on('error', (err: any) => {
      if (!session.isStopping) {
        this.logger.warn(
          `IMAP error en conexión ${conn.emailAddress}: ${err?.message || err}`,
        );
      }
    });

    client.on('exists', () => {
      if (!session.isStopping) {
        this.enqueueCatchUp(session.connectionId);
      }
    });

    client.on('close', () => {
      if (session.isStopping) return;
      this.logger.warn(`Sesión IMAP cerrada para ${conn.emailAddress}. Programando reconexión...`);
      this.scheduleReconnect(session);
    });

    try {
      await client.connect();
      await client.mailboxOpen(conn.mailboxFolder || 'INBOX', { readOnly: true });

      session.retryCount = 0;

      await this.prisma.emailConnection.update({
        where: { id: conn.id },
        data: {
          status: EmailConnectionStatus.IDLE_LISTENING,
          lastConnectedAt: new Date(),
          lastError: null,
        },
      });

      this.eventsGateway?.notifyHouseholdChange(
        conn.householdId,
        'email_sync',
        'STATUS',
      );

      this.logger.log(`IMAP IDLE activo escuchando: ${conn.emailAddress}`);

      // Initial catch-up of messages arrived while offline
      this.enqueueCatchUp(session.connectionId);

      // Periodic safety heartbeat every 2 minutes
      if (session.heartbeatTimer) clearInterval(session.heartbeatTimer);
      session.heartbeatTimer = setInterval(() => {
        if (!session.isStopping) {
          this.enqueueCatchUp(session.connectionId);
        }
      }, 2 * 60 * 1000);
    } catch (err: any) {
      try {
        client.close();
      } catch {
        // ignore
      }
      session.client = null;

      const humanError = this.formatImapError(err);

      if (this.isAuthError(err)) {
        await this.prisma.emailConnection.update({
          where: { id: conn.id },
          data: {
            status: EmailConnectionStatus.AUTH_ERROR,
            isActive: false,
            lastError: humanError,
          },
        });
        if (this.notificationsService) {
          await this.notificationsService
            .createNotification({
              userId: conn.userId,
              householdId: conn.householdId,
              title: 'Error de autenticación en correo conectado',
              body: `${conn.emailAddress}: ${humanError}`,
              type: 'EMAIL_AUTO_SYNC',
            })
            .catch(() => {});
        }
        this.eventsGateway?.notifyHouseholdChange(
          conn.householdId,
          'email_sync',
          'ERROR',
        );
        this.sessions.delete(session.connectionId);
        return;
      }

      await this.prisma.emailConnection.update({
        where: { id: conn.id },
        data: {
          status: EmailConnectionStatus.RECONNECTING,
          lastError: humanError,
        },
      });
      this.scheduleReconnect(session);
    }
  }

  private scheduleReconnect(session: ActiveWorkerSession) {
    if (session.isStopping) return;
    if (session.heartbeatTimer) {
      clearInterval(session.heartbeatTimer);
      session.heartbeatTimer = null;
    }
    if (session.reconnectTimer) {
      clearTimeout(session.reconnectTimer);
    }

    session.retryCount += 1;
    const delaysMs = [5000, 15000, 30000, 60000];
    const delay = delaysMs[Math.min(session.retryCount - 1, delaysMs.length - 1)];

    this.prisma.emailConnection
      .update({
        where: { id: session.connectionId },
        data: { status: EmailConnectionStatus.RECONNECTING },
      })
      .catch(() => {});

    session.reconnectTimer = setTimeout(() => {
      session.reconnectTimer = null;
      this.connectAndListen(session).catch((err) =>
        this.logger.warn(`Error en reconexión IMAP: ${err?.message}`),
      );
    }, delay);
  }

  private enqueueCatchUp(connectionId: string) {
    const session = this.sessions.get(connectionId);
    if (!session || session.isStopping) return;

    session.syncQueue = session.syncQueue
      .then(() => this.catchUpNewEmails(connectionId))
      .catch((err) =>
        this.logger.warn(
          `Error en catchUpNewEmails (${connectionId}): ${err?.message}`,
        ),
      );
  }

  private async parseRawMimeMessage(raw: {
    uid: number;
    source?: Buffer;
    envelope?: any;
  }) {
    const parsedMime = raw.source ? await simpleParser(raw.source) : null;
    const firstFrom = parsedMime?.from?.value?.[0] || raw.envelope?.from?.[0];
    const fromAddress =
      firstFrom?.address ||
      (typeof firstFrom === 'object' && firstFrom?.mailbox && firstFrom?.host
        ? `${firstFrom.mailbox}@${firstFrom.host}`
        : '') ||
      'unknown@bank';
    const fromName = firstFrom?.name || '';
    const subject =
      parsedMime?.subject || raw.envelope?.subject || '(Sin asunto)';
    const messageId =
      parsedMime?.messageId ||
      raw.envelope?.messageId ||
      `uid-${raw.uid}-${subject}`;
    const date = parsedMime?.date || raw.envelope?.date || new Date();

    return {
      uid: raw.uid,
      messageId,
      fromAddress,
      fromName,
      subject,
      textBody: parsedMime?.text || undefined,
      htmlBody:
        typeof parsedMime?.html === 'string' ? parsedMime.html : undefined,
      date: new Date(date),
    };
  }

  private async catchUpNewEmails(connectionId: string) {
    const session = this.sessions.get(connectionId);
    if (!session || session.isStopping || !session.client || !session.client.usable) {
      return;
    }

    const conn = await this.prisma.emailConnection.findUnique({
      where: { id: connectionId },
    });
    if (!conn || !conn.isActive) return;

    const client = session.client;
    const rawMessages: Array<{ uid: number; source?: Buffer; envelope?: any }> = [];
    let currentMaxUid = conn.lastSyncedUid ?? 0;

    const lock = await client.getMailboxLock(conn.mailboxFolder || 'INBOX');
    try {
      const mailbox = client.mailbox;
      if (!mailbox) return;

      const uidValidity = String(mailbox.uidValidity ?? '0');
      const uidNext = Number(mailbox.uidNext ?? 1);

      if (conn.lastUidValidity !== uidValidity || conn.lastSyncedUid === null) {
        const baselineUid = Math.max(0, uidNext - 1);
        await this.prisma.emailConnection.update({
          where: { id: conn.id },
          data: {
            lastUidValidity: uidValidity,
            lastSyncedUid: baselineUid,
          },
        });
        return;
      }

      // CRITICAL RFC 3501 guard: only fetch when uidNext > lastSyncedUid + 1
      if (uidNext <= currentMaxUid + 1) {
        return;
      }

      const range = `${currentMaxUid + 1}:*`;
      for await (const msg of client.fetch(
        range,
        { uid: true, source: true, envelope: true },
        { uid: true },
      )) {
        if (!msg.uid || msg.uid <= currentMaxUid) {
          continue;
        }
        rawMessages.push({
          uid: msg.uid,
          source: msg.source,
          envelope: msg.envelope,
        });
      }
    } finally {
      lock.release();
    }

    rawMessages.sort((a, b) => a.uid - b.uid);

    for (const raw of rawMessages) {
      try {
        const payload = await this.parseRawMimeMessage(raw);
        await this.emailSyncService.processIncomingEmail(conn, payload);
        if (raw.uid > currentMaxUid) {
          currentMaxUid = raw.uid;
          await this.prisma.emailConnection.update({
            where: { id: conn.id },
            data: { lastSyncedUid: currentMaxUid },
          });
        }
      } catch (err: any) {
        this.logger.warn(
          `Error procesando mensaje UID ${raw.uid} en ${conn.emailAddress}: ${err?.message}`,
        );
      }
    }
  }

  /**
   * On-demand manual scan of recent emails (default last 24h, max 40 messages).
   */
  async syncRecentEmailsOnDemand(
    connectionId: string,
    householdId: string,
    lookbackHours = 24,
  ) {
    const conn = await this.prisma.emailConnection.findFirst({
      where: { id: connectionId, householdId },
    });
    if (!conn) {
      throw new BadRequestException('Conexión de correo no encontrada');
    }

    const plainPassword = decryptSecret(conn.encryptedPassword);
    const client = this.createImapClient({
      host: conn.imapHost,
      port: conn.imapPort,
      secure: conn.imapSecure,
      user: conn.emailAddress,
      pass: plainPassword,
    });

    const rawMessages: Array<{ uid: number; source?: Buffer; envelope?: any }> = [];
    let highestUid = conn.lastSyncedUid ?? 0;

    try {
      await client.connect();
      const lock = await client.getMailboxLock(conn.mailboxFolder || 'INBOX', {
        readOnly: true,
      });

      try {
        const sinceDate = new Date(Date.now() - lookbackHours * 3600 * 1000);
        const searchResult = await client.search({ since: sinceDate }, { uid: true });
        const maxMessages = lookbackHours > 24 ? 100 : 40;
        const uids = Array.isArray(searchResult)
          ? searchResult.slice(-maxMessages)
          : [];

        if (uids.length > 0) {
          for await (const msg of client.fetch(
            uids,
            { uid: true, source: true, envelope: true },
            { uid: true },
          )) {
            if (msg.uid) {
              rawMessages.push({
                uid: msg.uid,
                source: msg.source,
                envelope: msg.envelope,
              });
              if (msg.uid > highestUid) {
                highestUid = msg.uid;
              }
            }
          }
        }
      } finally {
        lock.release();
      }

      await client.logout().catch(() => {});
    } catch (err: any) {
      try {
        client.close();
      } catch {
        // ignore
      }
      throw new BadRequestException(this.formatImapError(err));
    }

    let processedCount = 0;
    let promotionsCount = 0;
    let duplicateCount = 0;
    let ignoredCount = 0;
    let failedCount = 0;

    rawMessages.sort((a, b) => a.uid - b.uid);
    for (const raw of rawMessages) {
      const payload = await this.parseRawMimeMessage(raw);
      const res = await this.emailSyncService.processIncomingEmail(conn, payload);
      if (res.status === EmailSyncResultStatus.PROCESSED) processedCount++;
      else if (res.status === EmailSyncResultStatus.PROMOTION_CAPTURED) promotionsCount++;
      else if (res.status === EmailSyncResultStatus.DUPLICATE) duplicateCount++;
      else if (res.status === EmailSyncResultStatus.FAILED) failedCount++;
      else ignoredCount++;
    }

    if (highestUid > (conn.lastSyncedUid ?? 0)) {
      await this.prisma.emailConnection.update({
        where: { id: conn.id },
        data: { lastSyncedUid: highestUid },
      });
    }

    return {
      success: true,
      scannedCount: rawMessages.length,
      processedCount,
      promotionsCount,
      duplicateCount,
      ignoredCount,
      failedCount,
    };
  }
}

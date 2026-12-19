import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import {
  AccountType,
  BankPromotionStatus,
  BankPromotionType,
  EmailConnectionStatus,
  EmailSyncResultStatus,
  TransactionType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionsService } from '../transactions/transactions.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EventsGateway } from '../events/events.gateway';
import { CurrencyService } from '../currency/currency.service';
import { ParentalControlHelper } from '../household/parental-control.helper';
import {
  BankEmailParserService,
  ParsedBankEmailResult,
  ParsedBankPromotionResult,
} from './bank-email-parser.service';
import { encryptSecret } from './email-crypto.util';
import {
  detectPresetFromEmail,
  EMAIL_PROVIDER_PRESETS,
} from './email-presets';
import {
  CreateEmailConnectionDto,
  SimulateBankEmailDto,
  UpdateEmailConnectionDto,
} from './email-sync.dto';

export interface IncomingEmailPayload {
  uid?: number;
  messageId: string;
  fromAddress: string;
  fromName?: string;
  subject: string;
  textBody?: string;
  htmlBody?: string;
  date: Date;
  isFinancialSenderHint?: boolean;
}

@Injectable()
export class EmailSyncService {
  private readonly logger = new Logger(EmailSyncService.name);

  constructor(
    private prisma: PrismaService,
    private parser: BankEmailParserService,
    private transactionsService: TransactionsService,
    @Optional() private notificationsService?: NotificationsService,
    @Optional() private eventsGateway?: EventsGateway,
    @Optional() private currencyService?: CurrencyService,
  ) {}

  async assertAdultUser(householdId: string, userId: string) {
    const childConfig = await ParentalControlHelper.getChildConfigIfDependent(
      this.prisma,
      householdId,
      userId,
    );
    if (childConfig) {
      throw new ForbiddenException(
        'Las cuentas infantiles no tienen permiso para configurar integraciones de correo.',
      );
    }
  }

  sanitizeConnection(conn: any) {
    if (!conn) return null;
    const { encryptedPassword, ...safe } = conn;
    return {
      ...safe,
      hasPassword: Boolean(encryptedPassword),
    };
  }

  resolveImapConfig(input: {
    emailAddress: string;
    providerPreset?: string;
    imapHost?: string;
    imapPort?: number;
    imapSecure?: boolean;
    mailboxFolder?: string;
  }) {
    const autoPreset = detectPresetFromEmail(input.emailAddress);
    const requestedKey = (input.providerPreset || '').toUpperCase() as keyof typeof EMAIL_PROVIDER_PRESETS;
    const preset = EMAIL_PROVIDER_PRESETS[requestedKey] || autoPreset;

    const imapHost = (input.imapHost || preset.imapHost || '').trim();
    if (!imapHost) {
      throw new BadRequestException(
        'Debes indicar el servidor IMAP (ej. imap.gmail.com) para este proveedor.',
      );
    }

    return {
      providerPreset: preset.id,
      imapHost,
      imapPort: input.imapPort || preset.imapPort || 993,
      imapSecure: input.imapSecure !== undefined ? input.imapSecure : preset.imapSecure,
      mailboxFolder: (input.mailboxFolder || 'INBOX').trim() || 'INBOX',
    };
  }

  async getConnections(householdId: string, userId: string) {
    await this.assertAdultUser(householdId, userId);

    const connections = await this.prisma.emailConnection.findMany({
      where: { householdId },
      include: {
        defaultAccount: {
          select: {
            id: true,
            name: true,
            type: true,
            currency: true,
            institutionName: true,
            lastFourDigits: true,
          },
        },
        user: {
          select: { id: true, fullName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return connections.map((c) => this.sanitizeConnection(c));
  }

  async getConnectionById(householdId: string, id: string, userId?: string) {
    if (userId) {
      await this.assertAdultUser(householdId, userId);
    }

    const conn = await this.prisma.emailConnection.findFirst({
      where: { id, householdId },
      include: {
        defaultAccount: {
          select: {
            id: true,
            name: true,
            type: true,
            currency: true,
            institutionName: true,
            lastFourDigits: true,
          },
        },
      },
    });
    if (!conn) {
      throw new NotFoundException('Conexión de correo no encontrada');
    }
    return conn;
  }

  async createOrUpdateConnection(
    userId: string,
    householdId: string,
    dto: CreateEmailConnectionDto,
    baseline: { uidNext: number; uidValidity: string },
  ) {
    await this.assertAdultUser(householdId, userId);

    const emailNormalized = dto.emailAddress.trim().toLowerCase();
    const resolved = this.resolveImapConfig({
      emailAddress: emailNormalized,
      providerPreset: dto.providerPreset,
      imapHost: dto.imapHost,
      imapPort: dto.imapPort,
      imapSecure: dto.imapSecure,
      mailboxFolder: dto.mailboxFolder,
    });

    if (dto.defaultAccountId) {
      const acc = await this.prisma.account.findFirst({
        where: { id: dto.defaultAccountId, householdId },
      });
      if (!acc) {
        throw new NotFoundException('La cuenta por defecto seleccionada no existe en este hogar');
      }
    }

    const encryptedPassword = encryptSecret(dto.appPassword.trim());
    const initialLastSyncedUid = Math.max(0, Number(baseline.uidNext || 1) - 1);

    const existing = await this.prisma.emailConnection.findUnique({
      where: {
        householdId_emailAddress: {
          householdId,
          emailAddress: emailNormalized,
        },
      },
    });

    const data = {
      userId,
      householdId,
      emailAddress: emailNormalized,
      providerPreset: resolved.providerPreset,
      imapHost: resolved.imapHost,
      imapPort: resolved.imapPort,
      imapSecure: resolved.imapSecure,
      encryptedPassword,
      mailboxFolder: resolved.mailboxFolder,
      defaultAccountId: dto.defaultAccountId || null,
      senderFilter: dto.senderFilter?.trim() || null,
      isActive: true,
      status: EmailConnectionStatus.CONNECTED,
      lastError: null,
      lastConnectedAt: new Date(),
      lastSyncedUid: existing?.lastSyncedUid ?? initialLastSyncedUid,
      lastUidValidity: existing?.lastUidValidity ?? baseline.uidValidity,
    };

    const saved = existing
      ? await this.prisma.emailConnection.update({
          where: { id: existing.id },
          data,
          include: {
            defaultAccount: {
              select: {
                id: true,
                name: true,
                type: true,
                currency: true,
                institutionName: true,
                lastFourDigits: true,
              },
            },
          },
        })
      : await this.prisma.emailConnection.create({
          data,
          include: {
            defaultAccount: {
              select: {
                id: true,
                name: true,
                type: true,
                currency: true,
                institutionName: true,
                lastFourDigits: true,
              },
            },
          },
        });

    return this.sanitizeConnection(saved);
  }

  async updateConnection(
    householdId: string,
    userId: string,
    id: string,
    dto: UpdateEmailConnectionDto,
  ) {
    const existing = await this.getConnectionById(householdId, id, userId);

    if (dto.defaultAccountId) {
      const acc = await this.prisma.account.findFirst({
        where: { id: dto.defaultAccountId, householdId },
      });
      if (!acc) {
        throw new NotFoundException('La cuenta por defecto seleccionada no existe');
      }
    }

    const updateData: any = {};
    if (dto.appPassword && dto.appPassword.trim()) {
      updateData.encryptedPassword = encryptSecret(dto.appPassword.trim());
      updateData.lastError = null;
    }
    if (dto.providerPreset !== undefined) updateData.providerPreset = dto.providerPreset;
    if (dto.imapHost !== undefined) updateData.imapHost = dto.imapHost.trim();
    if (dto.imapPort !== undefined) updateData.imapPort = dto.imapPort;
    if (dto.imapSecure !== undefined) updateData.imapSecure = dto.imapSecure;
    if (dto.mailboxFolder !== undefined) updateData.mailboxFolder = dto.mailboxFolder.trim() || 'INBOX';
    if (dto.defaultAccountId !== undefined) updateData.defaultAccountId = dto.defaultAccountId || null;
    if (dto.senderFilter !== undefined) updateData.senderFilter = dto.senderFilter?.trim() || null;
    if (dto.isActive !== undefined) {
      updateData.isActive = dto.isActive;
      updateData.status = dto.isActive
        ? EmailConnectionStatus.CONNECTED
        : EmailConnectionStatus.PAUSED;
    }

    const updated = await this.prisma.emailConnection.update({
      where: { id: existing.id },
      data: updateData,
      include: {
        defaultAccount: {
          select: {
            id: true,
            name: true,
            type: true,
            currency: true,
            institutionName: true,
            lastFourDigits: true,
          },
        },
      },
    });

    return this.sanitizeConnection(updated);
  }

  async deleteConnection(householdId: string, userId: string, id: string) {
    const existing = await this.getConnectionById(householdId, id, userId);
    await this.prisma.emailConnection.delete({ where: { id: existing.id } });
    return { success: true, id: existing.id };
  }

  async getLogs(householdId: string, userId: string, connectionId?: string) {
    await this.assertAdultUser(householdId, userId);

    return this.prisma.emailSyncLog.findMany({
      where: {
        householdId,
        ...(connectionId ? { connectionId } : {}),
      },
      include: {
        matchedAccount: {
          select: { id: true, name: true, type: true, currency: true, lastFourDigits: true },
        },
        transaction: {
          select: { id: true, amount: true, type: true, description: true, date: true },
        },
        connection: {
          select: { id: true, emailAddress: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
    });
  }

  /**
   * Matches the parsed bank email to the best non-child account in the household.
   */
  async matchAccountForEmail(
    householdId: string,
    parsed: ParsedBankEmailResult,
    defaultAccountId?: string | null,
  ) {
    const [allAccounts, childConfigs] = await Promise.all([
      this.prisma.account.findMany({
        where: { householdId },
        orderBy: { createdAt: 'asc' },
      }),
      ParentalControlHelper.getHouseholdParentalControls(this.prisma, householdId).catch(
        () => [],
      ),
    ]);

    const childAccountIds = new Set(
      (childConfigs || []).map((c) => c.childAccountId).filter(Boolean),
    );
    const candidateAccounts = allAccounts.filter(
      (a) => !childAccountIds.has(a.id),
    );

    if (candidateAccounts.length === 0) {
      return null;
    }

    let bestAccount = candidateAccounts[0];
    let bestScore = -1;

    for (const acc of candidateAccounts) {
      let score = 0;
      const accNameLower = (acc.name || '').toLowerCase();
      const accInstLower = (acc.institutionName || '').toLowerCase();

      // 1. Last 4 digits matching (+70)
      if (parsed.lastFourDigits) {
        const digits = parsed.lastFourDigits;
        const nameDigitRegex = new RegExp(`(?:\\*|\\b)${digits}\\b`);
        if (
          acc.lastFourDigits === digits ||
          nameDigitRegex.test(acc.name || '')
        ) {
          score += 70;
        }
      }

      // 2. Bank / institution matching (+40)
      if (parsed.bankName) {
        const bankLower = parsed.bankName.toLowerCase();
        const bankTokens = bankLower
          .split(/\s+/)
          .filter((t) => t.length >= 3 && t !== 'banco' && t !== 'bank');
        const matchesInstitution =
          (accInstLower &&
            (accInstLower.includes(bankLower) ||
              bankLower.includes(accInstLower))) ||
          accNameLower.includes(bankLower) ||
          bankTokens.some(
            (tok) => accInstLower.includes(tok) || accNameLower.includes(tok),
          );

        if (matchesInstitution) {
          score += 40;
        }
      }

      // 3. Operation/card context (+15)
      if (parsed.cardHint === 'CREDIT_CARD' && acc.type === AccountType.CREDIT_CARD) {
        score += 15;
      } else if (
        (parsed.cardHint === 'BANK_ACCOUNT' || parsed.cardHint === 'DEBIT_CARD') &&
        (acc.type === AccountType.BANK_ACCOUNT ||
          acc.type === AccountType.SAVINGS ||
          acc.type === AccountType.PAYROLL)
      ) {
        score += 15;
      } else if (
        (parsed.operationKind === 'DEPOSIT' ||
          parsed.operationKind === 'WITHDRAWAL' ||
          parsed.operationKind === 'TRANSFER_IN') &&
        (acc.type === AccountType.BANK_ACCOUNT ||
          acc.type === AccountType.SAVINGS ||
          acc.type === AccountType.PAYROLL)
      ) {
        score += 10;
      }

      // 4. Currency match (+10)
      if (
        parsed.currency &&
        acc.currency &&
        parsed.currency.toUpperCase() === acc.currency.toUpperCase()
      ) {
        score += 10;
      }

      // 5. Default fallback preference (+20)
      if (defaultAccountId && acc.id === defaultAccountId) {
        score += 20;
      }

      if (score > bestScore) {
        bestScore = score;
        bestAccount = acc;
      }
    }

    if (bestScore <= 20 && defaultAccountId) {
      const explicitDefault = candidateAccounts.find(
        (a) => a.id === defaultAccountId,
      );
      if (explicitDefault) return explicitDefault;
    }

    return bestAccount;
  }

  /**
   * Matches the parsed operation/merchant to a household category.
   */
  async matchCategoryForEmail(
    householdId: string,
    parsed: ParsedBankEmailResult,
  ) {
    const categories = await this.prisma.category.findMany({
      where: { householdId },
    });

    if (categories.length === 0) return null;

    const hay = `${parsed.merchant || ''} ${parsed.description || ''} ${parsed.cleanSnippet || ''}`.toLowerCase();

    // Direct match on household category names
    for (const cat of categories) {
      if (hay.includes(cat.name.toLowerCase())) {
        return cat;
      }
    }

    const keywordGroups: Array<{ groupNames: string[]; words: string[] }> = [
      {
        groupNames: ['Supermercado', 'Alimentos', 'Compras'],
        words: ['super', 'supermercado', 'sirena', 'nacional', 'jumbo', 'bravo', 'ole', 'walmart', 'carrefour', 'mercadona', 'costco', 'market'],
      },
      {
        groupNames: ['Comida', 'Restaurantes', 'Alimentación'],
        words: ['restaurante', 'cafe', 'café', 'starbucks', 'mcdonald', 'burger', 'pizza', 'sushi', 'uber eats', 'pedidosya', 'rappi', 'doordash', 'bistro', 'almuerzo', 'cena'],
      },
      {
        groupNames: ['Transporte', 'Combustible', 'Movilidad'],
        words: ['gasolina', 'combustible', 'shell', 'texaco', 'total', 'puma', 'uber', 'didi', 'indrive', 'taxi', 'peaje', 'estacionamiento', 'parqueo'],
      },
      {
        groupNames: ['Salud', 'Medicamentos', 'Farmacia'],
        words: ['farmacia', 'carol', 'los hidalgos', 'cvs', 'walgreens', 'clinica', 'clínica', 'hospital', 'laboratorio', 'doctor', 'medico', 'médico'],
      },
      {
        groupNames: ['Entretenimiento', 'Suscripciones', 'Ocio'],
        words: ['netflix', 'spotify', 'disney', 'hbo', 'apple', 'youtube', 'amazon prime', 'steam', 'playstation', 'cine', 'caribbean cinemas'],
      },
      {
        groupNames: ['Servicios', 'Hogar'],
        words: ['claro', 'altice', 'edesur', 'edenorte', 'edeeste', 'internet', 'telefono', 'teléfono', 'electricidad', 'agua', 'luz', 'alquiler', 'renta'],
      },
      {
        groupNames: ['Nómina', 'Salario', 'Ingresos', 'Depósito'],
        words: ['nómina', 'nomina', 'salario', 'sueldo', 'quincena', 'depósito', 'deposito', 'transferencia recibida', 'abono'],
      },
      {
        groupNames: ['Efectivo', 'Retiros', 'Cajero', 'General'],
        words: ['retiro', 'cajero', 'atm'],
      },
    ];

    if (parsed.type === TransactionType.INCOME) {
      const incomeCat = categories.find((c) =>
        /(salario|sueldo|n[oó]mina|ingreso|dep[oó]sito)/i.test(c.name),
      );
      if (incomeCat) return incomeCat;
    }

    for (const group of keywordGroups) {
      if (group.words.some((w) => hay.includes(w))) {
        const matched = categories.find((c) =>
          group.groupNames.some((g) =>
            c.name.toLowerCase().includes(g.toLowerCase().split(' ')[0]),
          ),
        );
        if (matched) return matched;
      }
    }

    return categories[0];
  }

  /**
   * Processes a single incoming email and automatically registers the transaction if valid.
   */
  async processIncomingEmail(
    connection: {
      id: string;
      userId: string;
      householdId: string;
      emailAddress: string;
      defaultAccountId: string | null;
      senderFilter: string | null;
    },
    rawMessage: IncomingEmailPayload,
  ) {
    const cleanMessageId = (
      rawMessage.messageId ||
      `${connection.id}:${rawMessage.uid || Date.now()}:${rawMessage.subject}`
    ).slice(0, 250);

    // 1. Deduplicate by (connectionId, messageId)
    const existingLog = await this.prisma.emailSyncLog.findUnique({
      where: {
        connectionId_messageId: {
          connectionId: connection.id,
          messageId: cleanMessageId,
        },
      },
    });

    if (existingLog) {
      return { status: EmailSyncResultStatus.DUPLICATE, log: existingLog };
    }

    // 2. Parse bank content
    const parsed = this.parser.parseBankEmail({
      fromAddress: rawMessage.fromAddress,
      fromName: rawMessage.fromName,
      subject: rawMessage.subject,
      textBody: rawMessage.textBody,
      htmlBody: rawMessage.htmlBody,
      date: rawMessage.date,
      senderFilter: connection.senderFilter,
    });

    const receivedAt = rawMessage.date ? new Date(rawMessage.date) : new Date();

    if (!parsed.isBankingTransaction || !parsed.amount || !parsed.type) {
      // Check if it is a bank promotional email (cashback, discounts, points, 0% installments)
      const parsedPromo = this.parser.parseBankPromotion({
        fromAddress: rawMessage.fromAddress,
        fromName: rawMessage.fromName,
        subject: rawMessage.subject,
        textBody: rawMessage.textBody,
        htmlBody: rawMessage.htmlBody,
        date: rawMessage.date,
        senderFilter: connection.senderFilter,
      });

      if (parsedPromo.isBankPromotion) {
        const opp = await this.buildPromotionOpportunity(
          connection.householdId,
          parsedPromo,
          connection.defaultAccountId,
        );

        const promotion = await this.upsertBankPromotion({
          householdId: connection.householdId,
          connectionId: connection.id,
          messageId: cleanMessageId,
          fromAddress: rawMessage.fromAddress,
          subject: rawMessage.subject,
          parsedPromo,
          matchedAccount: opp.matchedAccount,
          opportunityProposal: opp.opportunityProposal,
          estimatedSavings: opp.estimatedSavings,
        });

        const promoLog = await this.prisma.emailSyncLog.create({
          data: {
            connectionId: connection.id,
            householdId: connection.householdId,
            messageId: cleanMessageId,
            imapUid: rawMessage.uid ?? null,
            fromAddress: rawMessage.fromAddress.slice(0, 250),
            subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
            receivedAt,
            snippet: parsedPromo.cleanSnippet,
            status: EmailSyncResultStatus.PROMOTION_CAPTURED,
            detectedAmount: opp.estimatedSavings ?? null,
            detectedCurrency: parsedPromo.currency || opp.matchedAccount?.currency || null,
            detectedMerchant: parsedPromo.merchant || null,
            detectedBank: parsedPromo.bankName || null,
            detectedLastFour: parsedPromo.lastFourDigits || null,
            matchedAccountId: opp.matchedAccount?.id || null,
          },
        });

        if (this.notificationsService) {
          await this.notificationsService
            .createNotification({
              userId: connection.userId,
              householdId: connection.householdId,
              title: `Oportunidad bancaria: ${promotion.title}`,
              body: promotion.opportunityProposal,
              type: 'BANK_PROMOTION',
              metadata: {
                promotionId: promotion.id,
                accountId: opp.matchedAccount?.id || null,
              },
            })
            .catch((err) =>
              this.logger.warn(`No se pudo crear notificación BANK_PROMOTION: ${err.message}`),
            );
        }

        this.eventsGateway?.notifyHouseholdChange(
          connection.householdId,
          'bank_promotion',
          'CREATE',
          connection.userId,
        );

        return {
          status: EmailSyncResultStatus.PROMOTION_CAPTURED,
          promotion,
          log: promoLog,
          matchedAccount: opp.matchedAccount,
          opportunityProposal: opp.opportunityProposal,
          estimatedSavings: opp.estimatedSavings,
          parsedPromotion: parsedPromo,
        };
      }

      const shouldRecordIgnored =
        Boolean(rawMessage.isFinancialSenderHint) ||
        parsed.isFinancialSender ||
        Boolean(connection.senderFilter);

      if (shouldRecordIgnored) {
        await this.prisma.emailSyncLog.create({
          data: {
            connectionId: connection.id,
            householdId: connection.householdId,
            messageId: cleanMessageId,
            imapUid: rawMessage.uid ?? null,
            fromAddress: rawMessage.fromAddress.slice(0, 250),
            subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
            receivedAt,
            snippet: parsed.cleanSnippet,
            status: EmailSyncResultStatus.IGNORED_NON_BANKING,
            errorMessage: parsed.ignoreReason || 'Correo no transaccional',
          },
        });
      }

      return {
        status: EmailSyncResultStatus.IGNORED_NON_BANKING,
        reason: parsed.ignoreReason,
        parsed,
      };
    }

    // 3. Match Account & Category
    const matchedAccount = await this.matchAccountForEmail(
      connection.householdId,
      parsed,
      connection.defaultAccountId,
    );

    if (!matchedAccount) {
      const failedLog = await this.prisma.emailSyncLog.create({
        data: {
          connectionId: connection.id,
          householdId: connection.householdId,
          messageId: cleanMessageId,
          imapUid: rawMessage.uid ?? null,
          fromAddress: rawMessage.fromAddress.slice(0, 250),
          subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
          receivedAt,
          snippet: parsed.cleanSnippet,
          status: EmailSyncResultStatus.FAILED,
          detectedType: parsed.type,
          detectedAmount: parsed.amount,
          detectedCurrency: parsed.currency || null,
          detectedMerchant: parsed.merchant || null,
          detectedBank: parsed.bankName || null,
          detectedLastFour: parsed.lastFourDigits || null,
          errorMessage: 'No existe ninguna cuenta financiera registrada en el hogar.',
        },
      });
      return { status: EmailSyncResultStatus.FAILED, log: failedLog };
    }

    const matchedCategory = await this.matchCategoryForEmail(
      connection.householdId,
      parsed,
    );

    // 4. Currency conversion if needed
    let finalAmount = parsed.amount;
    let finalDescription = parsed.description || 'Movimiento Bancario [Auto-Email]';

    if (
      parsed.currency &&
      matchedAccount.currency &&
      parsed.currency.toUpperCase() !== matchedAccount.currency.toUpperCase() &&
      this.currencyService
    ) {
      const converted = this.currencyService.convert(
        parsed.amount,
        parsed.currency,
        matchedAccount.currency,
      );
      if (converted > 0) {
        finalAmount = converted;
        finalDescription = `${finalDescription.replace(' [Auto-Email]', '')} (Orig: ${parsed.currency} ${parsed.amount.toFixed(2)}) [Auto-Email]`;
      }
    }

    // 5. Secondary duplicate check within 3 minutes for identical transaction
    const windowStart = new Date(receivedAt.getTime() - 3 * 60 * 1000);
    const windowEnd = new Date(receivedAt.getTime() + 3 * 60 * 1000);
    const nearDuplicate = await this.prisma.transaction.findFirst({
      where: {
        householdId: connection.householdId,
        accountId: matchedAccount.id,
        type: parsed.type,
        amount: finalAmount,
        description: finalDescription,
        isVoided: false,
        date: { gte: windowStart, lte: windowEnd },
      },
    });

    if (nearDuplicate) {
      const dupLog = await this.prisma.emailSyncLog.create({
        data: {
          connectionId: connection.id,
          householdId: connection.householdId,
          messageId: cleanMessageId,
          imapUid: rawMessage.uid ?? null,
          fromAddress: rawMessage.fromAddress.slice(0, 250),
          subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
          receivedAt,
          snippet: parsed.cleanSnippet,
          status: EmailSyncResultStatus.DUPLICATE,
          detectedType: parsed.type,
          detectedAmount: finalAmount,
          detectedCurrency: matchedAccount.currency,
          detectedMerchant: parsed.merchant || null,
          detectedBank: parsed.bankName || null,
          detectedLastFour: parsed.lastFourDigits || null,
          matchedAccountId: matchedAccount.id,
          transactionId: nearDuplicate.id,
          errorMessage: 'Transacción duplicada detectada en ventana de 3 minutos',
        },
      });
      return { status: EmailSyncResultStatus.DUPLICATE, log: dupLog };
    }

    // 6. Automatically register transaction
    try {
      const createdTx = await this.transactionsService.create(
        connection.householdId,
        {
          accountId: matchedAccount.id,
          categoryId: matchedCategory?.id,
          type: parsed.type,
          amount: finalAmount,
          description: finalDescription,
          date: parsed.transactionDate.toISOString(),
        },
        connection.userId,
      );

      // Keep credit card linked debt synchronized
      if (matchedAccount.type === AccountType.CREDIT_CARD && this.prisma.debt?.findFirst) {
        const linkedDebt = await this.prisma.debt.findFirst({
          where: {
            accountId: matchedAccount.id,
            householdId: connection.householdId,
            isPaidOff: false,
          },
        });
        if (linkedDebt && this.prisma.debt?.update) {
          const currentDebt = Number(linkedDebt.remainingAmount || 0);
          const nextDebt =
            parsed.type === TransactionType.EXPENSE
              ? currentDebt + finalAmount
              : Math.max(0, currentDebt - finalAmount);
          await this.prisma.debt.update({
            where: { id: linkedDebt.id },
            data: {
              remainingAmount: nextDebt,
              isPaidOff: nextDebt <= 0,
            },
          });
        }
      }

      const log = await this.prisma.emailSyncLog.create({
        data: {
          connectionId: connection.id,
          householdId: connection.householdId,
          messageId: cleanMessageId,
          imapUid: rawMessage.uid ?? null,
          fromAddress: rawMessage.fromAddress.slice(0, 250),
          subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
          receivedAt,
          snippet: parsed.cleanSnippet,
          status: EmailSyncResultStatus.PROCESSED,
          detectedType: parsed.type,
          detectedAmount: finalAmount,
          detectedCurrency: matchedAccount.currency,
          detectedMerchant: parsed.merchant || null,
          detectedBank: parsed.bankName || null,
          detectedLastFour: parsed.lastFourDigits || null,
          matchedAccountId: matchedAccount.id,
          transactionId: createdTx.id,
        },
      });

      await this.prisma.emailConnection.update({
        where: { id: connection.id },
        data: {
          processedCount: { increment: 1 },
          lastEmailAt: new Date(),
        },
      });

      // Notify household & user
      const sign = parsed.type === TransactionType.INCOME ? '+' : '-';
      const actionVerb =
        parsed.type === TransactionType.INCOME ? 'Ingreso detectado' : 'Consumo detectado';

      if (this.notificationsService) {
        await this.notificationsService
          .createNotification({
            userId: connection.userId,
            householdId: connection.householdId,
            title: `${actionVerb} por correo (${sign}$${finalAmount.toFixed(2)})`,
            body: `${parsed.merchant || 'Operación bancaria'} registrado automáticamente en ${matchedAccount.name}.`,
            type: 'EMAIL_AUTO_SYNC',
            metadata: {
              transactionId: createdTx.id,
              accountId: matchedAccount.id,
              connectionId: connection.id,
            },
          })
          .catch((err) =>
            this.logger.warn(`No se pudo crear notificación EMAIL_AUTO_SYNC: ${err.message}`),
          );
      }

      this.eventsGateway?.notifyHouseholdChange(
        connection.householdId,
        'email_sync',
        'PROCESSED',
        connection.userId,
      );
      this.eventsGateway?.notifyHouseholdChange(
        connection.householdId,
        'account',
        'UPDATE',
        connection.userId,
      );

      return {
        status: EmailSyncResultStatus.PROCESSED,
        log,
        transaction: createdTx,
        matchedAccount,
        matchedCategory,
        parsed,
      };
    } catch (err: any) {
      const failedLog = await this.prisma.emailSyncLog.create({
        data: {
          connectionId: connection.id,
          householdId: connection.householdId,
          messageId: cleanMessageId,
          imapUid: rawMessage.uid ?? null,
          fromAddress: rawMessage.fromAddress.slice(0, 250),
          subject: (rawMessage.subject || '(Sin asunto)').slice(0, 250),
          receivedAt,
          snippet: parsed.cleanSnippet,
          status: EmailSyncResultStatus.FAILED,
          detectedType: parsed.type,
          detectedAmount: finalAmount,
          detectedCurrency: matchedAccount.currency,
          detectedMerchant: parsed.merchant || null,
          detectedBank: parsed.bankName || null,
          detectedLastFour: parsed.lastFourDigits || null,
          matchedAccountId: matchedAccount.id,
          errorMessage: err?.message || 'Error al registrar transacción automática',
        },
      });
      return { status: EmailSyncResultStatus.FAILED, log: failedLog, error: err?.message };
    }
  }

  /**
   * Dry-run preview or real automatic execution for simulated bank emails.
   */
  async simulateBankEmail(
    userId: string,
    householdId: string,
    dto: SimulateBankEmailDto,
  ) {
    await this.assertAdultUser(householdId, userId);

    let connection = dto.connectionId
      ? await this.prisma.emailConnection.findFirst({
          where: { id: dto.connectionId, householdId },
        })
      : await this.prisma.emailConnection.findFirst({
          where: { householdId },
          orderBy: { createdAt: 'desc' },
        });

    const parsed = this.parser.parseBankEmail({
      fromAddress: dto.fromAddress,
      subject: dto.subject,
      textBody: dto.body,
      date: new Date(),
      senderFilter: connection?.senderFilter,
    });

    // If not a real transaction, check if it is a bank promotional email
    if (!parsed.isBankingTransaction || !parsed.amount || !parsed.type) {
      const parsedPromo = this.parser.parseBankPromotion({
        fromAddress: dto.fromAddress,
        subject: dto.subject,
        textBody: dto.body,
        date: new Date(),
        senderFilter: connection?.senderFilter,
      });

      if (parsedPromo.isBankPromotion) {
        const opp = await this.buildPromotionOpportunity(
          householdId,
          parsedPromo,
          connection?.defaultAccountId,
        );

        if (dto.dryRun) {
          return {
            dryRun: true,
            kind: 'PROMOTION',
            parsed,
            parsedPromotion: parsedPromo,
            matchedAccount: opp.matchedAccount
              ? {
                  id: opp.matchedAccount.id,
                  name: opp.matchedAccount.name,
                  type: opp.matchedAccount.type,
                  currency: opp.matchedAccount.currency,
                  lastFourDigits: opp.matchedAccount.lastFourDigits,
                  institutionName: opp.matchedAccount.institutionName,
                }
              : null,
            opportunityProposal: opp.opportunityProposal,
            estimatedSavings: opp.estimatedSavings,
          };
        }

        if (connection) {
          const res = await this.processIncomingEmail(connection, {
            messageId: `sim-promo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            fromAddress: dto.fromAddress,
            subject: dto.subject,
            textBody: dto.body,
            date: new Date(),
            isFinancialSenderHint: true,
          });
          return {
            dryRun: false,
            kind: 'PROMOTION',
            ...res,
          };
        }

        const promotion = await this.upsertBankPromotion({
          householdId,
          connectionId: null,
          messageId: `sim-promo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          fromAddress: dto.fromAddress,
          subject: dto.subject,
          parsedPromo,
          matchedAccount: opp.matchedAccount,
          opportunityProposal: opp.opportunityProposal,
          estimatedSavings: opp.estimatedSavings,
        });

        this.eventsGateway?.notifyHouseholdChange(
          householdId,
          'bank_promotion',
          'CREATE',
          userId,
        );

        return {
          dryRun: false,
          kind: 'PROMOTION',
          status: EmailSyncResultStatus.PROMOTION_CAPTURED,
          promotion,
          matchedAccount: opp.matchedAccount,
          opportunityProposal: opp.opportunityProposal,
          estimatedSavings: opp.estimatedSavings,
          parsedPromotion: parsedPromo,
        };
      }
    }

    const matchedAccount = parsed.isBankingTransaction
      ? await this.matchAccountForEmail(
          householdId,
          parsed,
          connection?.defaultAccountId,
        )
      : null;

    const matchedCategory = parsed.isBankingTransaction
      ? await this.matchCategoryForEmail(householdId, parsed)
      : null;

    if (dto.dryRun) {
      return {
        dryRun: true,
        parsed,
        matchedAccount: matchedAccount
          ? {
              id: matchedAccount.id,
              name: matchedAccount.name,
              type: matchedAccount.type,
              currency: matchedAccount.currency,
              lastFourDigits: matchedAccount.lastFourDigits,
              institutionName: matchedAccount.institutionName,
            }
          : null,
        matchedCategory: matchedCategory
          ? { id: matchedCategory.id, name: matchedCategory.name }
          : null,
      };
    }

    if (!parsed.isBankingTransaction || !parsed.amount || !parsed.type) {
      throw new BadRequestException(
        parsed.ignoreReason ||
          'El correo simulado no pudo interpretarse como una operación bancaria válida.',
      );
    }

    if (connection) {
      const result = await this.processIncomingEmail(connection, {
        messageId: `sim-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        fromAddress: dto.fromAddress,
        subject: dto.subject,
        textBody: dto.body,
        date: new Date(),
        isFinancialSenderHint: true,
      });
      return {
        dryRun: false,
        ...result,
      };
    }

    // Allow simulator to work even before connecting an IMAP inbox
    if (!matchedAccount) {
      throw new NotFoundException(
        'No hay cuentas registradas en el hogar para aplicar la operación.',
      );
    }

    let finalAmount = parsed.amount;
    let finalDescription = parsed.description || 'Movimiento Bancario [Auto-Email]';
    if (
      parsed.currency &&
      matchedAccount.currency &&
      parsed.currency.toUpperCase() !== matchedAccount.currency.toUpperCase() &&
      this.currencyService
    ) {
      const converted = this.currencyService.convert(
        parsed.amount,
        parsed.currency,
        matchedAccount.currency,
      );
      if (converted > 0) {
        finalAmount = converted;
        finalDescription = `${finalDescription.replace(' [Auto-Email]', '')} (Orig: ${parsed.currency} ${parsed.amount.toFixed(2)}) [Auto-Email]`;
      }
    }

    const transaction = await this.transactionsService.create(
      householdId,
      {
        accountId: matchedAccount.id,
        categoryId: matchedCategory?.id,
        type: parsed.type,
        amount: finalAmount,
        description: finalDescription,
        date: parsed.transactionDate.toISOString(),
      },
      userId,
    );

    if (matchedAccount.type === AccountType.CREDIT_CARD && this.prisma.debt?.findFirst) {
      const linkedDebt = await this.prisma.debt.findFirst({
        where: {
          accountId: matchedAccount.id,
          householdId,
          isPaidOff: false,
        },
      });
      if (linkedDebt && this.prisma.debt?.update) {
        const currentDebt = Number(linkedDebt.remainingAmount || 0);
        const nextDebt =
          parsed.type === TransactionType.EXPENSE
            ? currentDebt + finalAmount
            : Math.max(0, currentDebt - finalAmount);
        await this.prisma.debt.update({
          where: { id: linkedDebt.id },
          data: {
            remainingAmount: nextDebt,
            isPaidOff: nextDebt <= 0,
          },
        });
      }
    }

    this.eventsGateway?.notifyHouseholdChange(householdId, 'email_sync', 'PROCESSED', userId);

    return {
      dryRun: false,
      status: EmailSyncResultStatus.PROCESSED,
      transaction,
      matchedAccount,
      matchedCategory,
      parsed,
    };
  }

  /**
   * Builds a personalized savings opportunity proposal by matching the user's real cards
   * and analyzing the last 45 days of spending in the relevant category/merchant.
   */
  async buildPromotionOpportunity(
    householdId: string,
    parsedPromo: ParsedBankPromotionResult,
    defaultAccountId?: string | null,
  ) {
    const pseudoParsed: ParsedBankEmailResult = {
      isBankingTransaction: true,
      isFinancialSender: true,
      bankName: parsedPromo.bankName,
      lastFourDigits: parsedPromo.lastFourDigits,
      currency: parsedPromo.currency,
      cardHint: parsedPromo.cardHint?.toLowerCase().includes('débito')
        ? 'DEBIT_CARD'
        : 'CREDIT_CARD',
      transactionDate: new Date(),
      cleanSnippet: parsedPromo.cleanSnippet,
      confidence: parsedPromo.confidence,
    };

    const matchedAccount = await this.matchAccountForEmail(
      householdId,
      pseudoParsed,
      defaultAccountId,
    );

    const sinceDate = new Date(Date.now() - 45 * 24 * 3600 * 1000);
    const recentTxs = this.prisma.transaction?.findMany
      ? await this.prisma.transaction.findMany({
          where: {
            householdId,
            type: TransactionType.EXPENSE,
            isVoided: false,
            date: { gte: sinceDate },
          },
          include: {
            category: true,
          },
        })
      : [];

    const categoryWord = (parsedPromo.categoryHint || '')
      .toLowerCase()
      .split(/[\s&]+/)
      .find((w) => w.length >= 4);
    const merchantWord = (parsedPromo.merchant || '').toLowerCase().trim();

    let recentSpend45 = 0;
    for (const tx of recentTxs || []) {
      const catName = (tx.category?.name || '').toLowerCase();
      const desc = (tx.description || '').toLowerCase();
      const matchesMerchant = merchantWord.length >= 3 && desc.includes(merchantWord);
      const matchesCategory =
        Boolean(categoryWord) &&
        (catName.includes(categoryWord!) || desc.includes(categoryWord!));
      if (matchesMerchant || matchesCategory) {
        recentSpend45 += Number(tx.amount || 0);
      }
    }

    const recentMonthlySpend = Math.round(recentSpend45 * (30 / 45) * 100) / 100;
    const baseSpend = recentMonthlySpend > 0 ? recentMonthlySpend : parsedPromo.minSpend || 120;

    let estimatedSavings: number | undefined;
    if (parsedPromo.benefitUnit === 'PERCENT' && parsedPromo.benefitValue) {
      let est = (baseSpend * parsedPromo.benefitValue) / 100;
      if (parsedPromo.maxBenefitCap && est > parsedPromo.maxBenefitCap) {
        est = parsedPromo.maxBenefitCap;
      }
      estimatedSavings = Math.round(est * 100) / 100;
    } else if (
      parsedPromo.benefitUnit === 'FIXED' &&
      parsedPromo.benefitValue &&
      parsedPromo.promoType !== BankPromotionType.INSTALLMENTS
    ) {
      estimatedSavings = Math.round(parsedPromo.benefitValue * 100) / 100;
    }

    const householdDefaultCurrency = await this.getHouseholdDefaultCurrency(householdId);
    const curr = parsedPromo.currency || matchedAccount?.currency || householdDefaultCurrency;
    const sym = curr === 'DOP' ? 'RD$' : curr === 'EUR' ? '€' : curr === 'GBP' ? '£' : curr === 'PEN' ? 'S/' : curr === 'BRL' ? 'R$' : curr === 'USDT' ? '₮' : '$';
    const cardLabel = matchedAccount
      ? `${matchedAccount.name}${matchedAccount.lastFourDigits ? ` (•••• ${matchedAccount.lastFourDigits})` : ''}`
      : parsedPromo.cardHint || 'tu tarjeta participante';

    const parts: string[] = [`Usa ${cardLabel}`];

    if (recentMonthlySpend > 0 && estimatedSavings) {
      const target = parsedPromo.categoryHint || parsedPromo.merchant || 'esta categoría';
      parts.push(
        `gastaste ~${sym}${recentMonthlySpend.toFixed(0)} en ${target} recientemente; canalizando esas compras puedes ahorrar ~${sym}${estimatedSavings.toFixed(2)}.`,
      );
    } else if (parsedPromo.promoType === BankPromotionType.POINTS && parsedPromo.benefitValue) {
      const target = parsedPromo.merchant || parsedPromo.categoryHint || 'compras participantes';
      parts.push(`para multiplicar tus puntos ${parsedPromo.benefitValue}x en ${target}.`);
    } else if (parsedPromo.promoType === BankPromotionType.INSTALLMENTS) {
      parts.push(
        `para diferir compras planificadas${parsedPromo.benefitValue ? ` hasta ${parsedPromo.benefitValue} cuotas` : ''} sin pagar intereses.`,
      );
    } else if (estimatedSavings) {
      parts.push(
        `y aprovecha hasta ${sym}${estimatedSavings.toFixed(2)} de beneficio estimado${parsedPromo.minSpend ? ` (compra mín. ${sym}${parsedPromo.minSpend.toFixed(0)})` : ''}.`,
      );
    } else {
      parts.push(`en ${parsedPromo.merchant || parsedPromo.categoryHint || 'comercios participantes'} antes de que venza la oferta.`);
    }

    if (parsedPromo.maxBenefitCap && parsedPromo.benefitUnit === 'PERCENT') {
      parts.push(`Tope máx.: ${sym}${parsedPromo.maxBenefitCap.toFixed(0)}.`);
    }

    if (parsedPromo.validUntil) {
      const daysLeft = Math.ceil(
        (parsedPromo.validUntil.getTime() - Date.now()) / (24 * 3600 * 1000),
      );
      if (daysLeft >= 0 && daysLeft <= 7) {
        parts.push(daysLeft === 0 ? 'Vence hoy.' : `Vence en ${daysLeft} día(s).`);
      }
    }

    return {
      matchedAccount,
      recentMonthlySpend,
      estimatedSavings,
      opportunityProposal: parts.join(' — ').replace(' — ', ': '),
    };
  }

  private async getHouseholdDefaultCurrency(householdId: string): Promise<string> {
    try {
      const household = await this.prisma.household?.findUnique?.({
        where: { id: householdId },
        select: { defaultCurrency: true },
      });
      return (household?.defaultCurrency || 'USD').toUpperCase();
    } catch {
      return 'USD';
    }
  }

  private async upsertBankPromotion(params: {
    householdId: string;
    connectionId: string | null;
    messageId: string;
    fromAddress: string;
    subject: string;
    parsedPromo: ParsedBankPromotionResult;
    matchedAccount: any | null;
    opportunityProposal: string;
    estimatedSavings?: number;
  }) {
    const householdDefaultCurrency = await this.getHouseholdDefaultCurrency(params.householdId);
    const data = {
      householdId: params.householdId,
      connectionId: params.connectionId,
      accountId: params.matchedAccount?.id || null,
      messageId: params.messageId.slice(0, 250),
      bankName: (params.parsedPromo.bankName || 'Tu Banco').slice(0, 100),
      title: (params.parsedPromo.title || params.subject || 'Promoción Bancaria').slice(0, 160),
      merchant: params.parsedPromo.merchant?.slice(0, 120) || null,
      categoryHint: params.parsedPromo.categoryHint || null,
      promoType: params.parsedPromo.promoType || BankPromotionType.CASHBACK,
      benefitValue: params.parsedPromo.benefitValue ?? null,
      benefitUnit: params.parsedPromo.benefitUnit || 'PERCENT',
      maxBenefitCap: params.parsedPromo.maxBenefitCap ?? null,
      minSpend: params.parsedPromo.minSpend ?? null,
      currency: params.parsedPromo.currency || params.matchedAccount?.currency || householdDefaultCurrency,
      cardHint: params.parsedPromo.cardHint || null,
      opportunityProposal: params.opportunityProposal,
      estimatedSavings: params.estimatedSavings ?? null,
      validUntil: params.parsedPromo.validUntil || null,
      rawSnippet: params.parsedPromo.cleanSnippet || null,
      sourceSubject: (params.subject || '').slice(0, 250),
      sourceFrom: (params.fromAddress || '').slice(0, 250),
      status: BankPromotionStatus.ACTIVE,
    };

    if (this.prisma.bankPromotion?.upsert) {
      return this.prisma.bankPromotion.upsert({
        where: {
          householdId_messageId: {
            householdId: params.householdId,
            messageId: data.messageId,
          },
        },
        update: {},
        create: data,
        include: {
          account: {
            select: {
              id: true,
              name: true,
              type: true,
              currency: true,
              institutionName: true,
              lastFourDigits: true,
            },
          },
        },
      });
    }

    return this.prisma.bankPromotion.create({
      data,
      include: {
        account: {
          select: {
            id: true,
            name: true,
            type: true,
            currency: true,
            institutionName: true,
            lastFourDigits: true,
          },
        },
      },
    });
  }

  async getPromotions(
    householdId: string,
    userId: string,
    statusFilter: 'ACTIVE' | 'ALL' = 'ACTIVE',
  ) {
    await this.assertAdultUser(householdId, userId);

    // Auto-expire past-due active promotions
    if (this.prisma.bankPromotion?.updateMany) {
      await this.prisma.bankPromotion
        .updateMany({
          where: {
            householdId,
            status: BankPromotionStatus.ACTIVE,
            validUntil: { lt: new Date() },
          },
          data: { status: BankPromotionStatus.EXPIRED },
        })
        .catch(() => {});
    }

    return this.prisma.bankPromotion.findMany({
      where: {
        householdId,
        ...(statusFilter === 'ALL' ? {} : { status: BankPromotionStatus.ACTIVE }),
      },
      include: {
        account: {
          select: {
            id: true,
            name: true,
            type: true,
            currency: true,
            institutionName: true,
            lastFourDigits: true,
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }],
      take: 30,
    });
  }

  async updatePromotionStatus(
    householdId: string,
    userId: string,
    id: string,
    status: BankPromotionStatus,
  ) {
    await this.assertAdultUser(householdId, userId);
    const existing = await this.prisma.bankPromotion.findFirst({
      where: { id, householdId },
    });
    if (!existing) {
      throw new NotFoundException('Promoción bancaria no encontrada');
    }

    const updated = await this.prisma.bankPromotion.update({
      where: { id: existing.id },
      data: { status },
      include: {
        account: {
          select: {
            id: true,
            name: true,
            type: true,
            currency: true,
            institutionName: true,
            lastFourDigits: true,
          },
        },
      },
    });

    this.eventsGateway?.notifyHouseholdChange(
      householdId,
      'bank_promotion',
      'UPDATE',
      userId,
    );
    return updated;
  }

  async createPromotionReminder(householdId: string, userId: string, id: string) {
    await this.assertAdultUser(householdId, userId);
    const promo = await this.prisma.bankPromotion.findFirst({
      where: { id, householdId },
    });
    if (!promo) {
      throw new NotFoundException('Promoción bancaria no encontrada');
    }

    const now = Date.now();
    let dueDate = new Date(now + 2 * 24 * 3600 * 1000);
    if (promo.validUntil && promo.validUntil.getTime() > now + 24 * 3600 * 1000) {
      dueDate = new Date(promo.validUntil.getTime() - 24 * 3600 * 1000);
    }

    const reminder = await this.prisma.reminder.create({
      data: {
        householdId,
        title: `Aprovechar promo: ${promo.title}`.slice(0, 120),
        amount: Number(promo.minSpend || promo.estimatedSavings || 0),
        dueDate,
        isPaid: false,
      },
    });

    this.eventsGateway?.notifyHouseholdChange(householdId, 'reminder', 'CREATE', userId);
    return reminder;
  }

  async deletePromotion(householdId: string, userId: string, id: string) {
    await this.assertAdultUser(householdId, userId);
    const existing = await this.prisma.bankPromotion.findFirst({
      where: { id, householdId },
    });
    if (!existing) {
      throw new NotFoundException('Promoción bancaria no encontrada');
    }
    await this.prisma.bankPromotion.delete({ where: { id: existing.id } });
    this.eventsGateway?.notifyHouseholdChange(
      householdId,
      'bank_promotion',
      'DELETE',
      userId,
    );
    return { success: true, id: existing.id };
  }
}

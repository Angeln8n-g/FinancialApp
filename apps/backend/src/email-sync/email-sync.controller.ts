import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, UserPayload } from '../auth/get-user.decorator';
import { EMAIL_PROVIDER_PRESETS } from './email-presets';
import { EmailSyncService } from './email-sync.service';
import { EmailImapWorkerService } from './email-imap-worker.service';
import {
  CreateEmailConnectionDto,
  SimulateBankEmailDto,
  SyncNowDto,
  TestEmailConnectionDto,
  UpdateBankPromotionDto,
  UpdateEmailConnectionDto,
} from './email-sync.dto';

@UseGuards(JwtAuthGuard)
@Controller(['email-sync', 'api/email-sync'])
export class EmailSyncController {
  constructor(
    private readonly emailSyncService: EmailSyncService,
    private readonly imapWorkerService: EmailImapWorkerService,
  ) {}

  @Get('presets')
  getPresets() {
    return {
      presets: Object.values(EMAIL_PROVIDER_PRESETS),
    };
  }

  @Post('test-connection')
  async testConnection(
    @CurrentUser() user: UserPayload,
    @Body() dto: TestEmailConnectionDto,
  ) {
    await this.emailSyncService.assertAdultUser(user.householdId, user.userId);
    const resolved = this.emailSyncService.resolveImapConfig({
      emailAddress: dto.emailAddress,
      providerPreset: dto.providerPreset,
      imapHost: dto.imapHost,
      imapPort: dto.imapPort,
      imapSecure: dto.imapSecure,
      mailboxFolder: dto.mailboxFolder,
    });

    const info = await this.imapWorkerService.verifyImapCredentials({
      emailAddress: dto.emailAddress,
      appPassword: dto.appPassword,
      imapHost: resolved.imapHost,
      imapPort: resolved.imapPort,
      imapSecure: resolved.imapSecure,
      mailboxFolder: resolved.mailboxFolder,
    });

    return {
      success: true,
      message: `Conexión IMAP exitosa con ${resolved.imapHost}. Buzón "${resolved.mailboxFolder}" listo (${info.exists} mensajes actuales).`,
      resolvedConfig: resolved,
      mailbox: info,
    };
  }

  @Get('connections')
  async getConnections(@CurrentUser() user: UserPayload) {
    return this.emailSyncService.getConnections(user.householdId, user.userId);
  }

  @Post('connections')
  async createConnection(
    @CurrentUser() user: UserPayload,
    @Body() dto: CreateEmailConnectionDto,
  ) {
    await this.emailSyncService.assertAdultUser(user.householdId, user.userId);
    const resolved = this.emailSyncService.resolveImapConfig({
      emailAddress: dto.emailAddress,
      providerPreset: dto.providerPreset,
      imapHost: dto.imapHost,
      imapPort: dto.imapPort,
      imapSecure: dto.imapSecure,
      mailboxFolder: dto.mailboxFolder,
    });

    const baseline = await this.imapWorkerService.verifyImapCredentials({
      emailAddress: dto.emailAddress,
      appPassword: dto.appPassword,
      imapHost: resolved.imapHost,
      imapPort: resolved.imapPort,
      imapSecure: resolved.imapSecure,
      mailboxFolder: resolved.mailboxFolder,
    });

    const saved = await this.emailSyncService.createOrUpdateConnection(
      user.userId,
      user.householdId,
      dto,
      baseline,
    );

    // Start real-time IMAP IDLE listener immediately in background
    this.imapWorkerService.startWorker(saved.id).catch(() => {});

    return saved;
  }

  @Patch('connections/:id')
  async updateConnection(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateEmailConnectionDto,
  ) {
    const existing = await this.emailSyncService.getConnectionById(
      user.householdId,
      id,
      user.userId,
    );

    if (dto.appPassword && dto.appPassword.trim()) {
      await this.imapWorkerService.verifyImapCredentials({
        emailAddress: existing.emailAddress,
        appPassword: dto.appPassword,
        imapHost: dto.imapHost || existing.imapHost,
        imapPort: dto.imapPort || existing.imapPort,
        imapSecure:
          dto.imapSecure !== undefined ? dto.imapSecure : existing.imapSecure,
        mailboxFolder: dto.mailboxFolder || existing.mailboxFolder,
      });
    }

    const updated = await this.emailSyncService.updateConnection(
      user.householdId,
      user.userId,
      id,
      dto,
    );

    if (updated.isActive) {
      this.imapWorkerService.startWorker(updated.id).catch(() => {});
    } else {
      await this.imapWorkerService.stopWorker(updated.id);
    }

    return updated;
  }

  @Delete('connections/:id')
  async deleteConnection(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    await this.imapWorkerService.stopWorker(id);
    return this.emailSyncService.deleteConnection(
      user.householdId,
      user.userId,
      id,
    );
  }

  @Post('connections/:id/sync-now')
  async syncNow(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Body() dto: SyncNowDto,
  ) {
    await this.emailSyncService.assertAdultUser(user.householdId, user.userId);
    return this.imapWorkerService.syncRecentEmailsOnDemand(
      id,
      user.householdId,
      dto?.lookbackHours || 24,
    );
  }

  @Get('logs')
  async getLogs(
    @CurrentUser() user: UserPayload,
    @Query('connectionId') connectionId?: string,
  ) {
    return this.emailSyncService.getLogs(
      user.householdId,
      user.userId,
      connectionId,
    );
  }

  @Post('simulate')
  async simulate(
    @CurrentUser() user: UserPayload,
    @Body() dto: SimulateBankEmailDto,
  ) {
    return this.emailSyncService.simulateBankEmail(
      user.userId,
      user.householdId,
      dto,
    );
  }

  @Get('promotions')
  async getPromotions(
    @CurrentUser() user: UserPayload,
    @Query('status') status?: 'ACTIVE' | 'ALL',
  ) {
    return this.emailSyncService.getPromotions(
      user.householdId,
      user.userId,
      status === 'ALL' ? 'ALL' : 'ACTIVE',
    );
  }

  @Patch('promotions/:id')
  async updatePromotion(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
    @Body() dto: UpdateBankPromotionDto,
  ) {
    return this.emailSyncService.updatePromotionStatus(
      user.householdId,
      user.userId,
      id,
      dto.status,
    );
  }

  @Post('promotions/:id/remind')
  async remindPromotion(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    return this.emailSyncService.createPromotionReminder(
      user.householdId,
      user.userId,
      id,
    );
  }

  @Delete('promotions/:id')
  async deletePromotion(
    @CurrentUser() user: UserPayload,
    @Param('id') id: string,
  ) {
    return this.emailSyncService.deletePromotion(
      user.householdId,
      user.userId,
      id,
    );
  }
}

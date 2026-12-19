import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EventsGateway } from '../events/events.gateway';
import { EmailSyncService } from './email-sync.service';
export declare class EmailImapWorkerService implements OnModuleInit, OnModuleDestroy {
    private prisma;
    private emailSyncService;
    private notificationsService?;
    private eventsGateway?;
    private readonly logger;
    private sessions;
    constructor(prisma: PrismaService, emailSyncService: EmailSyncService, notificationsService?: NotificationsService | undefined, eventsGateway?: EventsGateway | undefined);
    onModuleInit(): void;
    onModuleDestroy(): Promise<void>;
    private bootActiveConnections;
    private createImapClient;
    private isAuthError;
    private formatImapError;
    verifyImapCredentials(params: {
        emailAddress: string;
        appPassword: string;
        imapHost: string;
        imapPort: number;
        imapSecure: boolean;
        mailboxFolder: string;
    }): Promise<{
        uidNext: number;
        uidValidity: string;
        exists: number;
    }>;
    stopWorker(connectionId: string): Promise<void>;
    startWorker(connectionId: string): Promise<void>;
    private connectAndListen;
    private scheduleReconnect;
    private enqueueCatchUp;
    private parseRawMimeMessage;
    private catchUpNewEmails;
    syncRecentEmailsOnDemand(connectionId: string, householdId: string, lookbackHours?: number): Promise<{
        success: boolean;
        scannedCount: number;
        processedCount: number;
        promotionsCount: number;
        duplicateCount: number;
        ignoredCount: number;
        failedCount: number;
    }>;
}

import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { TransactionsModule } from '../transactions/transactions.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { EventsModule } from '../events/events.module';
import { CurrencyModule } from '../currency/currency.module';
import { BankEmailParserService } from './bank-email-parser.service';
import { EmailSyncService } from './email-sync.service';
import { EmailImapWorkerService } from './email-imap-worker.service';
import { EmailSyncController } from './email-sync.controller';

@Module({
  imports: [
    PrismaModule,
    TransactionsModule,
    NotificationsModule,
    EventsModule,
    CurrencyModule,
  ],
  controllers: [EmailSyncController],
  providers: [
    BankEmailParserService,
    EmailSyncService,
    EmailImapWorkerService,
  ],
  exports: [
    BankEmailParserService,
    EmailSyncService,
    EmailImapWorkerService,
  ],
})
export class EmailSyncModule {}

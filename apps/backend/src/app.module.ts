import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AccountsModule } from './accounts/accounts.module';
import { TransactionsModule } from './transactions/transactions.module';
import { CategoriesModule } from './categories/categories.module';
import { HouseholdModule } from './household/household.module';
import { EventsModule } from './events/events.module';
import { ReportsModule } from './reports/reports.module';
import { RemindersModule } from './reminders/reminders.module';
import { BudgetsModule } from './budgets/budgets.module';
import { GoalsModule } from './goals/goals.module';
import { DebtsModule } from './debts/debts.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PatrimonyModule } from './patrimony/patrimony.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AllowancesModule } from './allowances/allowances.module';
import { CurrencyModule } from './currency/currency.module';
import { QuickEntryModule } from './quick-entry/quick-entry.module';
import { OcrModule } from './ocr/ocr.module';
import { EmailSyncModule } from './email-sync/email-sync.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    PrismaModule,
    AuthModule,
    AccountsModule,
    TransactionsModule,
    CategoriesModule,
    HouseholdModule,
    EventsModule,
    ReportsModule,
    RemindersModule,
    BudgetsModule,
    GoalsModule,
    DebtsModule,
    SubscriptionsModule,
    PatrimonyModule,
    NotificationsModule,
    AllowancesModule,
    CurrencyModule,
    QuickEntryModule,
    OcrModule,
    EmailSyncModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}

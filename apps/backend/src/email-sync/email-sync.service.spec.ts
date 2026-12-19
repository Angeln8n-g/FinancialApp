import { Test, TestingModule } from '@nestjs/testing';
import {
  AccountType,
  BankPromotionStatus,
  BankPromotionType,
  EmailSyncResultStatus,
  TransactionType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionsService } from '../transactions/transactions.service';
import { NotificationsService } from '../notifications/notifications.service';
import { EventsGateway } from '../events/events.gateway';
import { BankEmailParserService } from './bank-email-parser.service';
import { EmailSyncService } from './email-sync.service';
import { decryptSecret, encryptSecret } from './email-crypto.util';

describe('EmailSyncService', () => {
  let service: EmailSyncService;

  const mockPrisma: any = {
    account: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
    },
    category: {
      findMany: jest.fn(),
    },
    transaction: {
      findFirst: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
    },
    bankPromotion: {
      upsert: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      delete: jest.fn(),
    },
    debt: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
    emailConnection: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    emailSyncLog: {
      findUnique: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
    },
    auditLog: {
      findMany: jest.fn().mockResolvedValue([]),
    },
    householdMember: {
      findFirst: jest.fn().mockResolvedValue(null),
    },
  };

  const mockTransactionsService = {
    create: jest.fn(),
  };

  const mockNotificationsService = {
    createNotification: jest.fn().mockResolvedValue({}),
  };

  const mockEventsGateway = {
    notifyHouseholdChange: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BankEmailParserService,
        EmailSyncService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: TransactionsService, useValue: mockTransactionsService },
        { provide: NotificationsService, useValue: mockNotificationsService },
        { provide: EventsGateway, useValue: mockEventsGateway },
      ],
    }).compile();

    service = module.get<EmailSyncService>(EmailSyncService);
  });

  it('encrypts and decrypts IMAP credentials cleanly and redacts password on sanitize', () => {
    const encrypted = encryptSecret('abcd efgh ijkl mnop');
    expect(encrypted).not.toContain('abcd');
    expect(decryptSecret(encrypted)).toBe('abcd efgh ijkl mnop');

    const sanitized = service.sanitizeConnection({
      id: 'conn_1',
      emailAddress: 'user@gmail.com',
      encryptedPassword: encrypted,
    });
    expect(sanitized.encryptedPassword).toBeUndefined();
    expect(sanitized.hasPassword).toBe(true);
  });

  it('matches the exact account by lastFourDigits and institutionName, falling back to defaultAccountId', async () => {
    mockPrisma.account.findMany.mockResolvedValue([
      {
        id: 'acc_cash',
        name: 'Efectivo',
        type: AccountType.CASH,
        currency: 'USD',
        institutionName: null,
        lastFourDigits: null,
      },
      {
        id: 'acc_card_bhd',
        name: 'Visa Oro BHD',
        type: AccountType.CREDIT_CARD,
        currency: 'DOP',
        institutionName: 'Banco BHD',
        lastFourDigits: '4521',
      },
      {
        id: 'acc_checking_pop',
        name: 'Cuenta Corriente Popular',
        type: AccountType.BANK_ACCOUNT,
        currency: 'USD',
        institutionName: 'Banco Popular',
        lastFourDigits: '8890',
      },
    ]);

    const matchedCard = await service.matchAccountForEmail(
      'hh_1',
      {
        isBankingTransaction: true,
        isFinancialSender: true,
        type: TransactionType.EXPENSE,
        amount: 45,
        currency: 'DOP',
        bankName: 'Banco BHD',
        lastFourDigits: '4521',
        cardHint: 'CREDIT_CARD',
        transactionDate: new Date(),
        cleanSnippet: '',
        confidence: 0.9,
      },
      'acc_cash',
    );
    expect(matchedCard?.id).toBe('acc_card_bhd');

    const fallbackMatched = await service.matchAccountForEmail(
      'hh_1',
      {
        isBankingTransaction: true,
        isFinancialSender: true,
        type: TransactionType.EXPENSE,
        amount: 20,
        transactionDate: new Date(),
        cleanSnippet: '',
        confidence: 0.7,
      },
      'acc_checking_pop',
    );
    expect(fallbackMatched?.id).toBe('acc_checking_pop');
  });

  it('processes a bank alert email automatically, skips duplicates, and updates credit card debt', async () => {
    const conn = {
      id: 'conn_1',
      userId: 'user_1',
      householdId: 'hh_1',
      emailAddress: 'angel@gmail.com',
      defaultAccountId: 'acc_1',
      senderFilter: null,
    };

    // First call: not duplicate
    mockPrisma.emailSyncLog.findUnique.mockResolvedValueOnce(null);
    mockPrisma.account.findMany.mockResolvedValue([
      {
        id: 'acc_1',
        name: 'Visa Popular',
        type: AccountType.CREDIT_CARD,
        currency: 'USD',
        institutionName: 'Banco Popular',
        lastFourDigits: '7744',
      },
    ]);
    mockPrisma.category.findMany.mockResolvedValue([
      { id: 'cat_super', name: 'Supermercado' },
    ]);
    mockPrisma.transaction.findFirst.mockResolvedValueOnce(null);
    mockTransactionsService.create.mockResolvedValueOnce({
      id: 'tx_100',
      amount: 64.5,
      type: TransactionType.EXPENSE,
    });
    mockPrisma.debt.findFirst.mockResolvedValueOnce({
      id: 'debt_1',
      remainingAmount: 200,
    });
    mockPrisma.emailSyncLog.create.mockResolvedValueOnce({
      id: 'log_1',
      status: EmailSyncResultStatus.PROCESSED,
    });

    const result = await service.processIncomingEmail(conn, {
      uid: 10,
      messageId: '<msg-001@popular.com>',
      fromAddress: 'alertas@popularenlinea.com',
      subject: 'Notificación de Consumo Tarjeta *7744',
      textBody:
        'Consumo aprobado en SUPERMERCADO SIRENA por $64.50 USD con su tarjeta terminada en 7744.',
      date: new Date('2026-12-07T10:00:00Z'),
    });

    expect(result.status).toBe(EmailSyncResultStatus.PROCESSED);
    expect(mockTransactionsService.create).toHaveBeenCalledWith(
      'hh_1',
      expect.objectContaining({
        accountId: 'acc_1',
        categoryId: 'cat_super',
        type: TransactionType.EXPENSE,
        amount: 64.5,
      }),
      'user_1',
    );
    expect(mockPrisma.debt.update).toHaveBeenCalledWith({
      where: { id: 'debt_1' },
      data: { remainingAmount: 264.5, isPaidOff: false },
    });
    expect(mockNotificationsService.createNotification).toHaveBeenCalled();

    // Second call with same messageId -> DUPLICATE
    mockPrisma.emailSyncLog.findUnique.mockResolvedValueOnce({
      id: 'log_1',
      status: EmailSyncResultStatus.PROCESSED,
    });
    const dupResult = await service.processIncomingEmail(conn, {
      uid: 10,
      messageId: '<msg-001@popular.com>',
      fromAddress: 'alertas@popularenlinea.com',
      subject: 'Notificación de Consumo Tarjeta *7744',
      textBody: 'Consumo aprobado por $64.50 USD.',
      date: new Date('2026-12-07T10:00:00Z'),
    });
    expect(dupResult.status).toBe(EmailSyncResultStatus.DUPLICATE);
    expect(mockTransactionsService.create).toHaveBeenCalledTimes(1);
  });

  it('routes a bank cashback promo email to BankPromotion with personalized savings estimate', async () => {
    const conn = {
      id: 'conn_1',
      userId: 'user_1',
      householdId: 'hh_1',
      emailAddress: 'angel@gmail.com',
      defaultAccountId: 'acc_card',
      senderFilter: null,
    };

    mockPrisma.emailSyncLog.findUnique.mockResolvedValueOnce(null);
    mockPrisma.account.findMany.mockResolvedValue([
      {
        id: 'acc_card',
        name: 'Visa Oro BHD',
        type: AccountType.CREDIT_CARD,
        currency: 'USD',
        institutionName: 'Banco BHD',
        lastFourDigits: '4521',
      },
    ]);
    // 45-day spend of 360 in Supermercado -> ~240/month -> 20% = 48.00 savings
    mockPrisma.transaction.findMany.mockResolvedValueOnce([
      {
        amount: 360,
        description: 'Compras Supermercado Nacional',
        category: { name: 'Supermercado' },
      },
    ]);
    mockPrisma.bankPromotion.upsert.mockImplementationOnce(({ create }: any) =>
      Promise.resolve({
        id: 'promo_1',
        ...create,
        status: BankPromotionStatus.ACTIVE,
      }),
    );
    mockPrisma.emailSyncLog.create.mockResolvedValueOnce({
      id: 'log_promo_1',
      status: EmailSyncResultStatus.PROMOTION_CAPTURED,
    });

    const result = await service.processIncomingEmail(conn, {
      uid: 11,
      messageId: '<promo-001@bhd.com.do>',
      fromAddress: 'promociones@bhd.com.do',
      fromName: 'Banco BHD',
      subject: '20% de Cashback en Supermercado Nacional',
      textBody:
        'Disfruta 20% de Cashback en Supermercado Nacional con tu Tarjeta de Crédito Visa *4521. Tope máximo: $60.00 USD. Válido hasta el 31 de diciembre de 2026.',
      date: new Date('2026-12-18T14:00:00Z'),
    });

    expect(result.status).toBe(EmailSyncResultStatus.PROMOTION_CAPTURED);
    expect(mockTransactionsService.create).not.toHaveBeenCalled();
    expect(mockPrisma.bankPromotion.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          householdId: 'hh_1',
          accountId: 'acc_card',
          promoType: BankPromotionType.CASHBACK,
          estimatedSavings: 48,
        }),
      }),
    );
    expect(mockNotificationsService.createNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'BANK_PROMOTION',
      }),
    );
    expect(mockEventsGateway.notifyHouseholdChange).toHaveBeenCalledWith(
      'hh_1',
      'bank_promotion',
      'CREATE',
      'user_1',
    );
  });
});

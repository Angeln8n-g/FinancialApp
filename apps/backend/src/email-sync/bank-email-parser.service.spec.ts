import { TransactionType } from '@prisma/client';
import { BankEmailParserService } from './bank-email-parser.service';

describe('BankEmailParserService', () => {
  let parser: BankEmailParserService;

  beforeEach(() => {
    parser = new BankEmailParserService();
  });

  it('should parse a credit/debit card purchase in Spanish with RD$ and last 4 digits', () => {
    const result = parser.parseBankEmail({
      fromAddress: 'notificaciones@banreservas.com',
      fromName: 'Banreservas Alertas',
      subject: 'Notificación de Consumo Tarjeta *4521',
      textBody: `
        Estimado cliente,
        Se ha realizado un consumo con su tarjeta de crédito terminada en 4521.
        Comercio: SUPERMERCADO NACIONAL
        Monto: RD$ 2,450.75
        Fecha: 07/12/2026
      `,
    });

    expect(result.isBankingTransaction).toBe(true);
    expect(result.type).toBe(TransactionType.EXPENSE);
    expect(result.operationKind).toBe('PURCHASE');
    expect(result.amount).toBe(2450.75);
    expect(result.currency).toBe('DOP');
    expect(result.lastFourDigits).toBe('4521');
    expect(result.bankName).toBe('Banreservas');
    expect(result.merchant).toContain('SUPERMERCADO NACIONAL');
    expect(result.description).toContain('[Auto-Email]');
  });

  it('should parse an English card purchase alert', () => {
    const result = parser.parseBankEmail({
      fromAddress: 'no-reply@alerts.chase.com',
      subject: 'Your $48.20 transaction at UBER TRIP',
      textBody: `
        Chase Card ending in 9912
        Amount: $48.20 USD
        Merchant: UBER TRIP
        A charge was charged to your card.
      `,
    });

    expect(result.isBankingTransaction).toBe(true);
    expect(result.type).toBe(TransactionType.EXPENSE);
    expect(result.amount).toBe(48.2);
    expect(result.currency).toBe('USD');
    expect(result.lastFourDigits).toBe('9912');
    expect(result.bankName).toBe('Chase');
    expect(result.merchant).toContain('UBER TRIP');
  });

  it('should parse a checking account / ATM withdrawal as EXPENSE', () => {
    const result = parser.parseBankEmail({
      fromAddress: 'alertas@bpd.com.do',
      subject: 'Aviso de Retiro de Cuenta Corriente',
      htmlBody: `
        <div>
          <p><strong>Banco Popular Dominicano</strong></p>
          <p>Se registró un retiro de su cuenta corriente terminada en 3310.</p>
          <p>Lugar: Cajero Automático Ágora Mall</p>
          <p>Monto: $250.00 USD</p>
        </div>
      `,
    });

    expect(result.isBankingTransaction).toBe(true);
    expect(result.type).toBe(TransactionType.EXPENSE);
    expect(result.operationKind).toBe('WITHDRAWAL');
    expect(result.amount).toBe(250);
    expect(result.currency).toBe('USD');
    expect(result.lastFourDigits).toBe('3310');
    expect(result.bankName).toBe('Banco Popular');
  });

  it('should parse an incoming deposit / transfer received as INCOME', () => {
    const result = parser.parseBankEmail({
      fromAddress: 'notificaciones@bhd.com.do',
      subject: 'Aviso de Depósito Recibido',
      textBody: `
        Banco BHD le informa que has recibido un depósito en tu cuenta de ahorros *8890.
        Ordenante: Carlos Mendoza
        Monto: RD$ 15,000.00
      `,
    });

    expect(result.isBankingTransaction).toBe(true);
    expect(result.type).toBe(TransactionType.INCOME);
    expect(result.operationKind).toBe('DEPOSIT');
    expect(result.amount).toBe(15000);
    expect(result.currency).toBe('DOP');
    expect(result.lastFourDigits).toBe('8890');
    expect(result.bankName).toBe('Banco BHD');
    expect(result.merchant).toContain('Carlos Mendoza');
  });

  it('should distinguish outgoing transfer vs incoming transfer', () => {
    const outgoing = parser.parseBankEmail({
      fromAddress: 'alertas@bbva.com',
      subject: 'Transferencia realizada con éxito',
      textBody: 'Se realizó una transferencia enviada desde cuenta *1122 por $120.00 USD.',
    });
    const incoming = parser.parseBankEmail({
      fromAddress: 'alertas@bbva.com',
      subject: 'Transferencia recibida en tu cuenta',
      textBody: 'Recibiste una transferencia en tu cuenta *1122 por $320.00 USD.',
    });

    expect(outgoing.isBankingTransaction).toBe(true);
    expect(outgoing.type).toBe(TransactionType.EXPENSE);
    expect(incoming.isBankingTransaction).toBe(true);
    expect(incoming.type).toBe(TransactionType.INCOME);
  });

  it('should reject OTP codes, declined transactions, statements, and loan promos', () => {
    const otp = parser.parseBankEmail({
      fromAddress: 'seguridad@banreservas.com',
      subject: 'Tu código de verificación',
      textBody: 'Tu código de verificación OTP es 482910 para autorizar $500.00.',
    });
    const declined = parser.parseBankEmail({
      fromAddress: 'alertas@bhd.com.do',
      subject: 'Compra rechazada',
      textBody: 'Su compra por $85.00 en Amazon fue rechazada por fondos insuficientes.',
    });
    const statement = parser.parseBankEmail({
      fromAddress: 'estado@popular.com',
      subject: 'Tu estado de cuenta disponible',
      textBody: 'Ya está disponible tu estado de cuenta del mes. Pago mínimo $100.00.',
    });
    const promo = parser.parseBankEmail({
      fromAddress: 'mercadeo@santander.com',
      subject: 'Préstamo pre-aprobado para ti',
      textBody: 'Tienes una oferta exclusiva de crédito por $10,000.00.',
    });

    expect(otp.isBankingTransaction).toBe(false);
    expect(declined.isBankingTransaction).toBe(false);
    expect(statement.isBankingTransaction).toBe(false);
    expect(promo.isBankingTransaction).toBe(false);
  });
});

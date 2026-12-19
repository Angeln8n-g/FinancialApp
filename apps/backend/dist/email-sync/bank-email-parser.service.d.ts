import { BankPromotionType, TransactionType } from '@prisma/client';
export type BankOperationKind = 'PURCHASE' | 'WITHDRAWAL' | 'TRANSFER_OUT' | 'DEPOSIT' | 'TRANSFER_IN';
export interface ParsedBankEmailResult {
    isBankingTransaction: boolean;
    ignoreReason?: string;
    isFinancialSender: boolean;
    type?: TransactionType;
    amount?: number;
    currency?: string;
    merchant?: string;
    description?: string;
    bankName?: string;
    lastFourDigits?: string;
    operationKind?: BankOperationKind;
    transactionDate: Date;
    cleanSnippet: string;
    confidence: number;
    cardHint?: 'CREDIT_CARD' | 'BANK_ACCOUNT' | 'DEBIT_CARD' | null;
}
export interface ParsedBankPromotionResult {
    isBankPromotion: boolean;
    ignoreReason?: string;
    bankName?: string;
    title?: string;
    merchant?: string;
    categoryHint?: string;
    promoType?: BankPromotionType;
    benefitValue?: number;
    benefitUnit?: 'PERCENT' | 'FIXED' | 'MULTIPLIER';
    maxBenefitCap?: number;
    minSpend?: number;
    currency?: string;
    cardHint?: string;
    lastFourDigits?: string;
    validUntil?: Date;
    cleanSnippet: string;
    confidence: number;
}
export declare class BankEmailParserService {
    extractCleanText(subject: string, textBody?: string, htmlBody?: string): string;
    looksLikeFinancialSender(fromAddress: string, fromName?: string): boolean;
    private matchesSenderFilter;
    private normalizeNumber;
    private detectCurrency;
    private extractAmount;
    private extractLastFourDigits;
    private extractBankName;
    private extractMerchantOrConcept;
    parseBankEmail(input: {
        fromAddress: string;
        fromName?: string;
        subject: string;
        textBody?: string;
        htmlBody?: string;
        date?: Date;
        senderFilter?: string | null;
    }): ParsedBankEmailResult;
    private detectCategoryHintFromText;
    private extractPromoDate;
    private extractLabeledPromoAmount;
    parseBankPromotion(input: {
        fromAddress: string;
        fromName?: string;
        subject: string;
        textBody?: string;
        htmlBody?: string;
        date?: Date;
        senderFilter?: string | null;
    }): ParsedBankPromotionResult;
}

import { PrismaService } from '../prisma/prisma.service';
export interface ReceiptLineItem {
    description: string;
    price: number;
    quantity?: number;
}
export interface ScannedReceiptResult {
    merchantName: string;
    date: string;
    totalAmount: number;
    subtotal: number;
    taxAmount: number;
    currency: string;
    categorySuggestion: string | null;
    categoryId: string | null;
    accountSuggestion: string | null;
    accountId: string | null;
    lineItems: ReceiptLineItem[];
    paymentMethod: string | null;
    isSharedSuggestion: boolean;
    rawText: string;
    confidence: number;
}
export declare class OcrService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    parseReceiptText(rawText: string, householdId: string): Promise<ScannedReceiptResult>;
    parseReceiptImage(imageBase64: string, mimeType: string | undefined, householdId: string): Promise<{
        candidate: ScannedReceiptResult;
        ocrExtracted: boolean;
        warning?: string;
    }>;
    getSampleReceipts(): {
        id: string;
        title: string;
        merchant: string;
        amount: number;
        category: string;
        sampleImage: string;
        rawText: string;
    }[];
}

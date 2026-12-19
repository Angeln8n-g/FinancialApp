import { BankPromotionStatus } from '@prisma/client';
export declare class TestEmailConnectionDto {
    emailAddress: string;
    appPassword: string;
    providerPreset?: string;
    imapHost?: string;
    imapPort?: number;
    imapSecure?: boolean;
    mailboxFolder?: string;
}
export declare class CreateEmailConnectionDto extends TestEmailConnectionDto {
    defaultAccountId?: string;
    senderFilter?: string;
}
export declare class UpdateEmailConnectionDto {
    appPassword?: string;
    providerPreset?: string;
    imapHost?: string;
    imapPort?: number;
    imapSecure?: boolean;
    mailboxFolder?: string;
    defaultAccountId?: string | null;
    senderFilter?: string | null;
    isActive?: boolean;
}
export declare class SyncNowDto {
    lookbackHours?: number;
}
export declare class SimulateBankEmailDto {
    fromAddress: string;
    subject: string;
    body: string;
    dryRun?: boolean;
    connectionId?: string;
}
export declare class UpdateBankPromotionDto {
    status: BankPromotionStatus;
}

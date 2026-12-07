export interface EmailProviderPreset {
    id: 'GMAIL' | 'OUTLOOK' | 'ICLOUD' | 'YAHOO' | 'ZOHO' | 'CUSTOM';
    label: string;
    imapHost: string;
    imapPort: number;
    imapSecure: boolean;
    domains: string[];
    appPasswordGuideUrl: string;
    steps: string[];
}
export declare const EMAIL_PROVIDER_PRESETS: Record<EmailProviderPreset['id'], EmailProviderPreset>;
export declare function detectPresetFromEmail(email: string): EmailProviderPreset;

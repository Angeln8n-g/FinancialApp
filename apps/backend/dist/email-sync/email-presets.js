"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EMAIL_PROVIDER_PRESETS = void 0;
exports.detectPresetFromEmail = detectPresetFromEmail;
exports.EMAIL_PROVIDER_PRESETS = {
    GMAIL: {
        id: 'GMAIL',
        label: 'Gmail / Google Workspace',
        imapHost: 'imap.gmail.com',
        imapPort: 993,
        imapSecure: true,
        domains: ['gmail.com', 'googlemail.com'],
        appPasswordGuideUrl: 'https://myaccount.google.com/apppasswords',
        steps: [
            'Activa la Verificación en 2 pasos en tu Cuenta de Google.',
            'Entra a Seguridad > Contraseñas de aplicaciones (App Passwords).',
            'Crea una contraseña llamada "HogarIQ" y copia los 16 caracteres generados.',
            'En Gmail > Configuración > Reenvío y correo POP/IMAP, asegúrate de tener IMAP habilitado.',
        ],
    },
    OUTLOOK: {
        id: 'OUTLOOK',
        label: 'Outlook / Hotmail / Live',
        imapHost: 'outlook.office365.com',
        imapPort: 993,
        imapSecure: true,
        domains: ['outlook.com', 'hotmail.com', 'live.com', 'msn.com'],
        appPasswordGuideUrl: 'https://account.live.com/proofs/manage/additional',
        steps: [
            'Ingresa a Seguridad de tu cuenta Microsoft.',
            'Activa la verificación en dos pasos si aún no la tienes activa.',
            'En "Contraseñas de aplicación", genera una nueva clave para HogarIQ.',
            'Verifica en Outlook Web > Correo > Sincronizar correo que POP/IMAP esté permitido.',
        ],
    },
    ICLOUD: {
        id: 'ICLOUD',
        label: 'iCloud Mail (Apple)',
        imapHost: 'imap.mail.me.com',
        imapPort: 993,
        imapSecure: true,
        domains: ['icloud.com', 'me.com', 'mac.com'],
        appPasswordGuideUrl: 'https://appleid.apple.com/account/manage',
        steps: [
            'Inicia sesión en appleid.apple.com con tu Apple ID.',
            'Ve a Inicio de sesión y seguridad > Contraseñas específicas de la app.',
            'Genera una contraseña llamada "HogarIQ" y pégala aquí.',
        ],
    },
    YAHOO: {
        id: 'YAHOO',
        label: 'Yahoo Mail',
        imapHost: 'imap.mail.yahoo.com',
        imapPort: 993,
        imapSecure: true,
        domains: ['yahoo.com', 'yahoo.es', 'ymail.com'],
        appPasswordGuideUrl: 'https://login.yahoo.com/account/security',
        steps: [
            'Accede a Seguridad de la cuenta en Yahoo.',
            'Selecciona "Generar contraseña de aplicación" y elige "Otra aplicación".',
            'Copia el código generado y úsalo en lugar de tu contraseña normal.',
        ],
    },
    ZOHO: {
        id: 'ZOHO',
        label: 'Zoho Mail',
        imapHost: 'imap.zoho.com',
        imapPort: 993,
        imapSecure: true,
        domains: ['zoho.com', 'zohomail.com'],
        appPasswordGuideUrl: 'https://accounts.zoho.com/home#security/security_pwd',
        steps: [
            'Habilita Acceso IMAP en Configuración de Zoho Mail.',
            'Genera una App-Specific Password en Zoho Accounts > Seguridad.',
        ],
    },
    CUSTOM: {
        id: 'CUSTOM',
        label: 'Otro Servidor IMAP',
        imapHost: '',
        imapPort: 993,
        imapSecure: true,
        domains: [],
        appPasswordGuideUrl: '',
        steps: [
            'Solicita a tu proveedor de correo el servidor IMAP (generalmente mail.tudominio.com) y el puerto SSL (993).',
            'Ingresa tu correo completo y tu contraseña o App Password IMAP.',
        ],
    },
};
function detectPresetFromEmail(email) {
    const domain = (email || '').split('@')[1]?.toLowerCase().trim() || '';
    for (const preset of Object.values(exports.EMAIL_PROVIDER_PRESETS)) {
        if (preset.domains.includes(domain)) {
            return preset;
        }
    }
    return exports.EMAIL_PROVIDER_PRESETS.CUSTOM;
}
//# sourceMappingURL=email-presets.js.map
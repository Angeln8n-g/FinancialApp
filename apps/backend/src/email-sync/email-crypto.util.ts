import * as crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_SALT = 'hogariq-email-imap-salt-v1';

function getEncryptionKey(): Buffer {
  const secret =
    process.env.EMAIL_ENCRYPTION_KEY ||
    process.env.JWT_SECRET ||
    'hogariq-fallback-secret-key';
  return crypto.scryptSync(secret, KEY_SALT, 32);
}

/**
 * Encrypts sensitive IMAP app passwords using AES-256-GCM.
 */
export function encryptSecret(plainText: string): string {
  const iv = crypto.randomBytes(12);
  const key = getEncryptionKey();
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts AES-256-GCM encrypted IMAP app passwords.
 */
export function decryptSecret(payload: string): string {
  const parts = (payload || '').split(':');
  if (parts.length !== 3) {
    throw new Error('Formato de credencial cifrada inválido');
  }
  const [ivHex, authTagHex, cipherHex] = parts;
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const encrypted = Buffer.from(cipherHex, 'hex');
  const key = getEncryptionKey();

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

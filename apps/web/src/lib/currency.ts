export interface CurrencyOption {
  code: string;
  name: string;
  symbol: string;
  label: string;
}

export const CURRENCY_STORAGE_KEY = 'hogariq_currency';
export const CURRENCY_SYNC_EVENT = 'hogariq:currency-sync';

export const SUPPORTED_CURRENCIES: CurrencyOption[] = [
  { code: 'USD', name: 'Dólar Estadounidense', symbol: '$', label: 'USD ($)' },
  { code: 'DOP', name: 'Peso Dominicano', symbol: 'RD$', label: 'DOP (RD$)' },
  { code: 'EUR', name: 'Euro', symbol: '€', label: 'EUR (€)' },
  { code: 'MXN', name: 'Peso Mexicano', symbol: '$', label: 'MXN ($)' },
  { code: 'COP', name: 'Peso Colombiano', symbol: '$', label: 'COP ($)' },
  { code: 'ARS', name: 'Peso Argentino', symbol: '$', label: 'ARS ($)' },
  { code: 'CLP', name: 'Peso Chileno', symbol: '$', label: 'CLP ($)' },
  { code: 'PEN', name: 'Sol Peruano', symbol: 'S/', label: 'PEN (S/)' },
  { code: 'GBP', name: 'Libra Esterlina', symbol: '£', label: 'GBP (£)' },
  { code: 'BRL', name: 'Real Brasileño', symbol: 'R$', label: 'BRL (R$)' },
  { code: 'CAD', name: 'Dólar Canadiense', symbol: '$', label: 'CAD ($)' },
  { code: 'USDT', name: 'Tether (USD)', symbol: '₮', label: 'USDT (₮)' },
];

const CURRENCY_MAP = new Map<string, CurrencyOption>(
  SUPPORTED_CURRENCIES.map((item) => [item.code, item])
);

export function isSupportedCurrency(code?: string | null): boolean {
  if (!code) return false;
  return CURRENCY_MAP.has(code.trim().toUpperCase());
}

export function normalizeCurrency(code?: string | null, fallback = 'USD'): string {
  if (code) {
    const upper = code.trim().toUpperCase();
    if (CURRENCY_MAP.has(upper)) return upper;
  }
  const fb = fallback.trim().toUpperCase();
  return CURRENCY_MAP.has(fb) ? fb : 'USD';
}

export function getCurrencyMeta(code?: string | null): CurrencyOption {
  const normalized = normalizeCurrency(code);
  return CURRENCY_MAP.get(normalized) || SUPPORTED_CURRENCIES[0];
}

export function getCurrencySymbol(code?: string | null): string {
  if (!code) return '$';
  const upper = code.trim().toUpperCase();
  return CURRENCY_MAP.get(upper)?.symbol || '$';
}

export interface FormatMoneyOptions {
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  showCode?: boolean;
  signed?: boolean;
}

export function formatMoney(
  amount: number | string | null | undefined,
  currency?: string | null,
  options: FormatMoneyOptions = {}
): string {
  const numeric = Number(amount ?? 0);
  const safe = Number.isFinite(numeric) ? numeric : 0;
  const code = normalizeCurrency(currency);
  const symbol = getCurrencySymbol(code);
  const {
    minimumFractionDigits = 2,
    maximumFractionDigits = 2,
    showCode = false,
    signed = false,
  } = options;

  const absFormatted = Math.abs(safe).toLocaleString('en-US', {
    minimumFractionDigits,
    maximumFractionDigits,
  });

  const signPrefix = safe < 0 ? '-' : signed && safe > 0 ? '+' : '';
  return showCode ? `${signPrefix}${symbol}${absFormatted} ${code}` : `${signPrefix}${symbol}${absFormatted}`;
}

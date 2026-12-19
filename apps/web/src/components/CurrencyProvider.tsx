'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch, getToken } from '@/lib/api';
import {
  CURRENCY_STORAGE_KEY,
  CURRENCY_SYNC_EVENT,
  FormatMoneyOptions,
  formatMoney,
  getCurrencySymbol,
  isSupportedCurrency,
  normalizeCurrency,
} from '@/lib/currency';

interface CurrencyContextType {
  currency: string;
  symbol: string;
  isSaving: boolean;
  error: string | null;
  lastSavedAt: number | null;
  setCurrency: (code: string) => Promise<boolean>;
  syncCurrencyFromHousehold: (code?: string | null) => void;
  formatAmount: (
    amount: number | string | null | undefined,
    overrideCurrency?: string | null,
    options?: FormatMoneyOptions
  ) => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: 'USD',
  symbol: '$',
  isSaving: false,
  error: null,
  lastSavedAt: null,
  setCurrency: async () => false,
  syncCurrencyFromHousehold: () => {},
  formatAmount: (amount, overrideCurrency, options) =>
    formatMoney(amount, overrideCurrency || 'USD', options),
});

function readStoredCurrency(): string {
  if (typeof window === 'undefined') return 'USD';
  try {
    const rawHousehold = localStorage.getItem('hogariq_household');
    if (rawHousehold) {
      const parsed = JSON.parse(rawHousehold);
      if (parsed?.defaultCurrency && isSupportedCurrency(parsed.defaultCurrency)) {
        return normalizeCurrency(parsed.defaultCurrency);
      }
    }
    const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (stored && isSupportedCurrency(stored)) {
      return normalizeCurrency(stored);
    }
  } catch {
    // Ignore malformed localStorage
  }
  return 'USD';
}

function writeStoredCurrency(code: string) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, code);
    const rawHousehold = localStorage.getItem('hogariq_household');
    if (rawHousehold) {
      const parsed = JSON.parse(rawHousehold);
      if (parsed && typeof parsed === 'object') {
        parsed.defaultCurrency = code;
        localStorage.setItem('hogariq_household', JSON.stringify(parsed));
      }
    }
  } catch {
    // Ignore storage errors
  }
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  // Start with 'USD' on SSR to avoid hydration mismatch, then sync immediately in useEffect
  const [currency, setCurrencyState] = useState<string>('USD');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  const syncCurrencyFromHousehold = useCallback((code?: string | null) => {
    if (!code || !isSupportedCurrency(code)) return;
    const normalized = normalizeCurrency(code);
    setCurrencyState(normalized);
    writeStoredCurrency(normalized);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(CURRENCY_SYNC_EVENT, { detail: normalized }));
    }
  }, []);

  useEffect(() => {
    const initial = readStoredCurrency();
    setCurrencyState(initial);

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CURRENCY_STORAGE_KEY || e.key === 'hogariq_household') {
        setCurrencyState(readStoredCurrency());
      }
    };

    const handleSyncEvent = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail && isSupportedCurrency(customEvent.detail)) {
        setCurrencyState(normalizeCurrency(customEvent.detail));
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(CURRENCY_SYNC_EVENT, handleSyncEvent);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(CURRENCY_SYNC_EVENT, handleSyncEvent);
    };
  }, []);

  const setCurrency = useCallback(
    async (codeInput: string): Promise<boolean> => {
      if (!isSupportedCurrency(codeInput)) {
        setError(`Moneda no soportada: ${codeInput}`);
        return false;
      }

      const nextCode = normalizeCurrency(codeInput);
      const prevCode = currency;

      setError(null);
      setCurrencyState(nextCode);
      writeStoredCurrency(nextCode);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(CURRENCY_SYNC_EVENT, { detail: nextCode }));
      }

      if (!getToken()) {
        setLastSavedAt(Date.now());
        return true;
      }

      setIsSaving(true);
      try {
        const updated = await apiFetch('/api/household/currency', {
          method: 'PATCH',
          body: JSON.stringify({ currency: nextCode }),
        });
        const confirmed = normalizeCurrency(updated?.defaultCurrency || nextCode);
        setCurrencyState(confirmed);
        writeStoredCurrency(confirmed);
        setLastSavedAt(Date.now());
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(CURRENCY_SYNC_EVENT, { detail: confirmed }));
        }
        return true;
      } catch (err: any) {
        // Revert optimistic update on backend failure
        setCurrencyState(prevCode);
        writeStoredCurrency(prevCode);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent(CURRENCY_SYNC_EVENT, { detail: prevCode }));
        }
        setError(err?.message || 'No se pudo guardar la moneda base del hogar.');
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [currency]
  );

  const formatAmount = useCallback(
    (
      amount: number | string | null | undefined,
      overrideCurrency?: string | null,
      options?: FormatMoneyOptions
    ) => formatMoney(amount, overrideCurrency || currency, options),
    [currency]
  );

  const symbol = getCurrencySymbol(currency);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        symbol,
        isSaving,
        error,
        lastSavedAt,
        setCurrency,
        syncCurrencyFromHousehold,
        formatAmount,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

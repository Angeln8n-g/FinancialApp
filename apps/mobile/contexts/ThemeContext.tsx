import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ALL_THEMES,
  FamilyMint,
  WarmCopper,
  WarmEspresso,
  WarmIvory,
  WarmOlive,
} from '@/constants/Colors';

export type ThemeId =
  | 'warm-espresso'
  | 'warm-copper'
  | 'warm-olive'
  | 'warm-ivory'
  | 'mint';

export type AppTheme = typeof WarmEspresso;

const THEME_STORAGE_KEY = 'hogariq_mobile_theme';

const THEME_MAP: Record<ThemeId, AppTheme> = {
  'warm-espresso': WarmEspresso,
  'warm-copper': WarmCopper,
  'warm-olive': WarmOlive,
  'warm-ivory': WarmIvory,
  mint: FamilyMint,
};

interface ThemeContextValue {
  themeId: ThemeId;
  theme: AppTheme;
  themes: AppTheme[];
  setTheme: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'warm-espresso',
  theme: WarmEspresso,
  themes: ALL_THEMES,
  setTheme: () => {},
});

export function HogarThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>('warm-espresso');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (!mounted || !saved) return;
        if (saved in THEME_MAP) {
          setThemeId(saved as ThemeId);
        }
      })
      .catch(() => {});

    if (typeof window !== 'undefined' && window.localStorage) {
      const savedWeb = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedWeb && savedWeb in THEME_MAP) {
        setThemeId(savedWeb as ThemeId);
      }
    }

    return () => {
      mounted = false;
    };
  }, []);

  const setTheme = (id: ThemeId) => {
    setThemeId(id);
    AsyncStorage.setItem(THEME_STORAGE_KEY, id).catch(() => {});
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, id);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme: THEME_MAP[themeId] || WarmEspresso,
        themes: ALL_THEMES,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

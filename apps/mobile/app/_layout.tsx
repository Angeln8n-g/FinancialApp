import { Buffer } from 'buffer';
if (typeof globalThis !== 'undefined') {
  if (typeof (globalThis as any).Buffer === 'undefined') {
    (globalThis as any).Buffer = Buffer;
  }
  if (typeof (globalThis as any).global === 'undefined') {
    (globalThis as any).global = globalThis;
  }
}

import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { getAuthToken, initStorage } from '@/constants/Api';
import { HogarThemeProvider, useTheme } from '@/contexts/ThemeContext';

export {
  ErrorBoundary,
} from 'expo-router';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) {
      console.warn('Font loading error:', error);
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loaded]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <HogarThemeProvider>
      <RootLayoutNav />
    </HogarThemeProvider>
  );
}

function RootLayoutNav() {
  const { theme } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function checkAuth() {
      await initStorage();
      if (!isMounted) return;

      const token = getAuthToken();
      const firstSegment = segments[0] as string;
      const isPublicRoute = firstSegment === 'login' || firstSegment === 'privacy';

      if (!token && !isPublicRoute) {
        // Si no hay token guardado, redirige a la pantalla de login
        router.replace('/login' as any);
      } else if (token && firstSegment === 'login') {
        // Si ya hay token y está en login, ir a dashboard
        router.replace('/(tabs)');
      }
      setIsReady(true);
    }

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [segments]);

  const navTheme = theme.isLight
    ? {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.background,
          card: theme.surface,
          text: theme.foreground,
          border: theme.border,
          primary: theme.primary,
        },
      }
    : {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: theme.background,
          card: theme.surface,
          text: theme.foreground,
          border: theme.border,
          primary: theme.primary,
        },
      };

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={theme.isLight ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="privacy" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}

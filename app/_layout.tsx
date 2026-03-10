import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { hydrateSessionFromUrl, getInitialUrl } from '@/src/lib/auth';
import { AuthProvider, useAuth } from '@/src/providers/AuthProvider';
import { colors, spacing } from '@/src/theme';

const SPLASH_LOGO = require('../assets/splash-icon.png');

void SplashScreen.preventAutoHideAsync();
SplashScreen.setOptions({
  duration: 250,
  fade: true,
});

export default function RootLayout() {
  const [isLinkingReady, setIsLinkingReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const subscription = Linking.addEventListener('url', ({ url }) => {
      hydrateSessionFromUrl(url).catch(() => {});
    });

    getInitialUrl()
      .then((url) => hydrateSessionFromUrl(url).catch(() => false))
      .finally(() => {
        if (isMounted) {
          setIsLinkingReady(true);
        }
      });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  return (
    <AuthProvider>
      <RootNavigator isLinkingReady={isLinkingReady} />
    </AuthProvider>
  );
}

function RootNavigator({ isLinkingReady }: { isLinkingReady: boolean }) {
  const { isReady } = useAuth();
  const [hasHiddenNativeSplash, setHasHiddenNativeSplash] = useState(false);
  const [showLaunchScreen, setShowLaunchScreen] = useState(true);
  const appReady = isReady && isLinkingReady;

  useEffect(() => {
    if (hasHiddenNativeSplash) {
      return;
    }

    const timer = setTimeout(() => {
      SplashScreen.hideAsync()
        .catch(() => {})
        .finally(() => {
          setHasHiddenNativeSplash(true);
        });
    }, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [hasHiddenNativeSplash]);

  useEffect(() => {
    if (!appReady || !hasHiddenNativeSplash) {
      return;
    }

    const timer = setTimeout(() => {
      setShowLaunchScreen(false);
    }, 450);

    return () => {
      clearTimeout(timer);
    };
  }, [appReady, hasHiddenNativeSplash]);

  if (showLaunchScreen) {
    return <LaunchScreen />;
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      />
    </>
  );
}

function LaunchScreen() {
  return (
    <View style={styles.launchScreen}>
      <StatusBar style="dark" />
      <View style={styles.launchCard}>
        <Image source={SPLASH_LOGO} style={styles.launchLogo} resizeMode="contain" />
        <Text style={styles.launchTitle}>Evim Sistemleri</Text>
        <Text style={styles.launchSubtitle}>Faizsiz finansman hesaplamaları hazırlanıyor</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  launchScreen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  launchCard: {
    alignItems: 'center',
    gap: spacing.md,
  },
  launchLogo: {
    width: 184,
    height: 172,
  },
  launchTitle: {
    color: colors.primaryDark,
    fontSize: 28,
    fontWeight: '800',
  },
  launchSubtitle: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
});

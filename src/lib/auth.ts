import type { Href } from 'expo-router';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

import { supabase } from '@/src/lib/supabase';
import type { CalculationType } from '@/src/types';

WebBrowser.maybeCompleteAuthSession();

export type AuthRedirectTarget = CalculationType | 'profile';

function getParamsFromUrl(url: string) {
  const [basePart, hashPart] = url.split('#');
  const searchPart = basePart.includes('?') ? basePart.split('?')[1] : '';
  const hashQuery = hashPart ?? '';

  const searchParams = new URLSearchParams(searchPart);
  const hashParams = new URLSearchParams(hashQuery);

  return {
    accessToken: hashParams.get('access_token') ?? searchParams.get('access_token'),
    refreshToken: hashParams.get('refresh_token') ?? searchParams.get('refresh_token'),
    type: hashParams.get('type') ?? searchParams.get('type'),
  };
}

export async function hydrateSessionFromUrl(url: string | null | undefined) {
  if (!url) {
    return false;
  }

  const { accessToken, refreshToken } = getParamsFromUrl(url);

  if (!accessToken || !refreshToken) {
    return false;
  }

  const { error } = await supabase.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (error) {
    throw error;
  }

  return true;
}

export function getPasswordResetRedirectUrl() {
  return makeRedirectUri({
    path: 'auth/update-password',
  });
}

export function normalizeAuthRedirectTarget(redirectType?: string | null): AuthRedirectTarget {
  return redirectType === 'ev' || redirectType === 'araba' ? redirectType : 'profile';
}

export function getAuthRedirectHref(target: AuthRedirectTarget): Href {
  if (target === 'profile') {
    return '/(tabs)/profile';
  }

  return {
    pathname: '/calculator/[type]',
    params: {
      type: target,
    },
  };
}

export async function signInWithGoogle() {
  const redirectTo = makeRedirectUri({
    path: 'auth/callback',
  });

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) {
    throw error;
  }

  if (!data?.url) {
    throw new Error('Google giris URL olusturulamadi.');
  }

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type !== 'success') {
    return false;
  }

  return hydrateSessionFromUrl(result.url);
}

export async function getInitialUrl() {
  return Linking.getInitialURL();
}

import AsyncStorage from '@react-native-async-storage/async-storage';

import type { AuthRedirectTarget } from '@/src/lib/auth';
import type { CalculationType, FormData } from '@/src/types';

const PENDING_CALCULATION_KEY = 'pending_calculation_data';
const POST_AUTH_REDIRECT_KEY = 'post_auth_redirect';
const ONE_HOUR_IN_MS = 60 * 60 * 1000;
const FIFTEEN_MINUTES_IN_MS = 15 * 60 * 1000;

type PendingCalculation = FormData & {
  calculationType: CalculationType;
  savedAt: number;
};

type PostAuthRedirect = {
  target: AuthRedirectTarget;
  savedAt: number;
};

export async function savePendingCalculation(calculationType: CalculationType, data: FormData) {
  const payload: PendingCalculation = {
    ...data,
    calculationType,
    savedAt: Date.now(),
  };

  await AsyncStorage.setItem(PENDING_CALCULATION_KEY, JSON.stringify(payload));
}

export async function loadPendingCalculation(calculationType: CalculationType) {
  const raw = await AsyncStorage.getItem(PENDING_CALCULATION_KEY);

  if (!raw) {
    return null;
  }

  await AsyncStorage.removeItem(PENDING_CALCULATION_KEY);

  let parsed: PendingCalculation;
  try {
    parsed = JSON.parse(raw) as PendingCalculation;
  } catch {
    return null;
  }

  if (parsed.calculationType !== calculationType) {
    return null;
  }

  if (Date.now() - parsed.savedAt > ONE_HOUR_IN_MS) {
    return null;
  }

  return parsed;
}

export async function savePostAuthRedirect(target: AuthRedirectTarget) {
  const payload: PostAuthRedirect = {
    target,
    savedAt: Date.now(),
  };

  await AsyncStorage.setItem(POST_AUTH_REDIRECT_KEY, JSON.stringify(payload));
}

export async function consumePostAuthRedirect() {
  const raw = await AsyncStorage.getItem(POST_AUTH_REDIRECT_KEY);

  if (!raw) {
    return null;
  }

  await AsyncStorage.removeItem(POST_AUTH_REDIRECT_KEY);

  let parsed: PostAuthRedirect;
  try {
    parsed = JSON.parse(raw) as PostAuthRedirect;
  } catch {
    return null;
  }

  if (Date.now() - parsed.savedAt > FIFTEEN_MINUTES_IN_MS) {
    return null;
  }

  return parsed.target;
}

export async function clearPostAuthRedirect() {
  await AsyncStorage.removeItem(POST_AUTH_REDIRECT_KEY);
}

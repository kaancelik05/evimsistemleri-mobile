import { useEffect } from 'react';
import { useRouter } from 'expo-router';

import { AppScreen } from '@/src/components/ui/AppScreen';
import { LoadingBlock } from '@/src/components/ui/LoadingBlock';
import { getAuthRedirectHref } from '@/src/lib/auth';
import { clearPostAuthRedirect, consumePostAuthRedirect } from '@/src/lib/storage';
import { useAuth } from '@/src/providers/AuthProvider';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { user, isReady } = useAuth();

  useEffect(() => {
    if (!isReady) {
      return;
    }

    let isMounted = true;

    if (!user) {
      clearPostAuthRedirect().catch(() => {});
      router.replace('/auth/login');
      return;
    }

    consumePostAuthRedirect()
      .then((target) => {
        if (!isMounted) {
          return;
        }

        router.replace(getAuthRedirectHref(target ?? 'profile'));
      })
      .catch(() => {
        if (isMounted) {
          router.replace('/(tabs)/profile');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [isReady, router, user]);

  return (
    <AppScreen title="Oturum Açılıyor">
      <LoadingBlock label="Hesabınız bağlanıyor..." />
    </AppScreen>
  );
}

import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppInput } from '@/src/components/ui/AppInput';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { BrandHomeLink } from '@/src/components/ui/BrandHomeLink';
import { Divider } from '@/src/components/ui/Divider';
import { getAuthRedirectHref, normalizeAuthRedirectTarget, signInWithGoogle } from '@/src/lib/auth';
import { clearPostAuthRedirect, savePostAuthRedirect } from '@/src/lib/storage';
import { supabase } from '@/src/lib/supabase';
import { loginSchema } from '@/src/lib/validation';
import { useAuth } from '@/src/providers/AuthProvider';
import { colors, radii, spacing } from '@/src/theme';

type LoginValues = {
  email: string;
  password: string;
};

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ redirectType?: string }>();
  const { user, isReady } = useAuth();
  const redirectTarget = normalizeAuthRedirectTarget(params.redirectType);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!isReady || !user) {
      return;
    }

    router.replace(getAuthRedirectHref(redirectTarget));
  }, [isReady, redirectTarget, router, user]);

  const handleLogin = async (values: LoginValues) => {
    const { error } = await supabase.auth.signInWithPassword(values);

    if (error) {
      Alert.alert('Giriş Hatası', error.message);
      return;
    }

    router.replace(getAuthRedirectHref(redirectTarget));
  };

  const handleGoogleLogin = async () => {
    try {
      await savePostAuthRedirect(redirectTarget);
      const success = await signInWithGoogle();
      if (success) {
        await clearPostAuthRedirect();
        router.replace(getAuthRedirectHref(redirectTarget));
      }
    } catch (error) {
      await clearPostAuthRedirect();
      Alert.alert('Google Giriş Hatası', 'Google ile giriş yapılamadı. Lütfen tekrar deneyin.');
    }
  };

  return (
    <AppScreen title="Hoş Geldiniz" subtitle="Hesabınıza giriş yaparak hesaplamalarınıza devam edin">
      <BrandHomeLink />
      <AppCard style={styles.card}>
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="E-posta Adresi"
              placeholder="ornek@email.com"
              value={value}
              onChangeText={onChange}
              autoCapitalize="none"
              keyboardType="email-address"
              error={errors.email?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="Şifre"
              placeholder="Şifrenizi girin"
              value={value}
              onChangeText={onChange}
              secureTextEntry
              error={errors.password?.message}
            />
          )}
        />
        <AppButton loading={isSubmitting} onPress={handleSubmit(handleLogin)}>
          {isSubmitting ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </AppButton>

        <Divider label="veya" />

        <AppButton variant="outline" onPress={handleGoogleLogin}>
          Google ile Giriş Yap
        </AppButton>
        <Link href="/auth/forgot-password" asChild>
          <Pressable style={styles.forgotLink}>
            <Text style={styles.link}>Şifremi unuttum</Text>
          </Pressable>
        </Link>
      </AppCard>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Hesabınız yok mu?</Text>
        <Link
          href={{
            pathname: '/auth/register',
            params: redirectTarget === 'profile' ? {} : { redirectType: redirectTarget },
          }}
          asChild
        >
          <Pressable style={({ pressed }) => [styles.footerLink, pressed && { opacity: 0.8 }]}>
            <Text style={styles.footerLinkText}>Kayıt olun</Text>
          </Pressable>
        </Link>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
  },
  link: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  forgotLink: {
    alignSelf: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  footerLink: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    backgroundColor: colors.primarySoft,
  },
  footerLinkText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },
});

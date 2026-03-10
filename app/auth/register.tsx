import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppInput } from '@/src/components/ui/AppInput';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { getAuthRedirectHref, normalizeAuthRedirectTarget } from '@/src/lib/auth';
import { BrandHomeLink } from '@/src/components/ui/BrandHomeLink';
import { useAuth } from '@/src/providers/AuthProvider';
import { supabase } from '@/src/lib/supabase';
import { registerSchema } from '@/src/lib/validation';
import { colors, radii, spacing } from '@/src/theme';

type RegisterValues = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  kvkkAccepted: boolean;
};

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ redirectType?: string }>();
  const { user, isReady } = useAuth();
  const redirectTarget = normalizeAuthRedirectTarget(params.redirectType);
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      kvkkAccepted: false,
    },
  });

  const kvkkAccepted = watch('kvkkAccepted');

  useEffect(() => {
    if (!isReady || !user) {
      return;
    }

    router.replace(getAuthRedirectHref(redirectTarget));
  }, [isReady, redirectTarget, router, user]);

  const handleRegister = async (values: RegisterValues) => {
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.fullName,
          phone: values.phone,
          kvkk_accepted: values.kvkkAccepted,
          kvkk_accepted_at: new Date().toISOString(),
        },
      },
    });

    if (error) {
      Alert.alert('Kayıt Hatası', error.message);
      return;
    }

    Alert.alert('Başarılı!', 'Hesabınız oluşturuldu. E-posta adresinizi kontrol ederek hesabınızı onaylayın.');
    router.replace({
      pathname: '/auth/login',
      params: redirectTarget === 'profile' ? {} : { redirectType: redirectTarget },
    });
  };

  return (
    <AppScreen title="Hesap Oluştur" subtitle="Finansman hesaplamalarınızı bulutta kaydetmek için hesap oluşturun">
      <BrandHomeLink />
      <AppCard style={styles.card}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="Ad Soyad *"
              placeholder="Adınız ve soyadınız"
              value={value}
              onChangeText={onChange}
              error={errors.fullName?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="E-posta Adresi *"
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
          name="phone"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="Telefon Numarası *"
              placeholder="0555 123 45 67"
              value={value}
              onChangeText={onChange}
              keyboardType="phone-pad"
              error={errors.phone?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="Şifre *"
              placeholder="En az 6 karakter"
              value={value}
              onChangeText={onChange}
              secureTextEntry
              error={errors.password?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="Şifre Onayı *"
              placeholder="Şifrenizi tekrar girin"
              value={value}
              onChangeText={onChange}
              secureTextEntry
              error={errors.confirmPassword?.message}
            />
          )}
        />

        <Pressable
          style={styles.kvkkRow}
          onPress={() => setValue('kvkkAccepted', !kvkkAccepted)}
        >
          <View style={styles.kvkkTextBlock}>
            <Text style={styles.kvkkTitle}>KVKK aydınlatma metnini</Text>
            <Text style={styles.kvkkDescription}>okudum ve kabul ediyorum. *</Text>
          </View>
          <Switch
            value={Boolean(kvkkAccepted)}
            onValueChange={(value) => setValue('kvkkAccepted', value)}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.white}
          />
        </Pressable>
        {errors.kvkkAccepted?.message ? <Text style={styles.error}>{errors.kvkkAccepted.message}</Text> : null}

        <AppButton loading={isSubmitting} onPress={handleSubmit(handleRegister)}>
          Kayıt Ol
        </AppButton>
      </AppCard>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Zaten hesabınız var mı?</Text>
        <Link
          href={{
            pathname: '/auth/login',
            params: redirectTarget === 'profile' ? {} : { redirectType: redirectTarget },
          }}
          asChild
        >
          <Pressable style={({ pressed }) => [styles.footerLink, pressed && { opacity: 0.8 }]}>
            <Text style={styles.footerLinkText}>Giriş yapın</Text>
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
  kvkkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radii.md,
    padding: spacing.lg,
  },
  kvkkTextBlock: {
    flex: 1,
    gap: 2,
  },
  kvkkTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  kvkkDescription: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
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

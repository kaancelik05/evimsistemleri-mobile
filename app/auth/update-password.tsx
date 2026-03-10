import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { Alert, StyleSheet } from 'react-native';
import { z } from 'zod';

import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppInput } from '@/src/components/ui/AppInput';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { supabase } from '@/src/lib/supabase';
import { spacing } from '@/src/theme';

const passwordSchema = z
  .object({
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır.'),
    confirmPassword: z.string().min(6, 'Şifre onayı zorunludur.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Şifreler eşleşmiyor.',
  });

type PasswordValues = z.infer<typeof passwordSchema>;

export default function UpdatePasswordScreen() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        Alert.alert(
          'Yetkisiz Erişim',
          'Geçersiz veya süresi dolmuş bağlantı. Lütfen tekrar şifre sıfırlama isteği gönderin.',
        );
      }
    });
  }, []);

  const handleUpdate = async ({ password }: PasswordValues) => {
    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      Alert.alert('Hata', error.message);
      return;
    }

    await supabase.auth.signOut();
    Alert.alert('Başarılı!', 'Şifreniz başarıyla güncellendi. Giriş sayfasına yönlendiriliyorsunuz.');
    router.replace('/auth/login');
  };

  return (
    <AppScreen title="Yeni Şifre Belirleme" subtitle="Lütfen hesabınız için yeni bir şifre girin.">
      <AppCard style={styles.card}>
        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange } }) => (
            <AppInput
              label="Yeni Şifre"
              placeholder="Şifrenizi girin"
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
              label="Yeni Şifre (Tekrar)"
              placeholder="Şifrenizi tekrar girin"
              value={value}
              onChangeText={onChange}
              secureTextEntry
              error={errors.confirmPassword?.message}
            />
          )}
        />
        <AppButton loading={isSubmitting} onPress={handleSubmit(handleUpdate)}>
          Şifreyi Güncelle
        </AppButton>
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
});

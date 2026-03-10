import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet } from 'react-native';

import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppInput } from '@/src/components/ui/AppInput';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { getPasswordResetRedirectUrl } from '@/src/lib/auth';
import { supabase } from '@/src/lib/supabase';
import { forgotPasswordSchema } from '@/src/lib/validation';
import { spacing } from '@/src/theme';

type ForgotPasswordValues = {
  email: string;
};

export default function ForgotPasswordScreen() {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const handleReset = async ({ email }: ForgotPasswordValues) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getPasswordResetRedirectUrl(),
    });

    if (error) {
      Alert.alert('Sıfırlama Hatası', error.message);
      return;
    }

    Alert.alert('Başarılı!', 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
  };

  return (
    <AppScreen
      title="Şifremi Unuttum"
      subtitle="Lütfen kayıtlı e-posta adresinizi girin. Size şifrenizi sıfırlamanız için bir bağlantı göndereceğiz."
    >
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
        <AppButton loading={isSubmitting} onPress={handleSubmit(handleReset)}>
          Gönder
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

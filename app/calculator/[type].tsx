import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { CalculationResult } from '@/src/components/calculation/CalculationResult';
import { CalculatorForm } from '@/src/components/calculation/CalculatorForm';
import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { calculatePaymentPlan } from '@/src/lib/payment-plan';
import { savePendingCalculation, loadPendingCalculation } from '@/src/lib/storage';
import { isUserLoggedIn, saveAnonymousCalculation, saveUserCalculation } from '@/src/lib/supabase';
import { colors, spacing } from '@/src/theme';
import type { CalculationResult as ResultType, CalculationType, FormData } from '@/src/types';

export default function CalculatorDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    type?: string;
    financingType?: string;
    financingAmount?: string;
    downPayment?: string;
    monthlyPayment?: string;
    organizationFeeRate?: string;
    annualIncreaseRate?: string;
  }>();

  const calculationType = (params.type === 'araba' ? 'araba' : 'ev') as CalculationType;
  const [result, setResult] = useState<ResultType | null>(null);
  const [formData, setFormData] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState<Partial<FormData> | null>(null);

  useEffect(() => {
    setInitialValues({
      financingType: params.financingType === 'cekilisli' ? 'cekilisli' : 'cekilissiz',
      financingAmount: Number(params.financingAmount) || undefined,
      downPayment: Number(params.downPayment) || undefined,
      monthlyPayment: Number(params.monthlyPayment) || undefined,
      organizationFeeRate: Number(params.organizationFeeRate) || undefined,
      annualIncreaseRate: Number(params.annualIncreaseRate) || undefined,
    });
  }, [
    params.annualIncreaseRate,
    params.downPayment,
    params.financingAmount,
    params.financingType,
    params.monthlyPayment,
    params.organizationFeeRate,
  ]);

  useEffect(() => {
    let mounted = true;

    loadPendingCalculation(calculationType)
      .then((saved) => {
        if (!mounted || !saved) {
          return;
        }

        const restoredValues: Partial<FormData> = {
          financingType: saved.financingType,
          financingAmount: saved.financingAmount,
          downPayment: saved.downPayment,
          monthlyPayment: saved.monthlyPayment,
          organizationFeeRate: saved.organizationFeeRate,
          annualIncreaseRate: saved.annualIncreaseRate,
        };
        setInitialValues(restoredValues);
        executeCalculation(saved, false);
      })
      .catch(() => {
        if (mounted) {
          setInitialValues(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, [calculationType]);

  const persistCalculation = async (data: FormData, calculationResult: ResultType, userLoggedIn: boolean) => {
    await saveAnonymousCalculation(data, calculationType);

    if (userLoggedIn) {
      await saveUserCalculation(data, calculationResult, calculationType);
    }
  };

  const executeCalculation = async (data: FormData, checkAuthFirst = true) => {
    setLoading(true);
    setFormData(data);

    try {
      const calculationResult = calculatePaymentPlan({
        ...data,
        calculationType,
      });

      if (calculationResult.exceeds160) {
        Alert.alert(
          'Hesaplama Yapılamıyor',
          'Girilen verilere göre uygun bir hesaplama yapılamıyor. Lütfen Aylık Taksit Tutarını veya peşinat tutarını arttırın veya Finansman miktarını düşürünüz.',
        );
        setResult(null);
        return;
      }

      if (checkAuthFirst) {
        const userLoggedIn = await isUserLoggedIn();

        if (!userLoggedIn) {
          Alert.alert(
            'Ödeme Planınız Oluşturuluyor',
            "evimsistemleri.com'a tamamen ücretsiz bir şekilde üye olmanız durumunda hesaplamalarınızı profil sayfanızdan takip edebilir ve dilediğiniz zaman tekrar erişebilirsiniz.",
            [
              {
                text: 'Giriş Yap',
                onPress: async () => {
                  await savePendingCalculation(calculationType, data);
                  router.push({
                    pathname: '/auth/login',
                    params: {
                      redirectType: calculationType,
                    },
                  });
                },
              },
              {
                text: 'Kayıt Ol',
                onPress: async () => {
                  await savePendingCalculation(calculationType, data);
                  router.push({
                    pathname: '/auth/register',
                    params: {
                      redirectType: calculationType,
                    },
                  });
                },
              },
              {
                text: 'Belki, Daha Sonra',
                style: 'cancel',
                onPress: () => {
                  setResult(calculationResult);
                  persistCalculation(data, calculationResult, false).catch(() => {});
                },
              },
            ],
          );
          return;
        }

        await persistCalculation(data, calculationResult, true);
      }

      setResult(calculationResult);
    } catch (error) {
      Alert.alert('Hata', 'Hesaplama kaydedilirken bir sorun oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppScreen
      title={calculationType === 'ev' ? 'Ev Finansmanı' : 'Araba Finansmanı'}
      subtitle={
        calculationType === 'ev'
          ? 'Hayalinizdeki eve kavuşmanın en kolay yolu. Faizsiz finansman sistemi ile ödeme planınızı hemen hesaplayın.'
          : 'Hayalinizdeki arabaya kavuşmanın en kolay yolu. Faizsiz finansman sistemi ile ödeme planınızı hemen hesaplayın.'
      }
      headerRight={<AppButton variant="ghost" onPress={() => router.back()}>Geri</AppButton>}
    >
      <CalculatorForm
        calculationType={calculationType}
        initialValues={initialValues}
        loading={loading}
        onCalculate={(values) => executeCalculation(values)}
      />

      {result && formData ? (
        <CalculationResult
          result={result}
          formData={formData}
          calculationType={calculationType}
          financingType={formData.financingType}
        />
      ) : (
        <AppCard>
          <Text style={styles.placeholderTitle}>Sonuçlar Bekleniyor</Text>
          <Text style={styles.placeholderText}>
            Yukarıdaki formu doldurarak detaylı ödeme planınızı hesaplayın.
          </Text>
        </AppCard>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  placeholderTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  placeholderText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
});

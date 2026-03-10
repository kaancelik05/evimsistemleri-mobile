import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';

import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppInput } from '@/src/components/ui/AppInput';
import { calculationSchema, validateCalculationParams } from '@/src/lib/validation';
import { formatNumber, toNumericInput } from '@/src/lib/format';
import { colors, radii, spacing } from '@/src/theme';
import type { CalculationType, FormData } from '@/src/types';

type CalculatorFormProps = {
  calculationType: CalculationType;
  initialValues?: Partial<FormData> | null;
  loading?: boolean;
  onCalculate: (data: FormData) => void | Promise<void>;
};

const DEFAULT_VALUES: FormData = {
  financingType: 'cekilissiz',
  financingAmount: 500000,
  downPayment: 0,
  organizationFeeRate: 7,
  monthlyPayment: 5000,
  annualIncreaseRate: 0,
};

const FEE_OPTIONS = [5, 6, 7, 7.5, 8, 9, 10];
const ANNUAL_INCREASE_OPTIONS = [0, 5, 10, 15, 20, 25, 30, 35, 40];

export function CalculatorForm({ calculationType, initialValues, loading, onCalculate }: CalculatorFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(calculationSchema),
    defaultValues: {
      ...DEFAULT_VALUES,
      ...initialValues,
    },
  });

  const watchedValues = watch();
  const maxDownPayment = watchedValues.financingAmount * 0.5;

  useEffect(() => {
    if (!initialValues) {
      return;
    }

    reset({
      ...DEFAULT_VALUES,
      ...initialValues,
    });
  }, [initialValues, reset]);

  const onSubmit = (data: FormData) => {
    const validationErrors = validateCalculationParams(data);
    if (validationErrors.length > 0) {
      return;
    }
    onCalculate(data);
  };

  return (
    <AppCard>
      <View style={styles.header}>
        <Text style={styles.title}>{calculationType === 'ev' ? 'Ev Finansman Hesaplayıcı' : 'Araba Finansman Hesaplayıcı'}</Text>
      </View>

      <View style={styles.group}>
        <Text style={styles.label}>Finansman Tipi</Text>
        <View style={styles.segmentRow}>
          {[
            { key: 'cekilissiz', label: 'Çekilişsiz', sublabel: 'Finansman tarihini kendiniz belirleyin' },
            { key: 'cekilisli', label: 'Çekilişli', sublabel: 'Rastgele çekiliş ile finansman tarihi belirlenir' },
          ].map((item) => {
            const active = watchedValues.financingType === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => {
                  setValue('financingType', item.key as FormData['financingType']);
                  if (item.key === 'cekilisli') {
                    setValue('downPayment', 0);
                  }
                }}
                style={({ pressed }) => [
                  styles.segment,
                  active ? styles.segmentActive : null,
                  pressed && !active ? { opacity: 0.8 } : null,
                ]}
              >
                <View style={styles.segmentHeader}>
                  <Text style={[styles.segmentTitle, active ? styles.segmentTitleActive : null]}>{item.label}</Text>
                  {active ? <Check color={colors.white} size={16} /> : null}
                </View>
                <Text style={[styles.segmentSublabel, active ? styles.segmentSublabelActive : null]}>{item.sublabel}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Controller
        control={control}
        name="financingAmount"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Finansman Miktarı"
            placeholder="500.000"
            value={String(value)}
            onChangeText={(text) => onChange(toNumericInput(text))}
            keyboardType="numeric"
            error={errors.financingAmount?.message}
          />
        )}
      />

      {watchedValues.financingType === 'cekilissiz' ? (
        <Controller
          control={control}
          name="downPayment"
          render={({ field: { onChange, value } }) => (
            <AppInput
              label="Peşinat Tutarı (İsteğe Bağlı)"
              placeholder="0"
              value={String(value)}
              onChangeText={(text) => onChange(Math.min(toNumericInput(text), maxDownPayment))}
              keyboardType="numeric"
              helperText={`Maksimum: ${formatNumber(maxDownPayment)} TL (Finansman tutarının %50'si)`}
              error={errors.downPayment?.message}
            />
          )}
        />
      ) : null}

      <View style={styles.group}>
        <Text style={styles.label}>Organizasyon Ücreti: %{watchedValues.organizationFeeRate}</Text>
        <View style={styles.chipGrid}>
          {FEE_OPTIONS.map((fee) => {
            const active = watchedValues.organizationFeeRate === fee;
            return (
              <Pressable
                key={fee}
                onPress={() => setValue('organizationFeeRate', fee)}
                style={({ pressed }) => [
                  styles.chip,
                  active ? styles.chipActive : null,
                  pressed && !active ? { opacity: 0.7 } : null,
                ]}
              >
                <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>%{fee}</Text>
              </Pressable>
            );
          })}
        </View>
        {errors.organizationFeeRate?.message ? <Text style={styles.error}>{errors.organizationFeeRate.message}</Text> : null}
      </View>

      <Controller
        control={control}
        name="monthlyPayment"
        render={({ field: { onChange, value } }) => (
          <AppInput
            label="Aylık Taksit Tutarı"
            placeholder="5.000"
            value={String(value)}
            onChangeText={(text) => onChange(toNumericInput(text))}
            keyboardType="numeric"
            error={errors.monthlyPayment?.message}
          />
        )}
      />

      <View style={styles.group}>
        <Text style={styles.label}>Aylık Taksitim Yılda Yüzde Kaç Artsın? (İsteğe Bağlı)</Text>
        <View style={styles.chipGrid}>
          {ANNUAL_INCREASE_OPTIONS.map((option) => {
            const active = (watchedValues.annualIncreaseRate || 0) === option;
            return (
              <Pressable
                key={option}
                onPress={() => setValue('annualIncreaseRate', option)}
                style={({ pressed }) => [
                  styles.chip,
                  active ? styles.chipActive : null,
                  pressed && !active ? { opacity: 0.7 } : null,
                ]}
              >
                <Text style={[styles.chipText, active ? styles.chipTextActive : null]}>
                  {option === 0 ? 'Artış Yok' : `%${option}`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <AppButton loading={loading} onPress={handleSubmit(onSubmit)}>
        Ödeme Planını Hesapla
      </AppButton>

      <Text style={styles.note}>
        <Text style={styles.noteStrong}>Not:</Text> Finansman hesaplama algoritmamız evim şirketlerinin temel
        hesaplama sistemlerine göre uyarlanmıştır. Şirketlerden kampanyalar dahilinde daha avantajlı veya dezavantajlı
        teklifler almanız olasıdır.
      </Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '800',
  },
  group: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  segmentRow: {
    gap: spacing.sm,
  },
  segment: {
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    paddingVertical: 16,
    paddingHorizontal: 14,
    minHeight: 56,
    justifyContent: 'center',
    gap: 4,
  },
  segmentActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  segmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  segmentTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  segmentTitleActive: {
    color: colors.white,
  },
  segmentSublabel: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  segmentSublabelActive: {
    color: 'rgba(255,255,255,0.75)',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minWidth: 64,
    minHeight: 44,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  chipTextActive: {
    color: colors.primary,
  },
  note: {
    color: colors.danger,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.md,
  },
  noteStrong: {
    fontWeight: '800',
  },
  error: {
    color: colors.danger,
    fontSize: 12,
  },
});

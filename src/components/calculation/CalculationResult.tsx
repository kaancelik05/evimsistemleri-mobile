import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppButton } from '@/src/components/ui/AppButton';
import { formatCurrency, formatDate } from '@/src/lib/format';
import { colors, radii, spacing } from '@/src/theme';
import type { CalculationResult as ResultType, CalculationType, FormData, FinancingType } from '@/src/types';

type CalculationResultProps = {
  result: ResultType;
  formData: FormData;
  calculationType: CalculationType;
  financingType: FinancingType;
};

function calculateBankLoanTotal(principal: number, monthlyRate: number, months: number) {
  if (months === 0) {
    return principal;
  }

  const monthlyPayment =
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
    (Math.pow(1 + monthlyRate, months) - 1);
  return monthlyPayment * months;
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'waiting':
      return { label: 'Erişim Yok', color: colors.danger };
    case 'accessible':
      return { label: 'Erişilebilir', color: colors.success };
    case 'lucky':
      return { label: 'Şanslı Çekiliş', color: colors.success };
    case 'unlucky':
      return { label: 'Şanssız Çekiliş', color: colors.warning };
    case 'financing_obtained':
      return { label: 'Finansman Alındı', color: colors.primary };
    default:
      return { label: 'Bilinmiyor', color: colors.textMuted };
  }
}

export function CalculationResult({ result, formData, financingType }: CalculationResultProps) {
  const [visibleRows, setVisibleRows] = useState(12);
  const bankLoanTotal = calculateBankLoanTotal(formData.financingAmount, 0.03, result.installmentCount);

  const accessLabel = result.accessibleMonth
    ? financingType === 'cekilisli' && result.accessibleMonth > 5
      ? `5 - ${result.accessibleMonth}. ay`
      : `${result.accessibleMonth}. ay`
    : 'Belirsiz';

  return (
    <View style={styles.wrapper}>
      <AppCard style={styles.heroCard}>
        <Text style={styles.heroEyebrow}>Evim Sistemi</Text>
        <Text style={styles.heroTitle}>Faizsiz Finansman Çözümü</Text>
        <View style={styles.metricGrid}>
          <View style={[styles.metricCard, styles.metricCardHighlighted]}>
            <Text style={styles.metricLabel}>Toplam Ödeme</Text>
            <Text style={[styles.metricValue, styles.metricValueHighlighted]}>
              {formatCurrency(result.totalPayment + result.organizationFee)}
            </Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Taksit Sayısı</Text>
            <Text style={styles.metricValue}>{result.installmentCount} Ay</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Org. Ücreti</Text>
            <Text style={styles.metricValue}>{formatCurrency(result.organizationFee)}</Text>
          </View>
          <View style={[styles.metricCard, styles.metricCardHighlighted]}>
            <Text style={styles.metricLabel}>Erişim Ayı</Text>
            <Text style={[styles.metricValue, styles.metricValueHighlighted]}>{accessLabel}</Text>
          </View>
        </View>
      </AppCard>

      <AppCard>
        <Text style={styles.compareHeading}>Geleneksel Alternatifler</Text>
        <CompareRow
          title="Banka Kredisi"
          firstLabel="Toplam"
          total={formatCurrency(bankLoanTotal)}
          secondLabel="Aylık"
          secondary={formatCurrency(bankLoanTotal / Math.max(result.installmentCount, 1))}
        />
        <CompareRow
          title="Bireysel Birikim"
          firstLabel="Toplam"
          total={formatCurrency(formData.financingAmount)}
          secondLabel="Erişim"
          secondary={`${result.installmentCount}. Ay`}
        />
      </AppCard>

      <AppCard>
        <Text style={styles.sectionTitle}>Ödeme Planı</Text>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeading, styles.monthColumn]}>Ay</Text>
          <Text style={[styles.tableHeading, styles.dateColumn]}>Tarih</Text>
          <Text style={[styles.tableHeading, styles.amountColumn]}>Ödeme Tutarı</Text>
        </View>
        {result.schedule.slice(0, visibleRows).map((item) => {
          const status = getStatusLabel(item.status);
          return (
            <View key={item.monthNumber} style={styles.row}>
              <Text style={[styles.cell, styles.monthColumn]}>{item.monthNumber}</Text>
              <View style={styles.dateColumn}>
                <Text style={styles.cell}>{formatDate(item.paymentDate)}</Text>
                <Text style={[styles.helperText, { color: status.color }]}>{status.label}</Text>
              </View>
              <View style={styles.amountColumn}>
                <Text style={styles.cellAmount}>{formatCurrency(item.paymentAmount)}</Text>
                <Text style={styles.helperText}>Kümülatif: {formatCurrency(item.cumulativePayment)}</Text>
                <Text style={styles.helperText}>Kalan: {formatCurrency(item.remainingBalance)}</Text>
              </View>
            </View>
          );
        })}
        {visibleRows < result.schedule.length ? (
          <AppButton
            variant="secondary"
            onPress={() => setVisibleRows((current) => current + 12)}
            style={styles.moreButton}
          >
            Daha Fazla Göster ({result.schedule.length - visibleRows} satır)
          </AppButton>
        ) : null}
      </AppCard>
    </View>
  );
}

function CompareRow({
  title,
  total,
  secondary,
  firstLabel,
  secondLabel,
}: {
  title: string;
  total: string;
  secondary: string;
  firstLabel: string;
  secondLabel: string;
}) {
  return (
    <View style={styles.compareRow}>
      <View style={styles.compareTitleBlock}>
        <Text style={styles.compareTitle}>{title}</Text>
      </View>
      <View style={styles.compareMetric}>
        <Text style={styles.compareLabel}>{firstLabel}</Text>
        <Text style={styles.compareValue}>{total}</Text>
      </View>
      <View style={styles.compareMetric}>
        <Text style={styles.compareLabel}>{secondLabel}</Text>
        <Text style={styles.compareValue}>{secondary}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.lg,
  },
  heroCard: {
    backgroundColor: '#F7FBFF',
    borderColor: '#CDE4F6',
  },
  heroEyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    width: '47%',
    flexGrow: 1,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  metricCardHighlighted: {
    borderColor: '#B5D6F0',
    backgroundColor: colors.primarySoft,
  },
  metricLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  metricValue: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  metricValueHighlighted: {
    color: colors.primary,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  compareHeading: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceAlt,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  compareTitleBlock: {
    flex: 1.2,
  },
  compareTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  compareMetric: {
    flex: 1,
    gap: 2,
  },
  compareLabel: {
    color: colors.textMuted,
    fontSize: 11,
    textTransform: 'uppercase',
  },
  compareValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  tableHeader: {
    flexDirection: 'row',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tableHeading: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F7',
  },
  monthColumn: {
    width: 36,
  },
  dateColumn: {
    flex: 1,
    gap: 4,
  },
  amountColumn: {
    width: 130,
    alignItems: 'flex-end',
    gap: 4,
  },
  cell: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  cellAmount: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'right',
  },
  helperText: {
    color: colors.textMuted,
    fontSize: 11,
    textAlign: 'right',
  },
  moreButton: {
    marginTop: spacing.lg,
  },
});

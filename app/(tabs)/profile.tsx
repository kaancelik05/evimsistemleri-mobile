import { useEffect, useState } from 'react';
import { Link, useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { CalendarDays, Car, ChevronRight, HousePlus, LogOut, Mail, User } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { LoadingBlock } from '@/src/components/ui/LoadingBlock';
import { useAuth } from '@/src/providers/AuthProvider';
import { getUserCalculationHistory, signOut } from '@/src/lib/supabase';
import { formatCurrency, formatDate } from '@/src/lib/format';
import { colors, radii, spacing } from '@/src/theme';
import type { UserCalculation } from '@/src/types';

function getInitials(name?: string | null): string {
  if (!name) return '';
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function ProfileScreen() {
  const { user, isReady } = useAuth();
  const router = useRouter();
  const [calculations, setCalculations] = useState<UserCalculation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isReady || user) {
      return;
    }

    router.replace('/auth/login');
  }, [isReady, router, user]);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    let mounted = true;
    getUserCalculationHistory()
      .then((rows) => {
        if (mounted) {
          setErrorMessage(null);
          setCalculations(rows);
        }
      })
      .catch(() => {
        if (mounted) {
          setErrorMessage('Hesaplama geçmişi yüklenemedi. Lütfen tekrar deneyin.');
          setCalculations([]);
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [user]);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      setErrorMessage(null);
      router.replace('/auth/login');
    } catch (error) {
      Alert.alert('Çıkış Hatası', 'Oturum kapatılırken bir sorun oluştu.');
    } finally {
      setIsSigningOut(false);
    }
  };

  if (!isReady || isLoading) {
    return <AppScreen title="Profil"><LoadingBlock /></AppScreen>;
  }

  if (!user) {
    return <AppScreen title="Profil"><LoadingBlock /></AppScreen>;
  }

  const initials = getInitials(user.user_metadata?.full_name);
  const displayName = user.user_metadata?.full_name || 'Evim Sistemleri Üyesi';

  return (
    <AppScreen
      title="Profil"
      subtitle="Kullanıcı bilgileriniz ve hesaplama geçmişiniz."
      headerRight={
        <AppButton variant="ghost" loading={isSigningOut} onPress={handleSignOut}>
          Çıkış
        </AppButton>
      }
    >
      <AppCard style={styles.userCard}>
        <View style={styles.userHeader}>
          <View style={styles.avatar}>
            {initials ? (
              <Text style={styles.avatarText}>{initials}</Text>
            ) : (
              <User color={colors.white} size={22} />
            )}
          </View>
          <View style={styles.userMeta}>
            <Text style={styles.userName}>{displayName}</Text>
            <View style={styles.userRow}>
              <Mail color={colors.textMuted} size={14} />
              <Text style={styles.userInfo}>{user.email}</Text>
            </View>
          </View>
        </View>
      </AppCard>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Geçmiş Hesaplamalar</Text>
        <Text style={styles.listSubtitle}>Daha önce yaptığınız finansman hesaplamalarının listesi</Text>
      </View>

      {calculations.length === 0 ? (
        <AppCard>
          <Text style={styles.emptyTitle}>{errorMessage ? 'Geçmiş Yüklenemedi' : 'Henüz hesaplama yapılmamış'}</Text>
          <Text style={styles.emptyText}>
            {errorMessage ?? 'İlk finansman hesaplamanızı yapmak için hesaplayıcı sekmesini kullanın.'}
          </Text>
        </AppCard>
      ) : null}

      {calculations.map((calculation) => {
        const href = {
          pathname: '/calculator/[type]' as const,
          params: {
            type: calculation.calculation_type,
            financingType: calculation.financing_type,
            financingAmount: String(calculation.financing_amount),
            downPayment: String(calculation.down_payment),
            monthlyPayment: String(calculation.monthly_payment),
            organizationFeeRate: String(calculation.organization_fee_rate),
            annualIncreaseRate: String(calculation.annual_increase_rate ?? 0),
          },
        };

        return (
          <Link key={calculation.id} href={href} asChild>
            <Pressable style={({ pressed }) => pressed ? { opacity: 0.85, transform: [{ scale: 0.98 }] } : {}}>
              <AppCard style={styles.calculationCard}>
                <View style={styles.calculationTop}>
                  <View style={styles.typeChip}>
                    {calculation.calculation_type === 'ev' ? (
                      <HousePlus color={colors.primary} size={16} />
                    ) : (
                      <Car color={colors.primary} size={16} />
                    )}
                    <Text style={styles.typeChipText}>
                      {calculation.calculation_type === 'ev' ? 'Ev Finansmanı' : 'Araba Finansmanı'}
                    </Text>
                  </View>
                  <ChevronRight color={colors.textMuted} size={18} />
                </View>
                <Text style={styles.amount}>{formatCurrency(calculation.financing_amount)}</Text>
                <Text style={styles.secondaryText}>
                  {calculation.financing_type === 'cekilisli' ? 'Çekilişli' : 'Çekilişsiz'} •{' '}
                  {calculation.installment_count} ay
                </Text>
                <View style={styles.inlineMeta}>
                  <CalendarDays color={colors.textMuted} size={14} />
                  <Text style={styles.secondaryText}>{formatDate(calculation.created_at)}</Text>
                </View>
              </AppCard>
            </Pressable>
          </Link>
        );
      })}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  userCard: {
    padding: spacing.xl,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '800',
  },
  userMeta: {
    flex: 1,
    gap: spacing.xs,
  },
  userName: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userInfo: {
    color: colors.textMuted,
    fontSize: 14,
  },
  listHeader: {
    gap: 2,
  },
  listTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  listSubtitle: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 18,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  calculationCard: {
    gap: spacing.sm,
  },
  calculationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  typeChipText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  amount: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  secondaryText: {
    color: colors.textMuted,
    fontSize: 13,
  },
  inlineMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});

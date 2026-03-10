import { Link } from 'expo-router';
import { ArrowRight, Car, HousePlus } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { colors, radii, spacing } from '@/src/theme';

export default function CalculatorsHubScreen() {
  return (
    <AppScreen
      title="Hesaplayıcılar"
      subtitle="Faizsiz finansman sistemi ile ödeme planınızı hemen hesaplayın."
    >
      <CalculatorCard
        href="/calculator/ev"
        title="Ev Finansmanı"
        description="Hayalinizdeki eve kavuşmanın en kolay yolu. Faizsiz finansman sistemi ile ödeme planınızı hemen hesaplayın."
        icon={<HousePlus color={colors.primary} size={28} />}
      />
      <CalculatorCard
        href="/calculator/araba"
        title="Araba Finansmanı"
        description="Hayalinizdeki arabaya kavuşmanın en kolay yolu. Faizsiz finansman sistemi ile ödeme planınızı hemen hesaplayın."
        icon={<Car color={colors.primary} size={28} />}
      />
    </AppScreen>
  );
}

function CalculatorCard({
  href,
  title,
  description,
  icon,
}: {
  href: '/calculator/ev' | '/calculator/araba';
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <Link href={href} asChild>
      <Pressable style={({ pressed }) => pressed ? { opacity: 0.9, transform: [{ scale: 0.98 }] } : {}}>
        <AppCard style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconWrap}>{icon}</View>
            <ArrowRight color={colors.textMuted} size={20} />
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Ödeme Planını Hesapla →</Text>
          </View>
        </AppCard>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radii.lg,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  description: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
  },
  badgeText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
});

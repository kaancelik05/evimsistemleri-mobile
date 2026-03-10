import { Link } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '@/src/theme';

const BRAND_LOGO = require('../../../assets/brand-logo.png');

export function BrandHomeLink() {
  return (
    <Link href="/(tabs)" replace asChild>
      <Pressable style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
        <Image source={BRAND_LOGO} style={styles.logo} resizeMode="contain" />
        <View style={styles.textWrap}>
          <Text style={styles.title}>Evim Sistemleri</Text>
          <View style={styles.homeRow}>
            <ChevronLeft color={colors.primary} size={14} />
            <Text style={styles.subtitle}>Anasayfaya git</Text>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  logo: {
    width: 60,
    height: 38,
  },
  textWrap: {
    gap: 2,
  },
  title: {
    color: colors.primaryDark,
    fontSize: 16,
    fontWeight: '800',
  },
  homeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  subtitle: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});

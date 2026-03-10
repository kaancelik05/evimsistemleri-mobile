import { useEffect, useRef, useState } from 'react';
import { Link } from 'expo-router';
import { ArrowRight, Car, ChevronDown, ChevronUp, CircleHelp, HousePlus, Mail, Shield, Sparkles, TrendingUp } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { InfoPill } from '@/src/components/ui/InfoPill';
import { SectionTitle } from '@/src/components/ui/SectionTitle';
import { contactFaqs, homeContent } from '@/src/data/content';
import { colors, radii, spacing } from '@/src/theme';

const BRAND_LOGO = require('../../assets/brand-logo-white.png');

type HeroWord = {
  label: string;
  colors: readonly [string, string];
};

const HERO_WORDS: HeroWord[] = [
  { label: 'eve', colors: ['#22C55E', '#14B8A6'] },
  { label: 'arabaya', colors: ['#F59E0B', '#F97316'] },
  { label: 'işyerine', colors: ['#A855F7', '#EC4899'] },
  { label: 'yatırıma', colors: ['#38BDF8', '#2563EB'] },
];

const FEATURE_ICONS = [
  <Sparkles key="0" color={colors.primary} size={22} />,
  <Shield key="1" color={colors.primary} size={22} />,
  <TrendingUp key="2" color={colors.primary} size={22} />,
  <TrendingUp key="3" color={colors.primary} size={22} />,
];

export default function HomeScreen() {
  return (
    <AppScreen contentContainerStyle={styles.content}>
      <LinearGradient colors={['#082E4A', colors.primary, '#1679B8']} style={styles.hero}>
        <View style={styles.brandPill}>
          <Image source={BRAND_LOGO} style={styles.brandLogo} resizeMode="contain" />
          <Text style={styles.brandLabel}>Evim Sistemleri</Text>
        </View>
        <InfoPill label={homeContent.badge} icon={<Sparkles color={colors.white} size={14} />} />
        <View style={styles.heroTitleBlock}>
          <Text style={styles.heroTitle}>Hayalinizdeki</Text>
          <RotatingHeroWord />
          <Text style={styles.heroTitle}>Faizsiz Sahip Olun</Text>
        </View>
        <Text style={styles.heroSubtitle}>{homeContent.subtitle}</Text>
        <View style={styles.heroActions}>
          <Link href="/calculator/ev" asChild>
            <Pressable>
              {({ pressed }) => (
                <View style={[styles.primaryCta, pressed && styles.ctaPressed]}>
                  <View style={styles.ctaIconWrap}>
                    <HousePlus color={colors.primary} size={20} />
                  </View>
                  <View style={styles.ctaTextWrap}>
                    <Text style={styles.primaryCtaText}>Ev Finansmanı</Text>
                    <Text style={styles.primaryCtaSubtext}>Hemen Hesapla →</Text>
                  </View>
                </View>
              )}
            </Pressable>
          </Link>
          <Link href="/calculator/araba" asChild>
            <Pressable>
              {({ pressed }) => (
                <View style={[styles.secondaryCta, pressed && styles.ctaPressed]}>
                  <View style={styles.ctaIconWrapOutline}>
                    <Car color={colors.white} size={20} />
                  </View>
                  <View style={styles.ctaTextWrap}>
                    <Text style={styles.secondaryCtaText}>Araba Finansmanı</Text>
                    <Text style={styles.secondaryCtaSubtext}>Hemen Hesapla →</Text>
                  </View>
                </View>
              )}
            </Pressable>
          </Link>
        </View>
      </LinearGradient>

      <SectionTitle title={homeContent.featuresTitle} subtitle={homeContent.featuresSubtitle} />
      <View style={styles.featureGrid}>
        {homeContent.features.map((feature, index) => (
          <AppCard key={feature.title} style={styles.featureCard}>
            <View style={styles.featureIcon}>
              {FEATURE_ICONS[index]}
            </View>
            <Text style={styles.featureTitle}>{feature.title}</Text>
            <Text style={styles.featureDescription}>{feature.description}</Text>
          </AppCard>
        ))}
      </View>

      <View style={styles.quickLinks}>
        <QuickLink href="/about" title="Hakkımızda" subtitle="Bizi daha yakından tanıyın" icon={<CircleHelp color={colors.primary} size={18} />} />
        <QuickLink href="/contact" title="İletişim" subtitle="Bize ulaşın, destek alın" icon={<Mail color={colors.primary} size={18} />} />
      </View>

      <SectionTitle title={homeContent.faqTitle} subtitle={homeContent.faqSubtitle} />
      {contactFaqs.map((faq) => (
        <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
      ))}
    </AppScreen>
  );
}

function RotatingHeroWord() {
  const [activeIndex, setActiveIndex] = useState(0);
  const opacity = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -10,
          duration: 180,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.96,
          duration: 180,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
      ]).start(() => {
        setActiveIndex((currentIndex) => (currentIndex + 1) % HERO_WORDS.length);
        translateY.setValue(10);
        scale.setValue(0.96);

        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 320,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 320,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 320,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
        ]).start();
      });
    }, 2200);

    return () => {
      clearInterval(interval);
    };
  }, [opacity, scale, translateY]);

  const activeWord = HERO_WORDS[activeIndex];

  return (
    <Animated.View
      style={[
        styles.heroWordWrap,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}>
      <LinearGradient colors={activeWord.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroWordGradient}>
        <Text style={styles.heroWordText}>{activeWord.label}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

function QuickLink({ href, title, subtitle, icon }: { href: '/about' | '/contact'; title: string; subtitle: string; icon: ReactNode }) {
  return (
    <Link href={href} asChild>
      <Pressable>
        {({ pressed }) => (
          <View style={[styles.quickLink, pressed && styles.quickLinkPressed]}>
            <View style={styles.quickLinkIcon}>{icon}</View>
            <View style={styles.quickLinkText}>
              <Text style={styles.quickLinkTitle}>{title}</Text>
              <Text style={styles.quickLinkSubtitle}>{subtitle}</Text>
            </View>
            <ArrowRight color={colors.primary} size={18} />
          </View>
        )}
      </Pressable>
    </Link>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <AppCard pressable onPress={() => setIsOpen(!isOpen)}>
      <View style={styles.faqHeader}>
        <Text style={styles.faqQuestion}>{question}</Text>
        {isOpen ? (
          <ChevronUp color={colors.primary} size={20} />
        ) : (
          <ChevronDown color={colors.textMuted} size={20} />
        )}
      </View>
      {isOpen ? <Text style={styles.faqAnswer}>{answer}</Text> : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
  },
  hero: {
    borderRadius: 28,
    padding: spacing.xxl,
    paddingVertical: 32,
    gap: spacing.lg,
  },
  brandPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
  },
  brandLogo: {
    width: 52,
    height: 32,
  },
  brandLabel: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '800',
  },
  heroTitleBlock: {
    gap: 6,
  },
  heroWordWrap: {
    alignSelf: 'flex-start',
  },
  heroWordGradient: {
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#041726',
    shadowOpacity: 0.28,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  heroWordText: {
    color: colors.white,
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '900',
    letterSpacing: 0.3,
    textTransform: 'none',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 16,
    lineHeight: 24,
  },
  heroActions: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  primaryCta: {
    minHeight: 64,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  secondaryCta: {
    minHeight: 64,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  ctaPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  ctaIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaIconWrapOutline: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaTextWrap: {
    flex: 1,
    gap: 2,
  },
  primaryCtaText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  primaryCtaSubtext: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '600',
  },
  secondaryCtaText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryCtaSubtext: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '600',
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  featureCard: {
    width: '48%',
    gap: spacing.sm,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  featureDescription: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  quickLinks: {
    gap: spacing.sm,
  },
  quickLink: {
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  quickLinkPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  quickLinkIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLinkText: {
    flex: 1,
    gap: 2,
  },
  quickLinkTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  quickLinkSubtitle: {
    color: colors.textMuted,
    fontSize: 12,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  faqQuestion: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  faqAnswer: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.md,
  },
});

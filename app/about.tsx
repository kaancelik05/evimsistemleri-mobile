import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { SectionTitle } from '@/src/components/ui/SectionTitle';
import { aboutContent } from '@/src/data/content';
import { colors, spacing } from '@/src/theme';

export default function AboutScreen() {
  return (
    <AppScreen title="Hakkımızda" subtitle={aboutContent.subtitle}>
      <View style={styles.grid}>
        <AppCard>
          <Text style={styles.cardTitle}>{aboutContent.mission.title}</Text>
          <Text style={styles.text}>{aboutContent.mission.body}</Text>
        </AppCard>
        <AppCard>
          <Text style={styles.cardTitle}>{aboutContent.vision.title}</Text>
          <Text style={styles.text}>{aboutContent.vision.body}</Text>
        </AppCard>
      </View>

      <SectionTitle title={aboutContent.valuesTitle} subtitle={aboutContent.valuesSubtitle} />
      {aboutContent.values.map((value) => (
        <AppCard key={value.title}>
          <Text style={styles.cardTitle}>{value.title}</Text>
          <Text style={styles.text}>{value.body}</Text>
        </AppCard>
      ))}

      <SectionTitle title={aboutContent.reasonsTitle} subtitle={aboutContent.reasonsSubtitle} />
      {aboutContent.reasons.map((reason) => (
        <AppCard key={reason.title}>
          <Text style={styles.cardTitle}>{reason.title}</Text>
          <Text style={styles.text}>{reason.body}</Text>
        </AppCard>
      ))}

      <AppCard>
        <Text style={styles.cardTitle}>{aboutContent.partnerCardTitle}</Text>
        <Text style={styles.text}>{aboutContent.partnerCardBody}</Text>
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  text: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 25,
  },
});

import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { termsContent } from '@/src/data/content';
import { colors, spacing } from '@/src/theme';

export default function TermsScreen() {
  return (
    <AppScreen title={termsContent.title} subtitle={termsContent.subtitle}>
      <AppCard style={styles.warningCard}>
        <Text style={styles.warningTitle}>{termsContent.warningTitle}</Text>
        <Text style={styles.warningBody}>{termsContent.warningBody}</Text>
      </AppCard>

      {termsContent.sections.map((section) => (
        <AppCard key={section.title}>
          <Text style={styles.cardTitle}>{section.title}</Text>
          {section.intro ? <Text style={styles.text}>{section.intro}</Text> : null}
          {section.items ? (
            <View style={styles.list}>
              {section.items.map((item) => (
                <Text key={item} style={styles.listItem}>
                  • {item}
                </Text>
              ))}
            </View>
          ) : null}
          {section.paragraphs?.map((paragraph) => (
            <Text key={paragraph} style={styles.text}>
              {paragraph}
            </Text>
          ))}
          {section.outro ? <Text style={styles.text}>{section.outro}</Text> : null}
        </AppCard>
      ))}

      <AppCard>
        {termsContent.footer.map((line) => (
          <Text key={line} style={styles.footerText}>
            {line}
          </Text>
        ))}
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  warningCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  warningTitle: {
    color: '#92400E',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  warningBody: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 24,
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
    lineHeight: 24,
  },
  list: {
    gap: spacing.sm,
    marginVertical: spacing.sm,
  },
  listItem: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 22,
  },
  footerText: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 22,
  },
});

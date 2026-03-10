import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/ui/AppCard';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { privacyContent } from '@/src/data/content';
import { colors, spacing } from '@/src/theme';

export default function PrivacyScreen() {
  return (
    <AppScreen title="Gizlilik Politikası" subtitle={privacyContent.subtitle}>
      <AppCard>
        <Text style={styles.text}>{privacyContent.intro}</Text>
      </AppCard>

      {privacyContent.sections.map((section) => (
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
        </AppCard>
      ))}

      <AppCard>
        {privacyContent.footer.map((line) => (
          <Text key={line} style={styles.footerText}>
            {line}
          </Text>
        ))}
      </AppCard>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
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
    marginTop: spacing.sm,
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

import { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/src/components/ui/AppButton';
import { AppCard } from '@/src/components/ui/AppCard';
import { AppInput } from '@/src/components/ui/AppInput';
import { AppScreen } from '@/src/components/ui/AppScreen';
import { SectionTitle } from '@/src/components/ui/SectionTitle';
import { contactContent, contactFaqs } from '@/src/data/content';
import { sendContactMessage } from '@/src/lib/contact';
import { colors, spacing } from '@/src/theme';

export default function ContactScreen() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await sendContactMessage(formData);
      Alert.alert('Başarılı!', contactContent.successMessage);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      });
    } catch (error) {
      Alert.alert('Hata', contactContent.errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppScreen title="İletişim" subtitle={contactContent.subtitle}>
      <AppCard>
        <Text style={styles.cardTitle}>{contactContent.formTitle}</Text>
        <Text style={styles.description}>{contactContent.formSubtitle}</Text>
        <View style={styles.form}>
          <AppInput
            label="Ad Soyad *"
            placeholder="Adınız ve soyadınız"
            value={formData.name}
            onChangeText={(name) => setFormData((prev) => ({ ...prev, name }))}
          />
          <AppInput
            label="Telefon"
            placeholder="0555 123 45 67"
            value={formData.phone}
            keyboardType="phone-pad"
            onChangeText={(phone) => setFormData((prev) => ({ ...prev, phone }))}
          />
          <AppInput
            label="E-posta *"
            placeholder="ornek@email.com"
            value={formData.email}
            keyboardType="email-address"
            onChangeText={(email) => setFormData((prev) => ({ ...prev, email }))}
          />
          <AppInput
            label="Konu *"
            placeholder="Ev finansmanı, araba finansmanı vb."
            value={formData.subject}
            onChangeText={(subject) => setFormData((prev) => ({ ...prev, subject }))}
          />
          <AppInput
            label="Mesaj *"
            placeholder="Finansman ihtiyacınız ve sorularınızı detaylı olarak yazın..."
            value={formData.message}
            multiline
            style={styles.messageInput}
            onChangeText={(message) => setFormData((prev) => ({ ...prev, message }))}
          />
          <AppButton loading={loading} onPress={handleSubmit}>
            {loading ? 'Gönderiliyor...' : 'Mesaj Gönder'}
          </AppButton>
        </View>
      </AppCard>

      <AppCard>
        <Text style={styles.cardTitle}>{contactContent.workingHoursTitle}</Text>
        <View style={styles.metaList}>
          {contactContent.workingHours.map((item) => (
            <View key={item.label} style={styles.metaRow}>
              <Text style={styles.metaLabel}>{item.label}</Text>
              <Text style={styles.metaValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      </AppCard>

      <AppCard>
        <Text style={styles.cardTitle}>{contactContent.supportTitle}</Text>
        <View style={styles.supportList}>
          {contactContent.supportAreas.map((item) => (
            <View key={item.title} style={styles.supportItem}>
              <Text style={styles.supportTitle}>{item.title}</Text>
              <Text style={styles.supportBody}>{item.body}</Text>
            </View>
          ))}
        </View>
        <AppButton variant="outline" onPress={() => Linking.openURL('mailto:contact@evimsistemleri.com')}>
          contact@evimsistemleri.com
        </AppButton>
      </AppCard>

      <SectionTitle title="Sık Sorulan Sorular" subtitle="En çok merak edilen konular" />
      {contactFaqs.map((faq) => (
        <AppCard key={faq.question}>
          <Text style={styles.cardTitle}>{faq.question}</Text>
          <Text style={styles.description}>{faq.answer}</Text>
        </AppCard>
      ))}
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
  form: {
    gap: spacing.md,
  },
  description: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.md,
  },
  messageInput: {
    minHeight: 120,
    textAlignVertical: 'top',
    paddingTop: 16,
  },
  metaList: {
    gap: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  metaLabel: {
    color: colors.textMuted,
    fontSize: 14,
  },
  metaValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  supportList: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  supportItem: {
    gap: spacing.xs,
  },
  supportTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  supportBody: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
});

import emailjs from '@emailjs/react-native';

import { contactSchema } from '@/src/lib/validation';
import type { ContactFormData } from '@/src/types';

export async function sendContactMessage(formData: ContactFormData) {
  const parsed = contactSchema.safeParse(formData);

  if (!parsed.success) {
    throw new Error('Iletisim formu gecerli degil.');
  }

  const serviceId = process.env.EXPO_PUBLIC_EMAILJS_SERVICE_ID;
  const templateId = process.env.EXPO_PUBLIC_EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EXPO_PUBLIC_EMAILJS_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    throw new Error('EmailJS ortam degiskenleri eksik.');
  }

  await emailjs.send(
    serviceId,
    templateId,
    {
      from_name: parsed.data.name,
      from_email: parsed.data.email,
      phone: parsed.data.phone ?? '',
      subject: parsed.data.subject,
      message: parsed.data.message,
      to_email: 'contact@evimsistemleri.com',
    },
    {
      publicKey,
    },
  );
}

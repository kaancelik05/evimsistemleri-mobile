import { z } from 'zod';

import type { ContactFormData } from '@/src/types';

export const calculationSchema = z.object({
  financingType: z.enum(['cekilisli', 'cekilissiz']),
  financingAmount: z.number().min(50000, 'Minimum 50.000 TL'),
  downPayment: z.number().min(0, 'Negatif olamaz'),
  organizationFeeRate: z.number().min(5, 'Minimum %5').max(10, 'Maksimum %10'),
  monthlyPayment: z.number().min(1000, 'Minimum 1.000 TL'),
  annualIncreaseRate: z.number().optional(),
});

export function validateCalculationParams(params: {
  financingAmount?: number;
  downPayment?: number;
  organizationFeeRate?: number;
  monthlyPayment?: number;
}): string[] {
  const errors: string[] = [];

  if (!params.financingAmount || params.financingAmount < 50000) {
    errors.push('Finansman tutarı en az 50.000 TL olmalıdır.');
  }

  if (params.downPayment && params.financingAmount && params.downPayment > params.financingAmount * 0.5) {
    errors.push("Peşinat tutarı finansman tutarının %50'sini geçemez.");
  }

  if (!params.monthlyPayment || params.monthlyPayment < 1000) {
    errors.push('Aylık taksit tutarı en az 1.000 TL olmalıdır.');
  }

  if (!params.organizationFeeRate || params.organizationFeeRate < 5 || params.organizationFeeRate > 10) {
    errors.push('Organizasyon ücreti %5-%10 arasında olmalıdır.');
  }

  return errors;
}

export const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Ad Soyad en az 2 karakter olmalıdır.'),
    email: z.string().email('Geçerli bir e-posta adresi girin.'),
    phone: z.string().min(10, 'Telefon numarası zorunludur.'),
    password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır.'),
    confirmPassword: z.string().min(6, 'Şifre onayı zorunludur.'),
    kvkkAccepted: z.boolean().refine((value) => value, {
      message: 'KVKK aydınlatma metnini kabul etmeniz zorunludur.',
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Şifreler eşleşmiyor.',
  });

export const loginSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin.'),
  password: z.string().min(6, 'Şifre en az 6 karakter olmalıdır.'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Geçerli bir e-posta adresi girin.'),
});

export const contactSchema: z.ZodType<ContactFormData> = z.object({
  name: z.string().min(1, 'Ad Soyad alanı zorunludur.'),
  email: z.string().email('Geçerli bir e-posta adresi girin.'),
  phone: z.string().optional(),
  subject: z.string().min(1, 'Konu alanı zorunludur.'),
  message: z.string().min(1, 'Mesaj alanı zorunludur.'),
});

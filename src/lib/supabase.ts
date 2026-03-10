import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

import type { CalculationResult, FormData, UserCalculation } from '@/src/types';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY is missing.');
}

export const supabase = createClient(supabaseUrl ?? 'https://placeholder.supabase.co', supabaseAnonKey ?? 'placeholder-key', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export function isSupabaseConfigured() {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseUrl.startsWith('https://') &&
      supabaseUrl.endsWith('.supabase.co'),
  );
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    return null;
  }
  return data.user;
}

export async function isUserLoggedIn() {
  const user = await getCurrentUser();
  return Boolean(user);
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

export async function saveAnonymousCalculation(formData: FormData, calculationType: 'ev' | 'araba') {
  const apiBaseUrl = process.env.EXPO_PUBLIC_WEB_API_BASE_URL;

  if (!apiBaseUrl) {
    return { success: true, skipped: true };
  }

  const response = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/api/calculations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...formData,
      calculationType,
    }),
  });

  if (!response.ok) {
    throw new Error('Anonim hesaplama API kaydi basarisiz oldu.');
  }

  return { success: true, skipped: false };
}

export async function saveUserCalculation(
  formData: FormData,
  result: CalculationResult,
  calculationType: 'ev' | 'araba',
) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Kullanici girisi yapilmamis.');
  }

  const { data: calculation, error: calculationError } = await supabase
    .from('user_calculations')
    .insert({
      user_id: user.id,
      user_email: user.email,
      calculation_type: calculationType,
      financing_type: formData.financingType,
      financing_amount: formData.financingAmount,
      down_payment: formData.downPayment,
      organization_fee_rate: formData.organizationFeeRate,
      monthly_payment: formData.monthlyPayment,
      annual_increase_rate: formData.annualIncreaseRate,
      total_payment: result.totalPayment,
      installment_count: result.installmentCount,
      organization_fee: result.organizationFee,
      net_financing: result.netFinancing,
      required_payment: result.requiredPayment,
      accessible_month: result.accessibleMonth,
    })
    .select()
    .single();

  if (calculationError) {
    throw calculationError;
  }

  const scheduleRows = result.schedule.map((item) => ({
    user_calculation_id: calculation.id,
    month_number: item.monthNumber,
    payment_date: item.paymentDate,
    payment_amount: item.paymentAmount,
    remaining_balance: item.remainingBalance,
    can_access_financing: item.canAccessFinancing,
    status: item.status,
    cumulative_payment: item.cumulativePayment,
  }));

  const { error: scheduleError } = await supabase.from('user_payment_schedules').insert(scheduleRows);

  if (scheduleError) {
    throw scheduleError;
  }

  return { success: true, calculationId: calculation.id };
}

export async function getUserCalculationHistory() {
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from('user_calculations')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as UserCalculation[];
}

export async function getUserCalculationsByType(calculationType?: 'ev' | 'araba') {
  const user = await getCurrentUser();

  if (!user) {
    return [];
  }

  let query = supabase
    .from('user_calculations')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (calculationType) {
    query = query.eq('calculation_type', calculationType);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []) as UserCalculation[];
}

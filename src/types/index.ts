export type FinancingType = 'cekilisli' | 'cekilissiz';
export type CalculationType = 'ev' | 'araba';

export interface CalculationParams {
  financingAmount: number;
  downPayment: number;
  organizationFeeRate: number;
  monthlyPayment: number;
  financingType: FinancingType;
  calculationType: CalculationType;
  annualIncreaseRate?: number;
}

export interface PaymentScheduleItem {
  monthNumber: number;
  paymentDate: string;
  paymentAmount: number;
  remainingBalance: number;
  canAccessFinancing: boolean;
  status: 'waiting' | 'lucky' | 'unlucky' | 'accessible' | 'financing_obtained';
  cumulativePayment: number;
}

export interface CalculationResult {
  schedule: PaymentScheduleItem[];
  totalPayment: number;
  installmentCount: number;
  organizationFee: number;
  netFinancing: number;
  requiredPayment: number;
  accessibleMonth: number | null;
  exceeds160: boolean;
}

export interface FormData {
  financingType: FinancingType;
  financingAmount: number;
  downPayment: number;
  organizationFeeRate: number;
  monthlyPayment: number;
  annualIncreaseRate?: number;
}

export interface UserCalculation {
  id: string;
  user_id: string;
  user_email: string | null;
  calculation_type: CalculationType;
  financing_type: FinancingType;
  financing_amount: number;
  down_payment: number;
  organization_fee_rate: number;
  monthly_payment: number;
  annual_increase_rate?: number;
  total_payment: number;
  installment_count: number;
  organization_fee: number;
  net_financing: number;
  required_payment: number;
  accessible_month: number | null;
  created_at: string;
  updated_at: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

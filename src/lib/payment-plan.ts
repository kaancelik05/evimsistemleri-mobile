import { addMonths } from 'date-fns';

import type { CalculationParams, CalculationResult, PaymentScheduleItem } from '@/src/types';

const MIN_DELIVERY_MONTH = 5;
const DRAW_START_MONTH = 5;
const MAX_DELIVERY_MONTH = 200;
const ROUNDING_TOLERANCE = 0.15;
const RATE_EPSILON = 0.00001;
const PAYMENT_EPSILON = 0.01;

type TermReference = {
  deliveryMonth: number;
  term: number;
  priority: number;
};

const FIVE_MONTH_RATE_ANCHORS: Array<[number, number]> = [
  [0.1, 0.05],
  [0.2, 0.0425],
  [0.3, 0.031],
  [0.4, 0.0225],
  [0.5, 0.015],
];

const SIX_MONTH_RATE_ANCHORS: Array<[number, number]> = [
  [0.2, 0.036],
  [0.3, 0.024],
  [0.35, 0.0215],
  [0.4, 0.0205],
  [0.5, 0.013],
];

const SEVEN_MONTH_RATE_ANCHORS: Array<[number, number]> = [
  [0.2, 0.035],
  [0.3, 0.02],
  [0.35, 0.0206],
  [0.5, 0.012],
];

const NO_DOWN_PAYMENT_GENERIC_REFERENCES: Array<[number, number]> = [
  [5, 15],
  [6, 17],
  [7, 20],
  [8, 24],
  [9, 28],
  [10, 29],
  [11, 33],
  [12, 35],
];

function totalTermFromDeliveryMonth(deliveryMonth: number): number {
  return deliveryMonth + Math.ceil(deliveryMonth * 1.5) + 2;
}

function normalizeInstallmentCount(rawCount: number): number {
  if (!Number.isFinite(rawCount) || rawCount <= 0) {
    return 1;
  }

  const rounded = Math.round(rawCount);

  if (rounded < rawCount && rawCount - rounded > ROUNDING_TOLERANCE) {
    return Math.ceil(rawCount);
  }

  return Math.max(1, rounded);
}

function interpolateRate(anchors: Array<[number, number]>, downPaymentRate: number): number {
  const sortedAnchors = [...anchors].sort((a, b) => a[0] - b[0]);

  if (downPaymentRate <= sortedAnchors[0][0]) {
    const [x1, y1] = sortedAnchors[0];
    const [x2, y2] = sortedAnchors[1];
    return y1 + ((downPaymentRate - x1) * (y2 - y1)) / (x2 - x1);
  }

  if (downPaymentRate >= sortedAnchors[sortedAnchors.length - 1][0]) {
    const [x1, y1] = sortedAnchors[sortedAnchors.length - 2];
    const [x2, y2] = sortedAnchors[sortedAnchors.length - 1];
    return y1 + ((downPaymentRate - x1) * (y2 - y1)) / (x2 - x1);
  }

  for (let index = 0; index < sortedAnchors.length - 1; index += 1) {
    const [x1, y1] = sortedAnchors[index];
    const [x2, y2] = sortedAnchors[index + 1];

    if (downPaymentRate >= x1 && downPaymentRate <= x2) {
      return y1 + ((downPaymentRate - x1) * (y2 - y1)) / (x2 - x1);
    }
  }

  return sortedAnchors[sortedAnchors.length - 1][1];
}

function buildNoDownPaymentReferences(): TermReference[] {
  const genericReferences = NO_DOWN_PAYMENT_GENERIC_REFERENCES.map(([deliveryMonth, term]) => ({
    deliveryMonth,
    term,
    priority: 0,
  }));

  const campaignReferences = Array.from({ length: 8 }, (_, index) => {
    const deliveryMonth = MIN_DELIVERY_MONTH + index;
    return {
      deliveryMonth,
      term: totalTermFromDeliveryMonth(deliveryMonth),
      priority: 1,
    };
  });

  const extendedCampaignReferences: TermReference[] = [];

  for (let deliveryMonth = 13; deliveryMonth <= MAX_DELIVERY_MONTH; deliveryMonth += 1) {
    extendedCampaignReferences.push({
      deliveryMonth,
      term: totalTermFromDeliveryMonth(deliveryMonth),
      priority: 2,
    });
  }

  return [...genericReferences, ...campaignReferences, ...extendedCampaignReferences];
}

const NO_DOWN_PAYMENT_REFERENCES = buildNoDownPaymentReferences();

function getNoDownPaymentReference(financingAmount: number, requestedMonthlyPayment: number): TermReference {
  const rawTerm = financingAmount / requestedMonthlyPayment;

  return NO_DOWN_PAYMENT_REFERENCES.reduce((closest, current) => {
    const currentDistance = Math.abs(rawTerm - current.term);
    const closestDistance = Math.abs(rawTerm - closest.term);

    if (currentDistance < closestDistance) {
      return current;
    }

    if (currentDistance === closestDistance) {
      if (current.priority < closest.priority) {
        return current;
      }

      if (current.priority === closest.priority && current.deliveryMonth < closest.deliveryMonth) {
        return current;
      }
    }

    return closest;
  });
}

function getDownPaymentDeliveryMonth(
  financingAmount: number,
  downPayment: number,
  requestedMonthlyPayment: number,
): number {
  const downPaymentRate = downPayment / financingAmount;
  const monthlyRate = requestedMonthlyPayment / financingAmount;

  const fiveMonthRate = interpolateRate(FIVE_MONTH_RATE_ANCHORS, downPaymentRate);
  const sixMonthRate = Math.min(
    interpolateRate(SIX_MONTH_RATE_ANCHORS, downPaymentRate),
    fiveMonthRate - RATE_EPSILON,
  );
  const sevenMonthRate = Math.min(
    interpolateRate(SEVEN_MONTH_RATE_ANCHORS, downPaymentRate),
    sixMonthRate - RATE_EPSILON,
  );

  if (monthlyRate + RATE_EPSILON >= fiveMonthRate) {
    return 5;
  }

  if (monthlyRate + RATE_EPSILON >= sixMonthRate) {
    return 6;
  }

  if (monthlyRate + RATE_EPSILON >= sevenMonthRate) {
    return 7;
  }

  const requiredAmountForSevenMonths = financingAmount * sevenMonthRate * 7;
  return Math.max(8, Math.ceil(requiredAmountForSevenMonths / requestedMonthlyPayment));
}

export function calculatePaymentPlan(params: CalculationParams): CalculationResult {
  const {
    financingAmount,
    downPayment = 0,
    organizationFeeRate,
    monthlyPayment: requestedMonthlyPayment,
    financingType,
    annualIncreaseRate = 0,
  } = params;

  const organizationFee = financingAmount * (organizationFeeRate / 100);
  const amountForInstallments = Math.max(0, financingAmount - downPayment);
  const hasDownPayment = downPayment > 0;

  let monthlyPayment = requestedMonthlyPayment;
  let accessibleMonth: number | null;
  let targetInstallmentCount: number;

  if (!hasDownPayment) {
    const reference = getNoDownPaymentReference(financingAmount, requestedMonthlyPayment);
    targetInstallmentCount = reference.term;
    monthlyPayment = financingAmount / reference.term;
    accessibleMonth = reference.deliveryMonth;
  } else {
    targetInstallmentCount = normalizeInstallmentCount(amountForInstallments / requestedMonthlyPayment);
    accessibleMonth = getDownPaymentDeliveryMonth(financingAmount, downPayment, requestedMonthlyPayment);
  }

  const schedule: PaymentScheduleItem[] = [];
  const startDate = new Date();

  let month = 0;
  let cumulativePayment = downPayment;
  let remainingBalance = amountForInstallments;
  let currentMonthlyPayment = monthlyPayment;
  const increaseFactor = 1 + annualIncreaseRate / 100;

  while (remainingBalance > PAYMENT_EPSILON && month < targetInstallmentCount) {
    month += 1;

    if (annualIncreaseRate > 0 && month > 1 && (month - 1) % 12 === 0) {
      currentMonthlyPayment *= increaseFactor;
    }

    const isLastPlannedInstallment = month === targetInstallmentCount;
    const currentPayment = isLastPlannedInstallment
      ? remainingBalance
      : Math.min(currentMonthlyPayment, remainingBalance);
    const cumulativePaymentAtMonthEnd = cumulativePayment + currentPayment;
    const nextRemainingBalance = Math.max(0, remainingBalance - currentPayment);
    const normalizedRemainingBalance = nextRemainingBalance < PAYMENT_EPSILON ? 0 : nextRemainingBalance;

    schedule.push({
      monthNumber: month,
      paymentDate: new Date(addMonths(startDate, month)).toISOString(),
      paymentAmount: currentPayment,
      cumulativePayment: cumulativePaymentAtMonthEnd,
      remainingBalance: normalizedRemainingBalance,
      canAccessFinancing: false,
      status: 'waiting',
    });

    cumulativePayment = cumulativePaymentAtMonthEnd;
    remainingBalance = normalizedRemainingBalance;
  }

  const installmentCount = schedule.length;
  const exceeds160 = installmentCount > 160;

  if (accessibleMonth !== null && accessibleMonth > installmentCount) {
    accessibleMonth = installmentCount;
  }

  const requiredPayment = accessibleMonth
    ? schedule[accessibleMonth - 1]?.cumulativePayment ?? cumulativePayment
    : 0;

  let financingObtained = false;
  schedule.forEach((item) => {
    item.canAccessFinancing = accessibleMonth !== null && item.monthNumber === accessibleMonth;

    if (accessibleMonth === null) {
      item.status = 'waiting';
      return;
    }

    if (financingObtained) {
      item.status = 'financing_obtained';
      return;
    }

    if (financingType === 'cekilisli') {
      if (item.monthNumber < DRAW_START_MONTH) {
        item.status = 'waiting';
      } else if (item.monthNumber < accessibleMonth) {
        item.status = 'lucky';
      } else if (item.monthNumber === accessibleMonth) {
        item.status = 'accessible';
        financingObtained = true;
      }
    } else if (item.monthNumber < accessibleMonth) {
      item.status = 'waiting';
    } else if (item.monthNumber === accessibleMonth) {
      item.status = 'accessible';
      financingObtained = true;
    }
  });

  return {
    schedule,
    totalPayment: financingAmount,
    installmentCount,
    organizationFee,
    netFinancing: financingAmount - downPayment,
    requiredPayment,
    accessibleMonth,
    exceeds160,
  };
}

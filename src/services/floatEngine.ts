export type FloatAccountStatus = 'active' | 'frozen' | 'suspended' | 'closed';
export type LoanStatus =
  'pending' | 'approved' | 'disbursed' | 'repaying' | 'completed' | 'defaulted';
export type RepaymentFrequency = 'daily' | 'weekly' | 'monthly' | 'lump_sum';

export interface FloatAccount {
  accountId: string;
  userId: string;
  status: FloatAccountStatus;
  creditLimit: number;
  usedCredit: number;
  availableCredit: number;
  interestRate: number;
  riskScore: number;
  openedAt: string;
  totalBorrowed: number;
  totalRepaid: number;
  activeLoanId: string | null;
}

export interface FloatLoan {
  loanId: string;
  accountId: string;
  userId: string;
  principal: number;
  interestRate: number;
  interestAmount: number;
  totalRepayable: number;
  repaidSoFar: number;
  status: LoanStatus;
  frequency: RepaymentFrequency;
  installments: number;
  installmentsPaid: number;
  purpose: string;
  createdAt: string;
  approvedAt?: string;
  disbursedAt?: string;
  completedAt?: string;
  dueAt: string;
  gracePeriodDays: number;
  latePenaltyPercent: number;
}

export interface RepaymentSchedule {
  installmentNo: number;
  dueDate: string;
  amount: number;
  paid: boolean;
  paidAt?: string;
  lateFee: number;
}

export interface FloatTransaction {
  id: string;
  accountId: string;
  type: 'disbursement' | 'repayment' | 'fee' | 'credit_limit_change' | 'interest_accrued';
  amount: number;
  balanceAfter: number;
  description: string;
  createdAt: string;
}

const RISK_THRESHOLDS = { excellent: 0.05, good: 0.1, fair: 0.18, poor: 0.28 };
const BASE_INTEREST_RATE = 0.05;
const GRACE_PERIOD_DAYS = 3;
const LATE_PENALTY_PERCENT = 0.02;
const MAX_LOAN_TERM_MONTHS = 12;
const MIN_CREDIT_SCORE = 300;

let accountCounter = 0;
let loanCounter = 0;
let txCounter = 0;

function generateAccountId(): string {
  accountCounter++;
  return `FLOAT-${Date.now().toString(36).toUpperCase()}-${accountCounter}`;
}
function generateLoanId(): string {
  loanCounter++;
  return `LOAN-${Date.now().toString(36).toUpperCase()}-${loanCounter}`;
}
function generateTxId(): string {
  txCounter++;
  return `FLTX-${Date.now().toString(36).toUpperCase()}-${txCounter}`;
}

function calculateRiskScore(
  totalSpent: number,
  orderCount: number,
  accountAgeDays: number,
  disputeCount: number,
  previousLoans: number,
  onTimePayments: number
): number {
  const spentScore = Math.min(totalSpent / 10000, 1) * 30;
  const orderScore = Math.min(orderCount / 100, 1) * 20;
  const ageScore = Math.min(accountAgeDays / 365, 1) * 20;
  const disputePenalty = Math.min(disputeCount * 10, 30);
  const loanScore = Math.min(previousLoans * 5, 10);
  const paymentScore = Math.min(onTimePayments / Math.max(1, previousLoans), 1) * 20;
  return Math.max(
    0,
    Math.min(100, spentScore + orderScore + ageScore + loanScore + paymentScore - disputePenalty)
  );
}

function getInterestRate(riskScore: number): number {
  if (riskScore >= 80) return RISK_THRESHOLDS.excellent;
  if (riskScore >= 60) return RISK_THRESHOLDS.good;
  if (riskScore >= 40) return RISK_THRESHOLDS.fair;
  return RISK_THRESHOLDS.poor;
}

function getCreditLimit(riskScore: number): number {
  if (riskScore >= 80) return 5000;
  if (riskScore >= 60) return 2000;
  if (riskScore >= 40) return 500;
  return 100;
}

export function openFloatAccount(params: {
  userId: string;
  totalSpent?: number;
  orderCount?: number;
  accountAgeDays?: number;
  disputeCount?: number;
  previousLoans?: number;
  onTimePayments?: number;
}): FloatAccount {
  const riskScore = calculateRiskScore(
    params.totalSpent ?? 0,
    params.orderCount ?? 0,
    params.accountAgeDays ?? 1,
    params.disputeCount ?? 0,
    params.previousLoans ?? 0,
    params.onTimePayments ?? 0
  );
  const creditLimit = getCreditLimit(riskScore);
  const interestRate = getInterestRate(riskScore);

  return {
    accountId: generateAccountId(),
    userId: params.userId,
    status: 'active',
    creditLimit,
    usedCredit: 0,
    availableCredit: creditLimit,
    interestRate,
    riskScore: Math.round(riskScore),
    openedAt: new Date().toISOString(),
    totalBorrowed: 0,
    totalRepaid: 0,
    activeLoanId: null,
  };
}

export function canBorrow(
  account: FloatAccount,
  amount: number
): { allowed: boolean; reason?: string } {
  if (account.status !== 'active') return { allowed: false, reason: 'Account is not active' };
  if (amount > account.availableCredit)
    return {
      allowed: false,
      reason: `Amount exceeds available credit of $${account.availableCredit}`,
    };
  if (account.activeLoanId)
    return { allowed: false, reason: 'Active loan in progress — repay first' };
  if (amount <= 0) return { allowed: false, reason: 'Amount must be positive' };
  return { allowed: true };
}

export function requestLoan(
  account: FloatAccount,
  params: {
    principal: number;
    frequency: RepaymentFrequency;
    installments: number;
    purpose: string;
    gracePeriodDays?: number;
  }
): { account: FloatAccount; loan: FloatLoan; schedule: RepaymentSchedule[] } | { error: string } {
  const check = canBorrow(account, params.principal);
  if (!check.allowed) return { error: check.reason! };

  const interestRate = account.interestRate;
  const interestAmount =
    Math.round(params.principal * interestRate * params.installments * 100) / 100;
  const totalRepayable = params.principal + interestAmount;
  const installmentAmount = Math.round((totalRepayable / params.installments) * 100) / 100;
  const graceDays = params.gracePeriodDays ?? GRACE_PERIOD_DAYS;

  const now = new Date();
  const dueDate = new Date(now);
  const freqMap = { daily: 1, weekly: 7, monthly: 30, lump_sum: params.installments * 30 };
  const daysPerInstallment = freqMap[params.frequency];
  dueDate.setDate(dueDate.getDate() + daysPerInstallment * params.installments + graceDays);

  const schedule: RepaymentSchedule[] = Array.from({ length: params.installments }, (_, i) => {
    const instDue = new Date(now);
    instDue.setDate(instDue.getDate() + daysPerInstallment * (i + 1));
    return {
      installmentNo: i + 1,
      dueDate: instDue.toISOString(),
      amount: installmentAmount,
      paid: false,
      lateFee: 0,
    };
  });

  const loan: FloatLoan = {
    loanId: generateLoanId(),
    accountId: account.accountId,
    userId: account.userId,
    principal: params.principal,
    interestRate,
    interestAmount,
    totalRepayable,
    repaidSoFar: 0,
    status: 'pending',
    frequency: params.frequency,
    installments: params.installments,
    installmentsPaid: 0,
    purpose: params.purpose,
    createdAt: now.toISOString(),
    dueAt: dueDate.toISOString(),
    gracePeriodDays: graceDays,
    latePenaltyPercent: LATE_PENALTY_PERCENT,
  };

  account.activeLoanId = loan.loanId;
  return { account: { ...account }, loan, schedule };
}

export function approveLoan(
  account: FloatAccount,
  loan: FloatLoan
): { account: FloatAccount; loan: FloatLoan } {
  const now = new Date().toISOString();
  loan.status = 'approved';
  loan.approvedAt = now;
  return { account, loan };
}

export function disburseLoan(
  account: FloatAccount,
  loan: FloatLoan
): { account: FloatAccount; loan: FloatLoan } {
  const now = new Date().toISOString();
  loan.status = 'disbursed';
  loan.disbursedAt = now;
  account.usedCredit += loan.principal;
  account.availableCredit = account.creditLimit - account.usedCredit;
  account.totalBorrowed += loan.principal;
  return { account: { ...account }, loan };
}

export function makeRepayment(
  account: FloatAccount,
  loan: FloatLoan,
  amount: number,
  schedule: RepaymentSchedule[]
): { account: FloatAccount; loan: FloatLoan; schedule: RepaymentSchedule[]; change: number } {
  const now = new Date();
  let remaining = amount;

  for (const inst of schedule) {
    if (remaining <= 0) break;
    if (inst.paid) continue;

    const instDue = new Date(inst.dueDate);
    let totalDue = inst.amount;

    if (now > instDue) {
      const daysLate = Math.floor((now.getTime() - instDue.getTime()) / (1000 * 60 * 60 * 24));
      inst.lateFee = Math.round(inst.amount * loan.latePenaltyPercent * daysLate * 100) / 100;
      totalDue += inst.lateFee;
    }

    if (remaining >= totalDue) {
      inst.paid = true;
      inst.paidAt = now.toISOString();
      remaining -= totalDue;
      loan.installmentsPaid++;
      loan.repaidSoFar = Math.round((loan.repaidSoFar + totalDue) * 100) / 100;
    } else {
      inst.paid = true;
      inst.paidAt = now.toISOString();
      inst.amount = remaining;
      remaining = 0;
      loan.installmentsPaid++;
      loan.repaidSoFar = Math.round((loan.repaidSoFar + remaining) * 100) / 100;
    }
  }

  const allPaid = schedule.every((i) => i.paid);
  if (allPaid) {
    loan.status = 'completed';
    loan.completedAt = now.toISOString();
    account.usedCredit -= loan.principal;
    account.availableCredit = account.creditLimit - account.usedCredit;
    account.totalRepaid += loan.repaidSoFar;
    account.activeLoanId = null;
  } else {
    loan.status = 'repaying';
  }

  const change = amount - remaining;
  return {
    account: { ...account },
    loan,
    schedule: [...schedule],
    change: Math.round(change * 100) / 100,
  };
}

export function checkLoanStatus(loan: FloatLoan): {
  isLate: boolean;
  daysLate: number;
  penalty: number;
} {
  if (loan.status === 'completed' || loan.status === 'defaulted') {
    return { isLate: loan.status === 'defaulted', daysLate: 0, penalty: 0 };
  }
  const now = new Date();
  const due = new Date(loan.dueAt);
  const graceEnd = new Date(due);
  graceEnd.setDate(graceEnd.getDate() + loan.gracePeriodDays);

  if (now <= graceEnd) return { isLate: false, daysLate: 0, penalty: 0 };

  const daysLate = Math.floor((now.getTime() - graceEnd.getTime()) / (1000 * 60 * 60 * 24));
  const penalty = Math.round(loan.totalRepayable * loan.latePenaltyPercent * daysLate * 100) / 100;
  return { isLate: true, daysLate, penalty };
}

export function getFloatSummary(
  account: FloatAccount,
  loan: FloatLoan | null
): {
  creditUtilization: number;
  totalBorrowed: number;
  totalRepaid: number;
  repaymentRate: number;
  activeLoanBalance: number;
  nextDueDate: string | null;
} {
  const creditUtilization =
    account.creditLimit > 0 ? Math.round((account.usedCredit / account.creditLimit) * 100) : 0;
  const repaymentRate =
    account.totalBorrowed > 0 ? Math.round((account.totalRepaid / account.totalBorrowed) * 100) : 0;
  const activeLoanBalance = loan ? loan.totalRepayable - loan.repaidSoFar : 0;
  const nextDueDate = loan && loan.status !== 'completed' ? loan.dueAt : null;

  return {
    creditUtilization,
    totalBorrowed: account.totalBorrowed,
    totalRepaid: account.totalRepaid,
    repaymentRate,
    activeLoanBalance: Math.round(activeLoanBalance * 100) / 100,
    nextDueDate,
  };
}

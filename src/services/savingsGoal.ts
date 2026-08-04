export type LockInType = 'flexible' | 'strict';
export type GoalStatus = 'active' | 'paused' | 'completed' | 'cancelled';
export type Frequency = 'daily' | 'weekly' | 'monthly';

export interface SavingsGoal {
  id: string;
  userId: string;
  targetName: string;
  targetAmount: number;
  currency: 'USD' | 'ZiG';
  currentAmount: number;
  deadline: string;
  frequency: Frequency;
  contributionAmount: number;
  lockInType: LockInType;
  status: GoalStatus;
  autoFulfill: boolean;
  productId?: string;
  vendorId?: string;
  createdAt: string;
  completedAt?: string;
  contributions: Contribution[];
}

export interface Contribution {
  date: string;
  amount: number;
  source: 'auto' | 'manual' | 'refund';
}

let goalCounter = 0;

function generateGoalId(): string {
  goalCounter++;
  return `SG-${Date.now().toString(36).toUpperCase()}-${goalCounter}`;
}

export function createSavingsGoal(params: {
  userId: string;
  targetName: string;
  targetAmount: number;
  currency: 'USD' | 'ZiG';
  deadline: string;
  frequency: Frequency;
  lockInType: LockInType;
  autoFulfill?: boolean;
  productId?: string;
  vendorId?: string;
}): SavingsGoal {
  const monthsUntilDeadline = Math.max(
    1,
    Math.ceil((new Date(params.deadline).getTime() - Date.now()) / (30 * 24 * 60 * 60 * 1000))
  );

  const freqMultiplier: Record<Frequency, number> = { daily: 30, weekly: 4, monthly: 1 };
  const totalContributions = monthsUntilDeadline * freqMultiplier[params.frequency];
  const contributionAmount = Math.ceil((params.targetAmount / totalContributions) * 100) / 100;

  return {
    id: generateGoalId(),
    userId: params.userId,
    targetName: params.targetName,
    targetAmount: params.targetAmount,
    currency: params.currency,
    currentAmount: 0,
    deadline: params.deadline,
    frequency: params.frequency,
    contributionAmount,
    lockInType: params.lockInType,
    status: 'active',
    autoFulfill: params.autoFulfill ?? false,
    productId: params.productId,
    vendorId: params.vendorId,
    createdAt: new Date().toISOString(),
    contributions: [],
  };
}

export function contributeToGoal(
  goal: SavingsGoal,
  amount: number,
  source: 'auto' | 'manual' | 'refund' = 'manual'
): SavingsGoal {
  const newAmount = Math.min(goal.currentAmount + amount, goal.targetAmount);
  const contribution: Contribution = {
    date: new Date().toISOString(),
    amount,
    source,
  };

  const updated: SavingsGoal = {
    ...goal,
    currentAmount: Math.round(newAmount * 100) / 100,
    contributions: [...goal.contributions, contribution],
  };

  if (newAmount >= goal.targetAmount) {
    updated.status = 'completed';
    updated.completedAt = new Date().toISOString();
  }

  return updated;
}

export function calculateAutoContribution(goal: SavingsGoal, walletBalance: number): number {
  if (goal.status !== 'active') return 0;

  const today = new Date();
  const deadline = new Date(goal.deadline);
  const daysLeft = Math.max(
    1,
    Math.ceil((deadline.getTime() - today.getTime()) / (24 * 60 * 60 * 1000))
  );
  const remaining = goal.targetAmount - goal.currentAmount;
  const dailyRate = remaining / daysLeft;

  let contribution = 0;
  switch (goal.frequency) {
    case 'daily':
      contribution = dailyRate;
      break;
    case 'weekly':
      contribution = dailyRate * 7;
      break;
    case 'monthly':
      contribution = dailyRate * 30;
      break;
  }

  if (goal.lockInType === 'strict' && goal.contributionAmount > contribution) {
    contribution = goal.contributionAmount;
  }

  return Math.min(Math.round(contribution * 100) / 100, walletBalance, remaining);
}

export function getGoalProgress(goal: SavingsGoal): number {
  if (goal.targetAmount <= 0) return 0;
  return Math.round((goal.currentAmount / goal.targetAmount) * 100);
}

export function estimateCompletionDate(goal: SavingsGoal): Date | null {
  if (goal.status !== 'active') return null;
  const remaining = goal.targetAmount - goal.currentAmount;
  if (remaining <= 0) return new Date();

  const avgDaily =
    goal.contributionAmount / ({ daily: 1, weekly: 7, monthly: 30 }[goal.frequency] || 1);

  if (avgDaily <= 0) return null;
  const daysNeeded = Math.ceil(remaining / avgDaily);
  const estimated = new Date();
  estimated.setDate(estimated.getDate() + daysNeeded);
  return estimated;
}

export function shouldAutoFulfill(goal: SavingsGoal): boolean {
  return goal.autoFulfill && goal.status === 'completed' && !!goal.productId;
}

export function getSuggestedBudget(
  historicalBudgets: { category: string; amount: number }[],
  category: string
): number {
  const matching = historicalBudgets.filter((b) => b.category === category);
  if (matching.length === 0) return 0;
  const avg = matching.reduce((s, b) => s + b.amount, 0) / matching.length;
  return Math.round(avg * 10) / 10;
}

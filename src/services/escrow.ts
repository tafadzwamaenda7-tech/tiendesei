export type EscrowStatus =
  'held' | 'released' | 'refunded' | 'disputed' | 'split' | 'partial_released';

export interface EscrowTransaction {
  id: string;
  orderId: string;
  mode: string;
  payerId: string;
  payeeIds: PayeeSplit[];
  totalAmount: number;
  currency: 'USD' | 'ZiG';
  status: EscrowStatus;
  platformFee: number;
  platformFeePercent: number;
  createdAt: string;
  releasedAt?: string;
  refundedAt?: string;
}

export interface PayeeSplit {
  payeeId: string;
  payeeName: string;
  role: string;
  amount: number;
  status: 'pending' | 'released' | 'refunded';
}

export interface EscrowReleaseResult {
  success: boolean;
  transactionId: string;
  releasedAmounts: { payeeId: string; amount: number }[];
  platformFee: number;
  remainingHold: number;
}

const PLATFORM_FEES: Record<string, number> = {
  ride: 0.15,
  shop: 0.08,
  eat: 0.12,
  errands: 0.1,
  parcel: 0.1,
  business: 0.1,
};

let txCounter = 0;

function generateTxId(): string {
  txCounter++;
  return `ESC-${Date.now().toString(36).toUpperCase()}-${txCounter.toString(36).toUpperCase()}`;
}

export function createEscrow(params: {
  orderId: string;
  mode: string;
  payerId: string;
  payees: { payeeId: string; payeeName: string; role: string; amount: number }[];
  totalAmount: number;
  currency: 'USD' | 'ZiG';
  platformFeePercent?: number;
}): EscrowTransaction {
  const feePercent = params.platformFeePercent ?? PLATFORM_FEES[params.mode] ?? 0.1;
  const platformFee = Math.round(params.totalAmount * feePercent * 100) / 100;
  const netAmount = params.totalAmount - platformFee;

  const payees: PayeeSplit[] = params.payees.map((p) => ({
    payeeId: p.payeeId,
    payeeName: p.payeeName,
    role: p.role,
    amount: Math.round(p.amount * 100) / 100,
    status: 'pending' as const,
  }));

  return {
    id: generateTxId(),
    orderId: params.orderId,
    mode: params.mode,
    payerId: params.payerId,
    payeeIds: payees,
    totalAmount: params.totalAmount,
    currency: params.currency,
    status: 'held',
    platformFee,
    platformFeePercent: feePercent,
    createdAt: new Date().toISOString(),
  };
}

export function createChainEscrow(params: {
  masterOrderId: string;
  payerId: string;
  legs: { legId: string; mode: string; payeeId: string; payeeName: string; amount: number }[];
  totalAmount: number;
  currency: 'USD' | 'ZiG';
}): { masterEscrow: EscrowTransaction; legEscrows: EscrowTransaction[] } {
  const masterPayees = params.legs.map((l) => ({
    payeeId: l.payeeId,
    payeeName: l.payeeName,
    role: l.mode,
    amount: l.amount,
  }));

  const masterEscrow = createEscrow({
    orderId: params.masterOrderId,
    mode: 'business',
    payerId: params.payerId,
    payees: masterPayees,
    totalAmount: params.totalAmount,
    currency: params.currency,
  });

  const legEscrows = params.legs.map((l) =>
    createEscrow({
      orderId: l.legId,
      mode: l.mode,
      payerId: params.payerId,
      payees: [{ payeeId: l.payeeId, payeeName: l.payeeName, role: l.mode, amount: l.amount }],
      totalAmount: l.amount,
      currency: params.currency,
      platformFeePercent: PLATFORM_FEES[l.mode] ?? 0.1,
    })
  );

  return { masterEscrow, legEscrows };
}

export function releaseEscrow(
  tx: EscrowTransaction,
  mode?: string,
  confirmCompletion?: boolean
): EscrowReleaseResult {
  if (tx.status !== 'held' && !confirmCompletion) {
    return {
      success: false,
      transactionId: tx.id,
      releasedAmounts: [],
      platformFee: 0,
      remainingHold: tx.totalAmount,
    };
  }

  const releasedAmounts = tx.payeeIds.map((p) => ({
    payeeId: p.payeeId,
    amount: p.amount,
  }));

  tx.payeeIds.forEach((p) => {
    p.status = 'released';
  });
  tx.status = 'released';
  tx.releasedAt = new Date().toISOString();

  return {
    success: true,
    transactionId: tx.id,
    releasedAmounts,
    platformFee: tx.platformFee,
    remainingHold: 0,
  };
}

export function refundEscrow(
  tx: EscrowTransaction,
  reason: string
): { success: boolean; refundAmount: number; transactionId: string } {
  if (tx.status === 'released') {
    return { success: false, refundAmount: 0, transactionId: tx.id };
  }

  tx.payeeIds.forEach((p) => {
    p.status = 'refunded';
  });
  tx.status = 'refunded';
  tx.refundedAt = new Date().toISOString();

  return { success: true, refundAmount: tx.totalAmount, transactionId: tx.id };
}

export function refundEscrowPartial(
  tx: EscrowTransaction,
  refundAmount: number,
  reason: string
): { success: boolean; refundAmount: number; remainingHold: number; transactionId: string } {
  if (tx.status !== 'held') {
    return {
      success: false,
      refundAmount: 0,
      remainingHold: 0,
      transactionId: tx.id,
    };
  }

  const capped = Math.min(Math.max(refundAmount, 0), tx.totalAmount);
  tx.payeeIds.forEach((p) => {
    p.status = p.amount <= capped + 0.001 ? 'refunded' : 'pending';
  });
  tx.status = capped >= tx.totalAmount - 0.001 ? 'refunded' : 'partial_released';
  tx.refundedAt = new Date().toISOString();

  return {
    success: true,
    refundAmount: Math.round(capped * 100) / 100,
    remainingHold: Math.round((tx.totalAmount - capped) * 100) / 100,
    transactionId: tx.id,
  };
}

export function splitEscrow(
  tx: EscrowTransaction,
  splits: { payeeId: string; amount: number }[]
): EscrowTransaction {
  const remaining = tx.totalAmount - splits.reduce((s, p) => s + p.amount, 0);

  tx.payeeIds = tx.payeeIds.map((p) => {
    const split = splits.find((s) => s.payeeId === p.payeeId);
    return {
      ...p,
      amount: split?.amount ?? p.amount,
      status: split ? 'released' : 'pending',
    };
  });

  if (remaining > 0) {
    tx.payeeIds.push({
      payeeId: 'escrow_hold',
      payeeName: 'Escrow Hold',
      role: 'system',
      amount: Math.round(remaining * 100) / 100,
      status: 'pending',
    });
  }

  tx.status = 'partial_released';
  return tx;
}

export function autoReleaseAfterTimeout(
  tx: EscrowTransaction,
  timeoutHours = 2
): { shouldRelease: boolean; tx: EscrowTransaction } {
  if (tx.status !== 'held') return { shouldRelease: false, tx };
  const elapsed = Date.now() - new Date(tx.createdAt).getTime();
  if (elapsed >= timeoutHours * 60 * 60 * 1000) {
    const result = releaseEscrow(tx, undefined, true);
    return { shouldRelease: result.success, tx };
  }
  return { shouldRelease: false, tx };
}

export function disputeEscrow(tx: EscrowTransaction, reason: string): EscrowTransaction {
  tx.status = 'disputed';
  return tx;
}

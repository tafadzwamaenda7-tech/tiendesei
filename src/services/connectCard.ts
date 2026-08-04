export type CardStatus = 'active' | 'frozen' | 'cancelled' | 'expired';
export type CardProvider = 'visa' | 'mastercard' | 'ecocash';
export type TransactionType = 'payment' | 'refund' | 'topup' | 'withdrawal' | 'fee';
export type SyncStatus = 'synced' | 'pending' | 'failed';

export interface ConnectCard {
  cardId: string;
  userId: string;
  provider: CardProvider;
  last4: string;
  cardholderName: string;
  expiryMonth: number;
  expiryYear: number;
  status: CardStatus;
  dailyLimit: number;
  spentToday: number;
  monthlyLimit: number;
  spentThisMonth: number;
  isVirtual: boolean;
  linkedWalletId: string;
  createdAt: string;
  frozenAt?: string;
}

export interface CardTransaction {
  transactionId: string;
  cardId: string;
  type: TransactionType;
  amount: number;
  currency: 'USD' | 'ZiG';
  merchant: string;
  description: string;
  status: 'approved' | 'declined' | 'pending' | 'refunded';
  syncStatus: SyncStatus;
  offlineMode: boolean;
  createdAt: string;
  syncedAt?: string;
}

export interface OfflineQueue {
  queuedTransactions: CardTransaction[];
  lastSyncAt: string | null;
  pendingCount: number;
}

let cardCounter = 0;
let txCounter = 0;

function generateCardId(): string {
  cardCounter++;
  return `CC-${Date.now().toString(36).toUpperCase()}-${cardCounter}`;
}
function generateTxId(): string {
  txCounter++;
  return `CTX-${Date.now().toString(36).toUpperCase()}-${txCounter}`;
}

export function issueCard(params: {
  userId: string;
  cardholderName: string;
  provider?: CardProvider;
  isVirtual?: boolean;
  dailyLimit?: number;
  monthlyLimit?: number;
}): ConnectCard {
  const last4 = String(Math.floor(1000 + Math.random() * 9000));
  const now = new Date();
  const expiryMonth = (now.getMonth() + 1) % 12 || 12;
  const expiryYear = now.getFullYear() + 3;

  return {
    cardId: generateCardId(),
    userId: params.userId,
    provider: params.provider ?? 'visa',
    last4,
    cardholderName: params.cardholderName,
    expiryMonth,
    expiryYear,
    status: 'active',
    dailyLimit: params.dailyLimit ?? 500,
    spentToday: 0,
    monthlyLimit: params.monthlyLimit ?? 5000,
    spentThisMonth: 0,
    isVirtual: params.isVirtual ?? true,
    linkedWalletId: `wallet_${params.userId}`,
    createdAt: now.toISOString(),
  };
}

export function freezeCard(card: ConnectCard): ConnectCard {
  card.status = 'frozen';
  card.frozenAt = new Date().toISOString();
  return { ...card };
}

export function unfreezeCard(card: ConnectCard): ConnectCard {
  card.status = 'active';
  card.frozenAt = undefined;
  return { ...card };
}

export function authorizeTransaction(
  card: ConnectCard,
  params: { amount: number; merchant: string; description: string; isOffline?: boolean }
): { approved: boolean; card: ConnectCard; transaction?: CardTransaction; declineReason?: string } {
  if (card.status !== 'active')
    return { approved: false, card, declineReason: 'Card is not active' };
  if (card.spentToday + params.amount > card.dailyLimit)
    return { approved: false, card, declineReason: `Exceeds daily limit of $${card.dailyLimit}` };
  if (card.spentThisMonth + params.amount > card.monthlyLimit)
    return {
      approved: false,
      card,
      declineReason: `Exceeds monthly limit of $${card.monthlyLimit}`,
    };

  card.spentToday = Math.round((card.spentToday + params.amount) * 100) / 100;
  card.spentThisMonth = Math.round((card.spentThisMonth + params.amount) * 100) / 100;

  const transaction: CardTransaction = {
    transactionId: generateTxId(),
    cardId: card.cardId,
    type: 'payment',
    amount: params.amount,
    currency: 'USD',
    merchant: params.merchant,
    description: params.description,
    status: 'approved',
    syncStatus: params.isOffline ? 'pending' : 'synced',
    offlineMode: params.isOffline ?? false,
    createdAt: new Date().toISOString(),
  };

  return { approved: true, card: { ...card }, transaction };
}

export function processOfflineQueue(
  card: ConnectCard,
  queue: OfflineQueue
): { card: ConnectCard; queue: OfflineQueue; synced: number; failed: number } {
  let updatedCard = { ...card };
  let synced = 0;
  let failed = 0;

  queue.queuedTransactions.forEach((tx) => {
    if (tx.syncStatus !== 'pending') return;
    const result = authorizeTransaction(updatedCard, {
      amount: tx.amount,
      merchant: tx.merchant,
      description: tx.description,
    });
    if (result.approved) {
      tx.status = 'approved';
      tx.syncStatus = 'synced';
      tx.syncedAt = new Date().toISOString();
      updatedCard = result.card;
      synced++;
    } else {
      tx.status = 'declined';
      tx.syncStatus = 'failed';
      failed++;
    }
  });

  queue.lastSyncAt = new Date().toISOString();
  queue.pendingCount = 0;

  return {
    card: updatedCard,
    queue: { ...queue, queuedTransactions: [...queue.queuedTransactions] },
    synced,
    failed,
  };
}

export function addToOfflineQueue(queue: OfflineQueue, transaction: CardTransaction): OfflineQueue {
  queue.queuedTransactions.push(transaction);
  queue.pendingCount = queue.queuedTransactions.filter((tx) => tx.syncStatus === 'pending').length;
  return { ...queue };
}

export function getCardSummary(card: ConnectCard): {
  dailyPercent: number;
  monthlyPercent: number;
  isOverLimit: boolean;
} {
  return {
    dailyPercent: Math.round((card.spentToday / card.dailyLimit) * 100),
    monthlyPercent: Math.round((card.spentThisMonth / card.monthlyLimit) * 100),
    isOverLimit: card.spentToday > card.dailyLimit || card.spentThisMonth > card.monthlyLimit,
  };
}

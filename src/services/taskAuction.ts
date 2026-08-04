export type AuctionStatus = 'open' | 'accepted' | 'expired' | 'guaranteed';

export interface UrgentTaskAuction {
  taskId: string;
  title: string;
  budget: number;
  urgentMultiplier: number;
  adjustedBudget: number;
  acceptanceWindowSec: number;
  status: AuctionStatus;
  bidders: AuctionBidder[];
  createdAt: string;
  acceptedAt?: string;
  acceptedBy?: string;
  fallbackTriggered: boolean;
  guaranteeFee: number;
}

export interface AuctionBidder {
  taskerId: string;
  taskerName: string;
  rating: number;
  bidTime: number;
  accepted: boolean;
}

export interface AuctionResult {
  success: boolean;
  taskId: string;
  acceptedBidder?: AuctionBidder;
  fallbackUsed: boolean;
  timeToAcceptSec: number;
}

const URGENCY_MULTIPLIER = 1.5;
const ACCEPTANCE_WINDOW_SEC = 30;
const GUARANTEE_FEE = 5;

let auctionCounter = 0;

function generateAuctionId(): string {
  auctionCounter++;
  return `AUC-${Date.now().toString(36).toUpperCase()}-${auctionCounter}`;
}

export function createUrgentAuction(
  taskId: string,
  title: string,
  baseBudget: number
): UrgentTaskAuction {
  return {
    taskId,
    title,
    budget: baseBudget,
    urgentMultiplier: URGENCY_MULTIPLIER,
    adjustedBudget: Math.round(baseBudget * URGENCY_MULTIPLIER * 100) / 100,
    acceptanceWindowSec: ACCEPTANCE_WINDOW_SEC,
    status: 'open',
    bidders: [],
    createdAt: new Date().toISOString(),
    fallbackTriggered: false,
    guaranteeFee: GUARANTEE_FEE,
  };
}

export function submitBid(
  auction: UrgentTaskAuction,
  taskerId: string,
  taskerName: string,
  rating: number
): UrgentTaskAuction {
  const elapsed = (Date.now() - new Date(auction.createdAt).getTime()) / 1000;
  if (elapsed > auction.acceptanceWindowSec || auction.status !== 'open') {
    return auction;
  }

  const bid: AuctionBidder = {
    taskerId,
    taskerName,
    rating,
    bidTime: elapsed,
    accepted: false,
  };

  return {
    ...auction,
    bidders: [...auction.bidders, bid],
    status: 'accepted',
    acceptedAt: new Date().toISOString(),
    acceptedBy: taskerId,
  };
}

export function resolveAuction(auction: UrgentTaskAuction): AuctionResult {
  const elapsed = (Date.now() - new Date(auction.createdAt).getTime()) / 1000;
  const expired = elapsed > auction.acceptanceWindowSec;

  if (auction.status === 'accepted' && auction.bidders.length > 0) {
    const bestBid = auction.bidders.sort((a, b) => b.rating - a.rating)[0];
    return {
      success: true,
      taskId: auction.taskId,
      acceptedBidder: bestBid,
      fallbackUsed: false,
      timeToAcceptSec: Math.round(elapsed),
    };
  }

  if (expired) {
    const triggered = triggerGuaranteedResponse(auction);
    const fallbackTasker = getFallbackTasker();
    return {
      success: true,
      taskId: triggered.taskId,
      acceptedBidder: fallbackTasker,
      fallbackUsed: true,
      timeToAcceptSec: ACCEPTANCE_WINDOW_SEC,
    };
  }

  if (auction.bidders.length > 0) {
    const bestBid = auction.bidders.sort((a, b) => b.rating - a.rating)[0];
    return {
      success: true,
      taskId: auction.taskId,
      acceptedBidder: bestBid,
      fallbackUsed: false,
      timeToAcceptSec: Math.round(elapsed),
    };
  }

  return {
    success: false,
    taskId: auction.taskId,
    fallbackUsed: false,
    timeToAcceptSec: ACCEPTANCE_WINDOW_SEC,
  };
}

export interface FallbackTaskerPool {
  taskers: { id: string; name: string; rating: number }[];
}

let fallbackPool: FallbackTaskerPool = {
  taskers: [
    { id: 'fallback-001', name: 'Tiendesei Guaranteed Tasker', rating: 4.5 },
    { id: 'fallback-002', name: 'Premium Backup Tasker', rating: 4.8 },
  ],
};

export function configureFallbackPool(pool: FallbackTaskerPool): void {
  fallbackPool = pool;
}

function getFallbackTasker(): {
  taskerId: string;
  taskerName: string;
  rating: number;
  bidTime: number;
  accepted: boolean;
} {
  const best = fallbackPool.taskers.sort((a, b) => b.rating - a.rating)[0];
  return {
    taskerId: best.id,
    taskerName: best.name,
    rating: best.rating,
    bidTime: ACCEPTANCE_WINDOW_SEC,
    accepted: true,
  };
}

export function triggerGuaranteedResponse(auction: UrgentTaskAuction): UrgentTaskAuction {
  return {
    ...auction,
    status: 'guaranteed',
    fallbackTriggered: true,
    adjustedBudget: auction.adjustedBudget + GUARANTEE_FEE,
  };
}

export function getAuctionTimeRemaining(auction: UrgentTaskAuction): number {
  const elapsed = (Date.now() - new Date(auction.createdAt).getTime()) / 1000;
  return Math.max(0, auction.acceptanceWindowSec - elapsed);
}

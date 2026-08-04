export type DriverTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
export type ChallengeType = 'rides' | 'earnings' | 'rating' | 'hours' | 'referrals' | 'streak';
export type ChallengeStatus = 'active' | 'completed' | 'expired' | 'claimed';
export type AchievementType = 'milestone' | 'consistency' | 'quality' | 'referral' | 'special';

export interface DriverProfile {
  driverId: string;
  name: string;
  tier: DriverTier;
  xp: number;
  xpToNextTier: number;
  totalRides: number;
  totalEarnings: number;
  rating: number;
  streakDays: number;
  badges: DriverBadge[];
  joinedAt: string;
  completedChallenges: number;
  referralCount: number;
}

export interface DriverBadge {
  badgeId: string;
  type: AchievementType;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
  xpReward: number;
}

export interface Challenge {
  challengeId: string;
  type: ChallengeType;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardXp: number;
  rewardCash: number;
  deadline: string;
  status: ChallengeStatus;
  completedAt?: string;
}

export interface DriverLeaderboardEntry {
  rank: number;
  driverId: string;
  name: string;
  avatar: string;
  xp: number;
  tier: DriverTier;
  ridesThisWeek: number;
  earningsThisWeek: number;
  rating: number;
}

const TIER_THRESHOLDS: Record<DriverTier, number> = {
  bronze: 0,
  silver: 500,
  gold: 1500,
  platinum: 4000,
  diamond: 10000,
};
const TIER_BENEFITS: Record<
  DriverTier,
  { feeReduction: number; priorityAccess: boolean; supportLevel: string; withdrawalFee: number }
> = {
  bronze: { feeReduction: 0, priorityAccess: false, supportLevel: 'standard', withdrawalFee: 0.5 },
  silver: {
    feeReduction: 0.05,
    priorityAccess: false,
    supportLevel: 'standard',
    withdrawalFee: 0.25,
  },
  gold: { feeReduction: 0.1, priorityAccess: true, supportLevel: 'priority', withdrawalFee: 0 },
  platinum: {
    feeReduction: 0.15,
    priorityAccess: true,
    supportLevel: 'dedicated',
    withdrawalFee: 0,
  },
  diamond: { feeReduction: 0.2, priorityAccess: true, supportLevel: 'vip', withdrawalFee: 0 },
};

let challengeCounter = 0;
let badgeCounter = 0;

function generateChallengeId(): string {
  challengeCounter++;
  return `CH-${Date.now().toString(36).toUpperCase()}-${challengeCounter}`;
}
function generateBadgeId(): string {
  badgeCounter++;
  return `BG-${Date.now().toString(36).toUpperCase()}-${badgeCounter}`;
}

export function getTier(xp: number): {
  tier: DriverTier;
  xpToNext: number;
  progressPercent: number;
} {
  const tiers: DriverTier[] = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (xp >= TIER_THRESHOLDS[tiers[i]]) {
      const nextTier = tiers[i + 1];
      const currentThreshold = TIER_THRESHOLDS[tiers[i]];
      const nextThreshold = nextTier ? TIER_THRESHOLDS[nextTier] : currentThreshold;
      const xpToNext = nextTier ? nextThreshold - xp : 0;
      const progressPercent = nextTier
        ? Math.round(((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100)
        : 100;
      return {
        tier: tiers[i],
        xpToNext: Math.max(0, xpToNext),
        progressPercent: Math.min(100, progressPercent),
      };
    }
  }
  return { tier: 'bronze', xpToNext: TIER_THRESHOLDS.silver, progressPercent: 0 };
}

export function getTierBenefits(tier: DriverTier): {
  feeReduction: number;
  priorityAccess: boolean;
  supportLevel: string;
  withdrawalFee: number;
} {
  return TIER_BENEFITS[tier];
}

export function calculateXpForRide(
  distanceKm: number,
  rating: number,
  surgeMultiplier: number,
  peakHour: boolean
): number {
  let xp = Math.round(distanceKm * 2 + rating * 5);
  if (surgeMultiplier > 1.5) xp = Math.round(xp * 1.2);
  if (peakHour) xp = Math.round(xp * 1.3);
  return xp;
}

export function createChallenge(params: {
  type: ChallengeType;
  title: string;
  description: string;
  target: number;
  rewardXp: number;
  rewardCash: number;
  durationDays: number;
}): Challenge {
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + params.durationDays);
  return {
    challengeId: generateChallengeId(),
    type: params.type,
    title: params.title,
    description: params.description,
    target: params.target,
    progress: 0,
    rewardXp: params.rewardXp,
    rewardCash: params.rewardCash,
    deadline: deadline.toISOString(),
    status: 'active',
  };
}

export function updateChallengeProgress(challenge: Challenge, increment: number): Challenge {
  challenge.progress = Math.min(challenge.target, challenge.progress + increment);
  if (challenge.progress >= challenge.target && challenge.status === 'active') {
    challenge.status = 'completed';
  }
  return { ...challenge };
}

export function claimChallengeReward(challenge: Challenge): {
  xpAwarded: number;
  cashAwarded: number;
} {
  if (challenge.status !== 'completed') return { xpAwarded: 0, cashAwarded: 0 };
  challenge.status = 'claimed';
  challenge.completedAt = new Date().toISOString();
  return { xpAwarded: challenge.rewardXp, cashAwarded: challenge.rewardCash };
}

export function awardBadge(
  driver: DriverProfile,
  params: {
    type: AchievementType;
    name: string;
    description: string;
    icon: string;
    xpReward: number;
  }
): DriverBadge {
  const badge: DriverBadge = {
    badgeId: generateBadgeId(),
    type: params.type,
    name: params.name,
    description: params.description,
    icon: params.icon,
    unlockedAt: new Date().toISOString(),
    xpReward: params.xpReward,
  };
  driver.badges.push(badge);
  driver.xp += params.xpReward;
  return badge;
}

export function generateDailyChallenges(driver: DriverProfile): Challenge[] {
  const challenges: Challenge[] = [];
  const today = new Date();

  challenges.push(
    createChallenge({
      type: 'rides',
      title: '5 Rides Today',
      description: 'Complete 5 rides to earn bonus XP and cash',
      target: 5,
      rewardXp: 100,
      rewardCash: 5,
      durationDays: 1,
    })
  );

  challenges.push(
    createChallenge({
      type: 'earnings',
      title: `Earn $${(driver.totalEarnings * 0.05 + 20).toFixed(0)} Today`,
      description: 'Reach the daily earnings target',
      target: Math.round(driver.totalEarnings * 0.05 + 20),
      rewardXp: 75,
      rewardCash: 3,
      durationDays: 1,
    })
  );

  if (driver.streakDays >= 3) {
    challenges.push(
      createChallenge({
        type: 'streak',
        title: `${driver.streakDays + 1}-Day Streak`,
        description: 'Complete at least 1 ride to maintain your streak',
        target: 1,
        rewardXp: 50 + driver.streakDays * 10,
        rewardCash: 0,
        durationDays: 1,
      })
    );
  }

  return challenges;
}

export function buildLeaderboard(drivers: DriverLeaderboardEntry[]): DriverLeaderboardEntry[] {
  return drivers.sort((a, b) => b.xp - a.xp).map((d, i) => ({ ...d, rank: i + 1 }));
}

export function getNextMilestone(driver: DriverProfile): {
  ridesToNext: number;
  earningsToNext: number;
  xpToNext: number;
} {
  const tierInfo = getTier(driver.xp);
  return {
    ridesToNext: driver.totalRides > 0 ? 10 - (driver.totalRides % 10) : 10,
    earningsToNext: 100 - (driver.totalEarnings % 100),
    xpToNext: tierInfo.xpToNext,
  };
}

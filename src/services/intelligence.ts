export interface UserInsight {
  category: string;
  insight: string;
  confidence: number;
  actionable: boolean;
  recommendation?: string;
  severity: 'info' | 'warning' | 'alert';
}

export interface SpendingTrend {
  period: string;
  totalSpent: number;
  modeBreakdown: Record<string, number>;
  avgPerDay: number;
  changeFromPrevious: number;
}

export interface Recommendation {
  id: string;
  type: 'savings' | 'mode_switch' | 'timing' | 'provider' | 'bundle';
  title: string;
  description: string;
  potentialSavings: number;
  priority: number;
}

export interface UserProfile {
  totalSpent30d: number;
  modeSpend30d: Record<string, number>;
  orderCount30d: number;
  avgRatingGiven: number;
  preferredTimes: string[];
  preferredProviders: string[];
  mostUsedMode: string;
  accountAgeDays: number;
  disputeCount: number;
}

function getMostUsedMode(modeSpend: Record<string, number>): string {
  return Object.entries(modeSpend).sort(([, a], [, b]) => b - a)[0]?.[0] ?? 'ride';
}

function getPreferredTimes(orders: { hour: number }[]): string[] {
  const hourCounts: Record<number, number> = {};
  orders.forEach((o) => {
    hourCounts[o.hour] = (hourCounts[o.hour] || 0) + 1;
  });
  const sorted = Object.entries(hourCounts).sort(([, a], [, b]) => b - a);
  return sorted.slice(0, 2).map(([h]) => {
    const hour = parseInt(h);
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    if (hour < 21) return 'Evening';
    return 'Night';
  });
}

export function analyzeUserBehavior(profile: UserProfile): UserInsight[] {
  const insights: UserInsight[] = [];
  const mode = getMostUsedMode(profile.modeSpend30d);

  if (profile.totalSpent30d > 1000) {
    insights.push({
      category: 'spending',
      insight: `You spent $${profile.totalSpent30d.toFixed(0)} in the last 30 days (avg $${(profile.totalSpent30d / 30).toFixed(2)}/day)`,
      confidence: 0.9,
      actionable: true,
      recommendation:
        profile.totalSpent30d > 2000 ? 'Consider setting a monthly budget cap' : undefined,
      severity: profile.totalSpent30d > 2000 ? 'warning' : 'info',
    });
  }

  if (profile.disputeCount > 0) {
    insights.push({
      category: 'disputes',
      insight: `You had ${profile.disputeCount} dispute(s) this month`,
      confidence: 1,
      actionable: true,
      recommendation:
        profile.disputeCount > 2 ? 'Try choosing providers with ratings above 4.5' : undefined,
      severity: profile.disputeCount > 2 ? 'alert' : 'warning',
    });
  }

  if (profile.mostUsedMode !== mode) {
    insights.push({
      category: 'mode_preference',
      insight: `Your most-used service is ${mode}`,
      confidence: 0.85,
      actionable: false,
      severity: 'info',
    });
  }

  const times = getPreferredTimes([]);
  if (times.length > 0) {
    insights.push({
      category: 'timing',
      insight: `You tend to order most during ${times.join(' & ')}`,
      confidence: 0.7,
      actionable: true,
      recommendation: 'Ordering during off-peak hours could save 10-15% on surge pricing',
      severity: 'info',
    });
  }

  if (profile.totalSpent30d > 500 && profile.avgRatingGiven > 4.5) {
    insights.push({
      category: 'loyalty',
      insight: 'You consistently rate providers highly — you may qualify for loyalty discounts',
      confidence: 0.6,
      actionable: true,
      recommendation: 'Check your notifications for loyalty program invitations',
      severity: 'info',
    });
  }

  return insights;
}

export function generateRecommendations(profile: UserProfile): Recommendation[] {
  const recs: Recommendation[] = [];
  const primaryMode = getMostUsedMode(profile.modeSpend30d);
  let idCounter = 0;

  const modeCostRank: Record<string, number> = {
    ride: 3,
    eat: 4,
    shop: 2,
    errands: 1,
    business: 5,
  };
  const cheapestMode = Object.entries(modeCostRank).sort(([, a], [, b]) => a - b)[0][0];

  if (primaryMode !== cheapestMode && profile.modeSpend30d[primaryMode] > 200) {
    recs.push({
      id: `rec_${idCounter++}`,
      type: 'mode_switch',
      title: 'Try Errands for deliveries',
      description: `You spend $${profile.modeSpend30d[primaryMode].toFixed(0)} on ${primaryMode}. Using errands for simple deliveries could save up to 30%.`,
      potentialSavings: Math.round(profile.modeSpend30d[primaryMode] * 0.15),
      priority: 8,
    });
  }

  if (profile.preferredProviders.length > 0) {
    recs.push({
      id: `rec_${idCounter++}`,
      type: 'provider',
      title: 'Stick with your top providers',
      description: `You've used ${profile.preferredProviders[profile.preferredProviders.length - 1]} ${profile.preferredProviders.length} times. Favorites often offer better service.`,
      potentialSavings: 5,
      priority: 5,
    });
  }

  if (profile.totalSpent30d > 300) {
    recs.push({
      id: `rec_${idCounter++}`,
      type: 'savings',
      title: 'Enable auto top-up',
      description: 'Set up wallet auto-top-up to earn 2% cashback on every transaction.',
      potentialSavings: Math.round(profile.totalSpent30d * 0.02),
      priority: 7,
    });
  }

  if (profile.modeSpend30d.ride && profile.modeSpend30d.eat) {
    recs.push({
      id: `rec_${idCounter++}`,
      type: 'bundle',
      title: 'Social Combo Bundle (Ride + Eat)',
      description:
        'Combine a ride to a restaurant with your food order — save $3 on delivery fees.',
      potentialSavings: 3,
      priority: 4,
    });
  }

  return recs.sort((a, b) => b.priority - a.priority);
}

export function calculateModeTrend(
  profile: UserProfile
): { mode: string; trend: 'up' | 'down' | 'stable'; changePercent: number }[] {
  return Object.entries(profile.modeSpend30d).map(([mode, amount]) => {
    const avg = amount / 30;
    const trend = avg > 10 ? ('up' as const) : avg > 3 ? ('stable' as const) : ('down' as const);
    return {
      mode,
      trend,
      changePercent: Math.round((amount / (profile.totalSpent30d || 1)) * 100),
    };
  });
}

export function getSmartSuggestions(
  query: string,
  history: string[]
): { suggestion: string; confidence: number; action: string }[] {
  const q = query.toLowerCase();
  const suggestions: { suggestion: string; confidence: number; action: string }[] = [];

  if (q.includes('ride') || q.includes('car') || q.includes('go to')) {
    suggestions.push({
      suggestion: 'Book a ride to your saved addresses',
      confidence: 0.9,
      action: '/ride',
    });
    suggestions.push({
      suggestion: 'Check your ride history for quick rebook',
      confidence: 0.7,
      action: '/ride',
    });
  }
  if (q.includes('food') || q.includes('eat') || q.includes('hungry') || q.includes('restaurant')) {
    suggestions.push({
      suggestion: 'Order from your favorite restaurants',
      confidence: 0.9,
      action: '/eat',
    });
    suggestions.push({
      suggestion: 'Check BiteSight for trending dishes',
      confidence: 0.8,
      action: '/eat',
    });
  }
  if (q.includes('shop') || q.includes('buy') || q.includes('product') || q.includes('groceries')) {
    suggestions.push({
      suggestion: 'Browse products across all merchants',
      confidence: 0.9,
      action: '/shop',
    });
    suggestions.push({
      suggestion: 'Use the UCP global cart for multi-merchant shopping',
      confidence: 0.8,
      action: '/ucp/global-cart',
    });
  }
  if (
    q.includes('delivery') ||
    q.includes('parcel') ||
    q.includes('send') ||
    q.includes('errand')
  ) {
    suggestions.push({
      suggestion: 'Post a task for delivery or pickup',
      confidence: 0.85,
      action: '/errands',
    });
  }
  if (q.includes('wallet') || q.includes('money') || q.includes('balance') || q.includes('top')) {
    suggestions.push({
      suggestion: 'Check your wallet balance or add money',
      confidence: 0.9,
      action: '/wallet',
    });
    suggestions.push({
      suggestion: 'Use Float for instant micro-credit',
      confidence: 0.8,
      action: '/wallet/float',
    });
  }
  if (
    q.includes('bundle') ||
    q.includes('combo') ||
    q.includes('multi') ||
    q.includes('orchestrate')
  ) {
    suggestions.push({
      suggestion: 'Explore multi-service bundles (Ride+Eat, Shop+Delivery)',
      confidence: 0.85,
      action: '/orchestrate',
    });
  }
  if (q.includes('saving') || q.includes('goal') || q.includes('save')) {
    suggestions.push({
      suggestion: 'Set up a savings goal for your next purchase',
      confidence: 0.9,
      action: '/savings',
    });
  }
  if (q.includes('help') || q.includes('support') || q.includes('issue') || q.includes('problem')) {
    suggestions.push({
      suggestion: 'Contact support or check your open tickets',
      confidence: 0.9,
      action: '/provider/support-dashboard',
    });
  }
  if (q.includes('diaspora') || q.includes('send home') || q.includes('remittance')) {
    suggestions.push({
      suggestion: 'Use diaspora services for remittance and bill pay',
      confidence: 0.85,
      action: '/diaspora',
    });
  }
  if (history.length > 0) {
    suggestions.push({
      suggestion: `Continue from your last order: ${history[0]}`,
      confidence: 0.6,
      action: '/(tabs)/orders',
    });
  }

  return suggestions.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
}

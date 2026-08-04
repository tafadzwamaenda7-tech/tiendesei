import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import {
  analyzeUserBehavior,
  generateRecommendations,
  calculateModeTrend,
  getSmartSuggestions,
  UserProfile,
} from '../../src/services/intelligence';

const MOCK_PROFILE: UserProfile = {
  totalSpent30d: 1845,
  modeSpend30d: { ride: 320, eat: 240, shop: 890, errands: 145, business: 250 },
  orderCount30d: 42,
  avgRatingGiven: 4.7,
  preferredTimes: ['Evening', 'Afternoon'],
  preferredProviders: ['OK Zimbabwe', 'Chicken Inn', 'Tinashe M.', 'ZESA'],
  mostUsedMode: 'shop',
  accountAgeDays: 365,
  disputeCount: 1,
};

const SEVERITY_COLORS: Record<string, string> = {
  info: Colors.info,
  warning: Colors.warning,
  alert: Colors.error,
};

const TREND_COLORS: Record<string, string> = {
  up: Colors.success,
  down: Colors.error,
  stable: Colors.textTertiary,
};

export default function IntelligenceScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [query, setQuery] = useState('');

  const insights = useMemo(() => analyzeUserBehavior(MOCK_PROFILE), []);
  const recommendations = useMemo(() => generateRecommendations(MOCK_PROFILE), []);
  const trends = useMemo(() => calculateModeTrend(MOCK_PROFILE), []);

  const suggestions = useMemo(
    () => (query.trim().length > 0 ? getSmartSuggestions(query, ["Nando's Order #2041"]) : []),
    [query]
  );

  const handleSuggestionAction = (action: string) => {
    router.push(action as any);
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Data Intelligence</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={['#1E293B', '#334155']} style={s.hero}>
          <Icon name="analytics" size={28} color={Colors.white} />
          <View style={s.heroText}>
            <Text style={s.heroTitle}>User Intelligence</Text>
            <Text style={s.heroSub}>AI-powered behavior analysis & smart suggestions</Text>
          </View>
        </LinearGradient>

        <View style={s.searchCard}>
          <Icon name="search" size={16} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Ask anything: 'where can I save money?'"
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={setQuery}
          />
        </View>

        {suggestions.length > 0 && (
          <View style={s.card}>
            <Text style={s.cardTitle}>Smart Suggestions</Text>
            {suggestions.map((sug, i) => (
              <TouchableOpacity
                key={i}
                style={s.suggestionRow}
                activeOpacity={0.7}
                onPress={() => handleSuggestionAction(sug.action)}
              >
                <View style={[s.suggestionScore, { width: `${sug.confidence * 100}%` }]} />
                <Text style={s.suggestionText}>{sug.suggestion}</Text>
                <Text style={s.suggestionConf}>{Math.round(sug.confidence * 100)}%</Text>
                <Icon name="arrow-forward" size={14} color={Colors.primary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={s.card}>
          <Text style={s.cardTitle}>Spend Trends</Text>
          <View style={s.trendSummary}>
            <Text style={s.trendTotal}>${MOCK_PROFILE.totalSpent30d.toLocaleString()}</Text>
            <Text style={s.trendLabel}>spent in last 30 days</Text>
          </View>
          <View style={s.trendBars}>
            {trends.map((t) => {
              const maxVal = Math.max(...trends.map((x) => x.changePercent), 50);
              return (
                <View key={t.mode} style={s.trendRow}>
                  <Text style={s.trendModeLabel}>{t.mode}</Text>
                  <View style={s.trendBarTrack}>
                    <View
                      style={[
                        s.trendBarFill,
                        {
                          width: `${(t.changePercent / maxVal) * 100}%`,
                          backgroundColor: TREND_COLORS[t.trend],
                        },
                      ]}
                    />
                  </View>
                  <View style={[s.trendDot, { backgroundColor: TREND_COLORS[t.trend] }]} />
                </View>
              );
            })}
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Insights ({insights.length})</Text>
          {insights.map((ins, i) => (
            <View
              key={i}
              style={[s.insightCard, { borderLeftColor: SEVERITY_COLORS[ins.severity] }]}
            >
              <View style={s.insightHeader}>
                <View
                  style={[
                    s.insightBadge,
                    { backgroundColor: SEVERITY_COLORS[ins.severity] + '20' },
                  ]}
                >
                  <Icon
                    name={
                      ins.severity === 'alert'
                        ? 'warning'
                        : ins.severity === 'warning'
                          ? 'alert-circle'
                          : 'information-circle'
                    }
                    size={14}
                    color={SEVERITY_COLORS[ins.severity]}
                  />
                  <Text style={[s.insightBadgeText, { color: SEVERITY_COLORS[ins.severity] }]}>
                    {ins.severity}
                  </Text>
                </View>
                <Text style={s.insightConf}>{Math.round(ins.confidence * 100)}% confidence</Text>
              </View>
              <Text style={s.insightText}>{ins.insight}</Text>
              {ins.recommendation && (
                <View style={s.insightRec}>
                  <Icon name="bulb" size={14} color={Colors.warning} />
                  <Text style={s.insightRecText}>{ins.recommendation}</Text>
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Recommendations ({recommendations.length})</Text>
          {recommendations.map((rec) => (
            <View key={rec.id} style={s.recCard}>
              <View style={s.recTop}>
                <View
                  style={[
                    s.recTypeBadge,
                    {
                      backgroundColor:
                        rec.type === 'savings'
                          ? Colors.success + '20'
                          : rec.type === 'bundle'
                            ? SemanticColors.shopLight
                            : Colors.infoLight,
                    },
                  ]}
                >
                  <Icon
                    name={
                      rec.type === 'savings'
                        ? 'cash'
                        : rec.type === 'bundle'
                          ? 'git-network'
                          : rec.type === 'mode_switch'
                            ? 'swap-horizontal'
                            : 'person'
                    }
                    size={14}
                    color={
                      rec.type === 'savings'
                        ? Colors.success
                        : rec.type === 'bundle'
                          ? SemanticColors.shop
                          : Colors.info
                    }
                  />
                </View>
                <View style={s.recInfo}>
                  <Text style={s.recTitle}>{rec.title}</Text>
                  <Text style={s.recDesc}>{rec.description}</Text>
                </View>
              </View>
              <View style={s.recBottom}>
                <View style={s.recSavings}>
                  <Icon name="trending-down" size={12} color={Colors.success} />
                  <Text style={s.recSavingsText}>Save ${rec.potentialSavings}</Text>
                </View>
                <View style={s.recPriority}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <View
                      key={i}
                      style={[
                        s.priorityDot,
                        {
                          backgroundColor:
                            i < Math.ceil(rec.priority / 2) ? Colors.primary : Colors.border,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    marginTop: Spacing.m,
    ...Shadow.md,
  },
  heroText: { flex: 1 },
  heroTitle: { ...Typography.headline, fontWeight: '700', color: Colors.white },
  heroSub: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  searchInput: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
    paddingVertical: Spacing.ms,
    marginLeft: Spacing.s,
    minHeight: 48,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },

  /* Smart Suggestions */
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  suggestionScore: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: Colors.primary + '10',
    borderRadius: 2,
  },
  suggestionText: { flex: 1, ...Typography.subhead, color: Colors.textPrimary },
  suggestionConf: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
  },

  /* Spend Trends */
  trendSummary: {
    alignItems: 'center',
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.s,
  },
  trendTotal: { fontSize: 32, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5 },
  trendLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },
  trendBars: { gap: Spacing.s },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  trendModeLabel: {
    width: 60,
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  trendBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  trendBarFill: { height: '100%', borderRadius: 4 },
  trendDot: { width: 8, height: 8, borderRadius: 4 },

  /* Insights */
  insightCard: {
    borderLeftWidth: 3,
    paddingLeft: Spacing.ms,
    marginBottom: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xxs,
  },
  insightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  insightBadgeText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  insightConf: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  insightText: { ...Typography.subhead, color: Colors.textPrimary },
  insightRec: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xs,
    backgroundColor: Colors.warningLight,
    padding: Spacing.s,
    borderRadius: BorderRadius.s,
  },
  insightRecText: {
    ...Typography.caption2,
    color: Colors.warning,
    flex: 1,
    textTransform: 'none',
    letterSpacing: 0,
  },

  /* Recommendations */
  recCard: {
    paddingVertical: Spacing.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  recTop: { flexDirection: 'row', gap: Spacing.ms },
  recTypeBadge: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recInfo: { flex: 1 },
  recTitle: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  recDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  recBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.s,
    paddingLeft: 32 + Spacing.ms,
  },
  recSavings: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  recSavingsText: {
    ...Typography.caption2,
    color: Colors.success,
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
  },
  recPriority: { flexDirection: 'row', gap: 3 },
  priorityDot: { width: 6, height: 6, borderRadius: 3 },
});

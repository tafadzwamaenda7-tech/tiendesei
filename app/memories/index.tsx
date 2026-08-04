import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { createMemoryLaneEntry, createSurpriseMoment } from '../../src/services/prdServices';
import Colors, { SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { StatusBadge } from '../../src/components/Badge';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const MEMORY_ICONS: Record<string, string> = {
  first_ride: 'car',
  first_order: 'receipt',
  milestone: 'medal',
  anniversary: 'gift',
  favorite: 'heart',
  year_in_review: 'stats-chart',
};

const SURPRISE_ICONS: Record<string, string> = {
  free_delivery: 'car',
  discount_code: 'pricetag',
  free_upgrade: 'arrow-up',
  free_snack: 'cafe',
  cashback: 'cash',
  confetti: 'color-palette',
};

export default function MemoryLaneScreen() {
  const safeBack = useSafeBack();
  const { user, memoryLane, surpriseMoments, addMemoryLaneEntry, addSurpriseMoment, activeVibe } =
    useApp();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'memories' | 'surprises'>('memories');
  const [showSurpriseModal, setShowSurpriseModal] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={100} height={24} borderRadius={12} />
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={s.scrollContent}>
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonLoader
              key={i}
              height={80}
              borderRadius={12}
              style={{ marginBottom: Spacing.s, marginHorizontal: Spacing.m }}
            />
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Memory Lane</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={s.tabContainer}>
        <TouchableOpacity
          style={[s.tab, activeTab === 'memories' && s.tabActive]}
          onPress={() => setActiveTab('memories')}
          activeOpacity={0.7}
        >
          <Text style={[s.tabText, activeTab === 'memories' && s.tabTextActive]}>Memories</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, activeTab === 'surprises' && s.tabActive]}
          onPress={() => setActiveTab('surprises')}
          activeOpacity={0.7}
        >
          <Text style={[s.tabText, activeTab === 'surprises' && s.tabTextActive]}>Surprises</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'memories' &&
          (memoryLane.length === 0 ? (
            <View style={s.emptyState}>
              <Icon name="heart" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No memories yet</Text>
              <Text style={s.emptyText}>
                Your favorite moments will appear here as you use Tiendesei.
              </Text>
            </View>
          ) : (
            <View style={s.list}>
              {memoryLane.map((m) => (
                <View key={m.id} style={s.memoryCard}>
                  <View style={s.memoryHeader}>
                    <View style={[s.memoryIconWrap, { backgroundColor: Colors.primarySurface }]}>
                      <Icon
                        name={MEMORY_ICONS[m.type] ?? 'heart'}
                        size={20}
                        color={Colors.primary}
                      />
                    </View>
                    <View style={s.memoryInfo}>
                      <Text style={s.memoryType}>{m.type.replace('_', ' ').toUpperCase()}</Text>
                      <Text style={s.memoryDesc}>{m.description}</Text>
                    </View>
                    <Text style={s.memoryDate}>
                      {new Date(m.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ))}

        {activeTab === 'surprises' && (
          <View style={s.list}>
            {surpriseMoments.length === 0 ? (
              <View style={s.emptyState}>
                <Icon name="gift" size={48} color={Colors.textTertiary} />
                <Text style={s.emptyTitle}>No surprises yet</Text>
                <Text style={s.emptyText}>Check back later for surprise rewards!</Text>
              </View>
            ) : (
              surpriseMoments.map((m) => (
                <View key={m.id} style={s.surpriseCard}>
                  <View style={s.surpriseHeader}>
                    <View style={[s.surpriseIconWrap, { backgroundColor: Colors.successLight }]}>
                      <Icon
                        name={SURPRISE_ICONS[m.type] ?? 'gift'}
                        size={20}
                        color={Colors.success}
                      />
                    </View>
                    <View style={s.surpriseInfo}>
                      <Text style={s.surpriseType}>{m.type.replace('_', ' ').toUpperCase()}</Text>
                      <Text style={s.surpriseDesc}>{m.description}</Text>
                      <Text style={s.surpriseValue}>${m.valueUsd} value</Text>
                    </View>
                    <StatusBadge status={m.claimed ? 'redeemed' : 'active'} />
                  </View>
                  {!m.claimed && (
                    <Button
                      title="Claim Now"
                      variant="secondary"
                      size="small"
                      onPress={() => {
                        const entry = createMemoryLaneEntry(
                          user.id,
                          'milestone',
                          `Claimed: ${m.description}`,
                          new Date().toISOString(),
                          m.type
                        );
                        addMemoryLaneEntry(entry);
                        addSurpriseMoment({ ...m, claimed: true });
                      }}
                    />
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: Spacing.s },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { ...Typography.subhead, color: Colors.textTertiary },
  tabTextActive: { color: Colors.primary, fontWeight: '600' },

  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  list: { paddingHorizontal: Spacing.m, gap: Spacing.s, marginTop: Spacing.m },

  memoryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  memoryHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  memoryIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memoryInfo: { flex: 1 },
  memoryType: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  memoryDesc: { ...Typography.subhead, color: Colors.textPrimary, marginTop: Spacing.xxxs },
  memoryDate: { ...Typography.caption1, color: Colors.textTertiary },

  surpriseCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
  },
  surpriseHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  surpriseIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surpriseInfo: { flex: 1 },
  surpriseType: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  surpriseDesc: { ...Typography.subhead, color: Colors.textPrimary, marginTop: Spacing.xxxs },
  surpriseValue: {
    ...Typography.caption1,
    color: Colors.success,
    marginTop: Spacing.xxxs,
    fontWeight: '600',
  },

  emptyState: { alignItems: 'center', padding: Spacing.xl, marginTop: Spacing.xl },
  emptyTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.m,
    fontWeight: '600',
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
  },
});

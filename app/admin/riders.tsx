import { useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { mockRiders } from '../../src/data/mockData';
import { RiderLocation } from '../../src/types';
import { haptics } from '../../src/utils/haptics';

type FilterTab = 'all' | 'available' | 'busy' | 'offline';

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  available: { bg: Colors.successMuted, text: Colors.success, label: 'Available' },
  busy: { bg: Colors.warningMuted, text: Colors.warning, label: 'Busy' },
  offline: { bg: Colors.surfaceSecondary, text: '#64748B', label: 'Offline' },
};

export default function AdminRidersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const filteredRiders =
    activeTab === 'all' ? mockRiders : mockRiders.filter((r) => r.status === activeTab);

  const riderCounts = {
    all: mockRiders.length,
    available: mockRiders.filter((r) => r.status === 'available').length,
    busy: mockRiders.filter((r) => r.status === 'busy').length,
    offline: mockRiders.filter((r) => r.status === 'offline').length,
  };

  const handleToggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={120} height={20} />
          <SkeletonLoader width={60} height={24} borderRadius={12} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 8,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
          ))}
        </View>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rider Fleet</Text>
        <View style={styles.headerRight}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>Live</Text>
          </View>
        </View>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.success }]}>
          <Text style={styles.summaryNumber}>{riderCounts.available}</Text>
          <Text style={styles.summaryLabel}>Available</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.warning }]}>
          <Text style={styles.summaryNumber}>{riderCounts.busy}</Text>
          <Text style={styles.summaryLabel}>Busy</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.textTertiary }]}>
          <Text style={styles.summaryNumber}>{riderCounts.offline}</Text>
          <Text style={styles.summaryLabel}>Offline</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: Colors.primary }]}>
          <Text style={styles.summaryNumber}>{riderCounts.all}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
      </View>

      {/* Simulated Map */}
      <View style={styles.mapContainer}>
        <View style={styles.mapBackground}>
          {mockRiders.map((rider) => {
            const x = ((rider.longitude - 31.02) / 0.04) * 100;
            const y = ((rider.latitude + 17.835) / 0.03) * 100;
            const dotColor =
              rider.status === 'available'
                ? Colors.success
                : rider.status === 'busy'
                  ? Colors.warning
                  : Colors.textTertiary;
            return (
              <View
                key={rider.id}
                style={[
                  styles.riderDot,
                  {
                    left: `${Math.min(Math.max(x, 5), 90)}%`,
                    top: `${Math.min(Math.max(y, 5), 90)}%`,
                    backgroundColor: dotColor,
                  },
                  rider.status === 'available' && styles.pulsingDot,
                ]}
              />
            );
          })}
          <View style={styles.mapOverlay}>
            <Icon name="location" size={16} color="rgba(255,255,255,0.5)" />
            <Text style={styles.mapText}>Harare Region</Text>
          </View>
        </View>
      </View>

      {/* Filter Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
        {(['all', 'available', 'busy', 'offline'] as FilterTab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => {
              haptics.selection();
              setActiveTab(tab);
            }}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            accessibilityLabel={`Filter riders by ${tab}`}
            accessibilityRole="button"
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)} ({riderCounts[tab]})
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Rider List */}
      <ScrollView
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {filteredRiders.map((rider) => {
          const statusStyle = STATUS_COLORS[rider.status];
          const isExpanded = expandedId === rider.id;

          return (
            <TouchableOpacity
              key={rider.id}
              onPress={() => handleToggleExpand(rider.id)}
              activeOpacity={0.7}
              style={[styles.riderCard, isExpanded && styles.riderCardExpanded]}
              accessibilityLabel={`Rider ${rider.name}, ${statusStyle.label}`}
              accessibilityRole="button"
            >
              <View style={styles.riderRow}>
                <View style={[styles.riderAvatar, { backgroundColor: statusStyle.bg }]}>
                  <Text style={[styles.riderInitial, { color: statusStyle.text }]}>
                    {rider.name.charAt(0)}
                  </Text>
                </View>
                <View style={styles.riderInfo}>
                  <Text style={styles.riderName}>{rider.name}</Text>
                  <Text style={styles.riderMeta}>
                    {rider.currentOrderId ? `Order: ${rider.currentOrderId}` : 'No active order'}
                    {rider.speed > 0 ? ` | ${rider.speed} km/h` : ''}
                  </Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                  <Text style={[styles.statusText, { color: statusStyle.text }]}>
                    {statusStyle.label}
                  </Text>
                </View>
                <Icon
                  name={isExpanded ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={Colors.textTertiary}
                />
              </View>

              {isExpanded && (
                <View style={styles.expandedContent}>
                  <View style={styles.detailRow}>
                    <Icon name="navigate" size={16} color={Colors.textSecondary} />
                    <Text style={styles.detailLabel}>Heading:</Text>
                    <Text style={styles.detailValue}>{rider.heading}deg</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="speedometer" size={16} color={Colors.textSecondary} />
                    <Text style={styles.detailLabel}>Speed:</Text>
                    <Text style={styles.detailValue}>{rider.speed} km/h</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="time" size={16} color={Colors.textSecondary} />
                    <Text style={styles.detailLabel}>Last Update:</Text>
                    <Text style={styles.detailValue}>{rider.lastUpdate}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Icon name="location" size={16} color={Colors.textSecondary} />
                    <Text style={styles.detailLabel}>Position:</Text>
                    <Text style={styles.detailValue}>
                      {rider.latitude.toFixed(4)}, {rider.longitude.toFixed(4)}
                    </Text>
                  </View>
                  {rider.currentOrderId && (
                    <View style={styles.detailRow}>
                      <Icon name="receipt" size={16} color={Colors.textSecondary} />
                      <Text style={styles.detailLabel}>Current Order:</Text>
                      <Text style={[styles.detailValue, { color: Colors.primary }]}>
                        {rider.currentOrderId}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { ...Typography.h3, flex: 1, marginLeft: Spacing.s },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { ...Typography.caption, color: Colors.success },

  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    gap: Spacing.s,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderLeftWidth: 3,
    ...Shadow.xs,
  },
  summaryNumber: { ...Typography.h3, color: Colors.textPrimary },
  summaryLabel: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },

  mapContainer: { paddingHorizontal: Spacing.l, marginBottom: Spacing.m },
  mapBackground: {
    height: 180,
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.m,
    position: 'relative',
    overflow: 'hidden',
  },
  riderDot: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  pulsingDot: {
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  },
  mapOverlay: {
    position: 'absolute',
    bottom: Spacing.s,
    left: Spacing.s,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mapText: { color: 'rgba(255,255,255,0.5)', ...Typography.caption },

  tabContainer: { paddingHorizontal: Spacing.l, marginBottom: Spacing.m },
  tab: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surface,
    marginRight: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: { backgroundColor: Colors.textPrimary, borderColor: Colors.textPrimary },
  tabText: { ...Typography.bodySmall, color: Colors.textSecondary },
  tabTextActive: { color: Colors.textInverse, fontWeight: '600' },

  listContainer: { flex: 1, paddingHorizontal: Spacing.l },
  riderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  riderCardExpanded: { borderColor: Colors.primary },
  riderRow: { flexDirection: 'row', alignItems: 'center' },
  riderAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  riderInitial: { ...Typography.body, fontWeight: '700' },
  riderInfo: { flex: 1, marginLeft: Spacing.m },
  riderName: { ...Typography.body, fontWeight: '600' },
  riderMeta: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: Spacing.m, paddingVertical: 4, borderRadius: BorderRadius.xl },
  statusText: { ...Typography.caption, fontWeight: '600' },

  expandedContent: {
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.s,
  },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  detailLabel: { ...Typography.bodySmall, color: Colors.textSecondary, width: 90 },
  detailValue: { ...Typography.bodySmall, color: Colors.textPrimary, fontWeight: '500' },
});

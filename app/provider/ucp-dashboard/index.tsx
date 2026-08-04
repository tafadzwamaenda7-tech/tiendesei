import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';

type UCPTab = 'overview' | 'merchants' | 'products' | 'sync';

interface UCPMerchantData {
  id: string;
  name: string;
  type: 'formal' | 'informal' | 'vendor';
  phone: string;
  rating: number;
  totalOrders: number;
  catalogItems: number;
  isVerified: boolean;
  lastSync: string;
  status: 'active' | 'paused' | 'error';
}

const MERCHANTS: UCPMerchantData[] = [
  {
    id: 'm-001',
    name: 'OK Zimbabwe',
    type: 'formal',
    phone: '+263 77 123 4567',
    rating: 4.5,
    totalOrders: 1250,
    catalogItems: 3400,
    isVerified: true,
    lastSync: '2 min ago',
    status: 'active',
  },
  {
    id: 'm-002',
    name: 'TM Pick n Pay',
    type: 'formal',
    phone: '+263 78 234 5678',
    rating: 4.3,
    totalOrders: 980,
    catalogItems: 2800,
    isVerified: true,
    lastSync: '5 min ago',
    status: 'active',
  },
  {
    id: 'm-003',
    name: 'Spar Zimbabwe',
    type: 'formal',
    phone: '+263 71 345 6789',
    rating: 4.4,
    totalOrders: 720,
    catalogItems: 2100,
    isVerified: true,
    lastSync: '10 min ago',
    status: 'active',
  },
  {
    id: 'm-004',
    name: 'Mbare Fresh Produce',
    type: 'informal',
    phone: '+263 77 456 7890',
    rating: 4.7,
    totalOrders: 340,
    catalogItems: 85,
    isVerified: false,
    lastSync: '1 hour ago',
    status: 'active',
  },
  {
    id: 'm-005',
    name: "Nomsa's Kitchen",
    type: 'vendor',
    phone: '+263 78 567 8901',
    rating: 4.9,
    totalOrders: 210,
    catalogItems: 25,
    isVerified: true,
    lastSync: '3 hours ago',
    status: 'paused',
  },
  {
    id: 'm-006',
    name: "John's Electronics",
    type: 'vendor',
    phone: '+263 71 678 9012',
    rating: 4.2,
    totalOrders: 95,
    catalogItems: 45,
    isVerified: false,
    lastSync: '1 day ago',
    status: 'error',
  },
];

const SYNC_ERRORS = [
  {
    merchant: 'm-006',
    name: "John's Electronics",
    error: 'Product feed sync failed — invalid SKU format',
    time: 'Jul 29, 08:00',
  },
  {
    merchant: 'm-003',
    name: 'Spar Zimbabwe',
    error: 'Price mismatch detected for 12 items',
    time: 'Jul 28, 16:00',
  },
];

export default function UCPDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<UCPTab>('overview');

  const totalProducts = MERCHANTS.reduce((s, m) => s + m.catalogItems, 0);
  const totalOrders = MERCHANTS.reduce((s, m) => s + m.totalOrders, 0);
  const activeMerchants = MERCHANTS.filter((m) => m.status === 'active').length;
  const errorCount = SYNC_ERRORS.length;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>UCP Dashboard</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="refresh" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statValue}>{MERCHANTS.length}</Text>
          <Text style={s.statLabel}>Merchants</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.success }]}>{activeMerchants}</Text>
          <Text style={s.statLabel}>Active</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>{totalProducts.toLocaleString()}</Text>
          <Text style={s.statLabel}>Products</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: errorCount > 0 ? Colors.error : Colors.success }]}>
            {errorCount}
          </Text>
          <Text style={s.statLabel}>Errors</Text>
        </View>
      </View>

      <View style={s.tabRow}>
        {(['overview', 'merchants', 'products', 'sync'] as UCPTab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Icon
              name={
                tab === 'overview'
                  ? 'stats-chart'
                  : tab === 'merchants'
                    ? 'storefront'
                    : tab === 'products'
                      ? 'cube'
                      : 'sync'
              }
              size={14}
              color={activeTab === tab ? Colors.white : Colors.textSecondary}
            />
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'overview' && (
          <>
            <View style={s.insightCard}>
              <Text style={s.insightTitle}>Platform Health</Text>
              <View style={s.insightRow}>
                <View style={s.insightItem}>
                  <Text style={s.insightValue}>{totalOrders.toLocaleString()}</Text>
                  <Text style={s.insightLabel}>Total Orders</Text>
                </View>
                <View style={s.insightItem}>
                  <Text style={s.insightValue}>$320K</Text>
                  <Text style={s.insightLabel}>GMV</Text>
                </View>
                <View style={s.insightItem}>
                  <Text style={s.insightValue}>4.5</Text>
                  <Text style={s.insightLabel}>Avg Rating</Text>
                </View>
              </View>
            </View>

            <View style={s.insightCard}>
              <Text style={s.insightTitle}>Sync Status</Text>
              {SYNC_ERRORS.length > 0 ? (
                SYNC_ERRORS.map((err, i) => (
                  <View key={i} style={s.errorRow}>
                    <View style={s.errorDot} />
                    <View style={s.errorInfo}>
                      <Text style={s.errorMerchant}>{err.name}</Text>
                      <Text style={s.errorDesc}>{err.error}</Text>
                    </View>
                    <Text style={s.errorTime}>{err.time}</Text>
                  </View>
                ))
              ) : (
                <View style={s.allGood}>
                  <Icon name="checkmark-circle" size={18} color={Colors.success} />
                  <Text style={s.allGoodText}>All merchants synced</Text>
                </View>
              )}
            </View>

            <View style={s.merchantList}>
              <Text style={s.listTitle}>Connected Merchants</Text>
              {MERCHANTS.map((m) => (
                <TouchableOpacity key={m.id} style={s.merchantRow} activeOpacity={0.7}>
                  <View
                    style={[
                      s.merchantIcon,
                      {
                        backgroundColor:
                          m.type === 'formal'
                            ? SemanticColors.shopLight
                            : m.type === 'informal'
                              ? SemanticColors.errandsLight
                              : SemanticColors.eatLight,
                      },
                    ]}
                  >
                    <Icon
                      name="storefront"
                      size={18}
                      color={
                        m.type === 'formal'
                          ? SemanticColors.shop
                          : m.type === 'informal'
                            ? SemanticColors.errands
                            : SemanticColors.eat
                      }
                    />
                  </View>
                  <View style={s.merchantInfo}>
                    <Text style={s.merchantName}>{m.name}</Text>
                    <Text style={s.merchantMeta}>
                      {m.catalogItems} items · {m.totalOrders} orders
                    </Text>
                  </View>
                  <View
                    style={[
                      s.merchantStatus,
                      {
                        backgroundColor:
                          m.status === 'active'
                            ? Colors.successLight
                            : m.status === 'paused'
                              ? SemanticColors.eatLight
                              : Colors.errorLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.merchantStatusText,
                        {
                          color:
                            m.status === 'active'
                              ? Colors.success
                              : m.status === 'paused'
                                ? SemanticColors.eat
                                : Colors.error,
                        },
                      ]}
                    >
                      {m.status}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {activeTab === 'merchants' && (
          <View style={s.merchantList}>
            {MERCHANTS.map((m) => (
              <TouchableOpacity key={m.id} style={s.merchantCard} activeOpacity={0.7}>
                <View style={s.merchantTop}>
                  <View
                    style={[
                      s.merchantIconLg,
                      {
                        backgroundColor:
                          m.type === 'formal'
                            ? SemanticColors.shopLight
                            : m.type === 'informal'
                              ? SemanticColors.errandsLight
                              : SemanticColors.eatLight,
                      },
                    ]}
                  >
                    <Icon
                      name="storefront"
                      size={22}
                      color={
                        m.type === 'formal'
                          ? SemanticColors.shop
                          : m.type === 'informal'
                            ? SemanticColors.errands
                            : SemanticColors.eat
                      }
                    />
                  </View>
                  <View style={s.merchantInfo}>
                    <Text style={s.merchantName}>{m.name}</Text>
                    <Text style={s.merchantType}>
                      {m.type} {m.isVerified ? '✓ Verified' : 'Unverified'}
                    </Text>
                  </View>
                  <View style={[s.ratingBadge, { backgroundColor: Colors.starLight }]}>
                    <Icon name="star" size={12} color={Colors.star} />
                    <Text style={s.ratingText}>{m.rating}</Text>
                  </View>
                </View>
                <View style={s.merchantBottom}>
                  <Text style={s.merchantDetail}>{m.phone}</Text>
                  <Text style={s.merchantDetail}>Last sync: {m.lastSync}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {activeTab === 'products' && (
          <View style={s.insightCard}>
            <Text style={s.insightTitle}>Catalog Overview</Text>
            {MERCHANTS.map((m) => (
              <View key={m.id} style={s.catalogRow}>
                <Text style={s.catalogMerchant}>{m.name}</Text>
                <View style={s.catalogBar}>
                  <View
                    style={[
                      s.catalogFill,
                      { width: `${Math.min(100, (m.catalogItems / 3500) * 100)}%` },
                    ]}
                  />
                </View>
                <Text style={s.catalogCount}>{m.catalogItems}</Text>
              </View>
            ))}
            <View style={s.catalogTotal}>
              <Text style={s.catalogTotalLabel}>Total Products</Text>
              <Text style={s.catalogTotalValue}>{totalProducts.toLocaleString()}</Text>
            </View>
          </View>
        )}

        {activeTab === 'sync' && (
          <>
            <View style={s.insightCard}>
              <Text style={s.insightTitle}>Sync Log</Text>
              {SYNC_ERRORS.map((err, i) => (
                <View key={i} style={s.syncEntry}>
                  <View style={s.syncEntryLeft}>
                    <Icon name="close-circle" size={18} color={Colors.error} />
                    <View style={s.syncEntryInfo}>
                      <Text style={s.syncEntryMerchant}>{err.name}</Text>
                      <Text style={s.syncEntryError}>{err.error}</Text>
                    </View>
                  </View>
                  <Text style={s.syncEntryTime}>{err.time}</Text>
                </View>
              ))}
            </View>
            <View style={s.insightCard}>
              <Text style={s.insightTitle}>Manual Actions</Text>
              <TouchableOpacity style={s.actionBtn}>
                <Icon name="sync" size={16} color={SemanticColors.errands} />
                <Text style={s.actionBtnText}>Sync All Merchants</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.actionBtn}>
                <Icon name="refresh" size={16} color={SemanticColors.errands} />
                <Text style={s.actionBtnText}>Refresh Product Feeds</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.actionBtn}>
                <Icon name="download" size={16} color={SemanticColors.errands} />
                <Text style={s.actionBtnText}>Export Catalog Report</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    gap: Spacing.s,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statValue: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  statLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: SemanticColors.shop },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  insightCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    marginBottom: Spacing.m,
  },
  insightTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  insightRow: { flexDirection: 'row', justifyContent: 'space-around' },
  insightItem: { alignItems: 'center' },
  insightValue: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  insightLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  errorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
    marginRight: Spacing.s,
  },
  errorInfo: { flex: 1 },
  errorMerchant: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  errorDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  errorTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  allGood: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.s,
  },
  allGoodText: { ...Typography.subhead, color: Colors.success },
  merchantList: {},
  listTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  merchantIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantInfo: { flex: 1, marginLeft: Spacing.s },
  merchantName: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  merchantMeta: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  merchantStatus: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  merchantStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  merchantCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  merchantTop: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  merchantIconLg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantType: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'capitalize',
    letterSpacing: 0,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  ratingText: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.star,
    textTransform: 'none',
    letterSpacing: 0,
  },
  merchantBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  merchantDetail: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  catalogRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  catalogMerchant: { width: 110, ...Typography.caption1, color: Colors.textPrimary },
  catalogBar: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.full,
    marginHorizontal: Spacing.s,
  },
  catalogFill: {
    height: '100%',
    backgroundColor: SemanticColors.shop,
    borderRadius: BorderRadius.full,
  },
  catalogCount: {
    width: 40,
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'right',
    textTransform: 'none',
    letterSpacing: 0,
  },
  catalogTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.s,
    marginTop: Spacing.s,
  },
  catalogTotalLabel: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  catalogTotalValue: { ...Typography.subhead, fontWeight: '800', color: SemanticColors.shop },
  syncEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  syncEntryLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  syncEntryInfo: { flex: 1 },
  syncEntryMerchant: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  syncEntryError: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  syncEntryTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    marginBottom: Spacing.s,
  },
  actionBtnText: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.errands },
});

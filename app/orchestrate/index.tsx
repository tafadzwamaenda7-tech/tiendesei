import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Modal,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import {
  CHAIN_DEFINITIONS,
  createChainOrder,
  getReadyLegs,
  getMasterProgress,
  CrossModeMasterOrder,
  CrossModeLeg,
  ChainDefinition,
} from '../../src/services/orchestrator';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;

const MODE_COLORS: Record<string, string> = {
  ride: SemanticColors.ride,
  shop: SemanticColors.shop,
  eat: SemanticColors.eat,
  errands: SemanticColors.errands,
  business: '#2E7D32',
  bills: '#D97706',
};

function ChainCard({ chain, onStart }: { chain: ChainDefinition; onStart: () => void }) {
  return (
    <View style={s.chainCard}>
      <Text style={s.chainName}>{chain.name}</Text>
      <Text style={s.chainSteps}>{chain.steps.length} steps</Text>
      <View style={s.stepList}>
        {chain.steps.map((step, i) => (
          <View key={i} style={s.stepRow}>
            <View
              style={[s.stepDot, { backgroundColor: MODE_COLORS[step.legType] || '#6B7280' }]}
            />
            <Text style={s.stepDesc}>{step.description}</Text>
            <View style={s.stepTrigger}>
              <Icon
                name={step.trigger === 'automatic' ? 'flash' : 'hand-left'}
                size={12}
                color={Colors.textTertiary}
              />
              <Text style={s.triggerLabel}>{step.trigger}</Text>
            </View>
            {step.estimatedAmount > 0 && <Text style={s.stepAmount}>${step.estimatedAmount}</Text>}
          </View>
        ))}
      </View>
      <TouchableOpacity style={s.startBtn} onPress={onStart} activeOpacity={0.85}>
        <Text style={s.startBtnText}>Start Chain</Text>
      </TouchableOpacity>
    </View>
  );
}

function MasterOrderCard({ order }: { order: any }) {
  const progress = getMasterProgress(order);

  return (
    <View style={s.masterCard}>
      <View style={s.masterHeader}>
        <Text style={s.masterId}>{order.masterId}</Text>
        <View
          style={[
            s.statusBadge,
            {
              backgroundColor:
                order.status === 'completed'
                  ? Colors.successLight
                  : order.status === 'cancelled'
                    ? Colors.errorLight
                    : Colors.warningLight,
            },
          ]}
        >
          <Text
            style={[
              s.statusText,
              {
                color:
                  order.status === 'completed'
                    ? Colors.success
                    : order.status === 'cancelled'
                      ? Colors.error
                      : Colors.warning,
              },
            ]}
          >
            {order.status.replace('_', ' ')}
          </Text>
        </View>
      </View>
      <View style={s.progressRow}>
        <View style={s.progressBarTrack}>
          <View style={[s.progressBarFill, { width: `${progress.percent}%` }]} />
        </View>
        <Text style={s.progressText}>
          {progress.completed}/{progress.total} legs
        </Text>
      </View>
      {order.legs.map((leg: any) => {
        const color = MODE_COLORS[leg.type] || '#6B7280';
        return (
          <View key={leg.legId} style={s.legRow}>
            <View style={[s.legDot, { backgroundColor: color }]} />
            <View style={s.legInfo}>
              <Text style={s.legDesc}>{leg.description}</Text>
              <Text style={s.legStatus}>{leg.status.replace('_', ' ')}</Text>
            </View>
            <Text style={s.legAmount}>${leg.amount.toFixed(2)}</Text>
          </View>
        );
      })}
      {order.legs.length > 0 && (
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>Total</Text>
          <Text style={s.totalAmount}>${order.totalAmount.toFixed(2)}</Text>
        </View>
      )}
    </View>
  );
}

export default function OrchestrateScreen() {
  const router = useRouter();
  const { user, masterOrders, addMasterOrder, walletBalance } = useApp();
  const [activeTab, setActiveTab] = useState<'chains' | 'active'>('chains');

  const handleStartChain = useCallback(
    (chainId: string) => {
      haptics.impact('medium');
      const order = createChainOrder(user.id, chainId, 'wallet');
      if (order) {
        addMasterOrder(order as any);
        haptics.notification('success');
        Alert.alert('Chain Started', `${order.masterId} created with ${order.legs.length} legs.`);
      }
    },
    [user.id, addMasterOrder]
  );

  const activeOrders = masterOrders.filter(
    (o) => o.status === 'active' || (o.status as string) === 'partially_completed'
  );

  return (
    <SafeAreaView style={s.root}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Combined Workflows</Text>
        <TouchableOpacity style={s.walletBtn} onPress={() => router.push('/wallet')}>
          <Icon name="wallet" size={14} color={Colors.primary} />
          <Text style={s.walletText}>${(walletBalance?.usd ?? 45).toFixed(2)}</Text>
        </TouchableOpacity>
      </View>

      <View style={s.tabRow}>
        {(['chains', 'active'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => {
              setActiveTab(tab);
              haptics.selection();
            }}
          >
            <Text style={[s.tabLabel, activeTab === tab && s.tabLabelActive]}>
              {tab === 'chains' ? 'Available Chains' : `Active (${activeOrders.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {activeTab === 'chains' ? (
          <>
            <Text style={s.sectionNote}>
              Cross-mode workflows that chain multiple services together automatically. Trigger them
              to start executing each leg.
            </Text>
            {Object.values(CHAIN_DEFINITIONS).map((chain) => (
              <ChainCard key={chain.id} chain={chain} onStart={() => handleStartChain(chain.id)} />
            ))}
          </>
        ) : (
          <>
            {activeOrders.length === 0 && masterOrders.length === 0 && (
              <View style={s.emptyState}>
                <Icon name="layers" size={48} color={Colors.textTertiary} />
                <Text style={s.emptyTitle}>No combined workflows yet</Text>
                <Text style={s.emptySub}>Start a chain from the Available Chains tab</Text>
              </View>
            )}
            {activeOrders.length === 0 && masterOrders.length > 0 && (
              <View style={s.emptyState}>
                <Icon name="checkmark-circle" size={48} color={Colors.success} />
                <Text style={s.emptyTitle}>All workflows completed</Text>
                <Text style={s.emptySub}>View completed orders in your history</Text>
              </View>
            )}
            {activeOrders.map((o) => (
              <MasterOrderCard key={o.masterId} order={o} />
            ))}
            {masterOrders
              .filter((o) => o.status === 'completed' || o.status === 'cancelled')
              .map((o) => (
                <MasterOrderCard key={o.masterId} order={o as any} />
              ))}
          </>
        )}
        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const MODE_ICONS: Record<string, string> = {
  ride: 'car',
  shop: 'bag-handle',
  eat: 'restaurant',
  errands: 'clipboard-list',
  business: 'briefcase',
  bills: 'cash',
};

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  walletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  walletText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: PAD,
    marginBottom: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: 3,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: BorderRadius.s },
  tabActive: { backgroundColor: Colors.surface, ...Shadow.xs },
  tabLabel: { fontSize: 13, fontWeight: '600', color: Colors.textTertiary },
  tabLabelActive: { color: Colors.textPrimary },
  scroll: { paddingHorizontal: PAD },
  sectionNote: {
    fontSize: 12,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
    lineHeight: 18,
  },
  chainCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  chainName: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  chainSteps: { fontSize: 12, color: Colors.textTertiary, marginTop: 2 },
  stepList: { marginTop: Spacing.s, gap: 8 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepDesc: { flex: 1, fontSize: 12, fontWeight: '500', color: Colors.textPrimary },
  stepTrigger: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  triggerLabel: { fontSize: 9, color: Colors.textTertiary },
  stepAmount: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  startBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.s,
  },
  startBtnText: { color: Colors.white, fontSize: 15, fontWeight: '700' },
  masterCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
  },
  masterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  masterId: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  statusBadge: {
    paddingHorizontal: 10,
    height: 24,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.s },
  progressBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surfaceSecondary,
  },
  progressBarFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.primary },
  progressText: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary },
  legRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  legDot: { width: 8, height: 8, borderRadius: 4 },
  legInfo: { flex: 1 },
  legDesc: { fontSize: 12, fontWeight: '500', color: Colors.textPrimary },
  legStatus: { fontSize: 10, color: Colors.textTertiary, marginTop: 1 },
  legAmount: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.s,
    marginTop: Spacing.xs,
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  totalAmount: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginTop: Spacing.m },
  emptySub: { fontSize: 13, color: Colors.textTertiary, marginTop: 6 },
});

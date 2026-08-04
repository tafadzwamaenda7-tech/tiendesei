import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import Colors from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { StatusBadge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

import { MasterOrder, MasterOrderLeg, MasterOrderStatus, Mode } from '../../src/types';

const MODE_COLORS: Record<string, string> = {
  ride: '#00695C',
  shop: '#004D40',
  eat: '#4CAF50',
  errands: '#00897B',
};

const MOCK_MASTER_ORDERS: MasterOrder[] = [
  {
    masterId: 'MO-1001',
    userId: 'u1',
    legs: [
      {
        legId: 'L-1',
        type: 'shop',
        providerId: 'p1',
        providerName: 'OK Zimbabwe',
        description: 'Groceries (x8 items)',
        amount: 45.5,
        status: 'completed',
        created_at: '2026-07-28T10:00:00Z',
        completed_at: '2026-07-28T10:30:00Z',
      },
      {
        legId: 'L-2',
        type: 'ride',
        providerId: 'd1',
        providerName: 'Tinashe M.',
        description: 'Home → Shop → Home',
        amount: 12.0,
        status: 'completed',
        created_at: '2026-07-28T10:00:00Z',
        completed_at: '2026-07-28T11:00:00Z',
      },
    ],
    totalAmount: 57.5,
    status: 'completed',
    escrowHold: 0,
    paymentMethod: 'Ecocash',
    created_at: '2026-07-28T10:00:00Z',
    updated_at: '2026-07-28T11:00:00Z',
  },
  {
    masterId: 'MO-1002',
    userId: 'u1',
    legs: [
      {
        legId: 'L-3',
        type: 'eat',
        providerId: 'r1',
        providerName: "Nando's",
        description: 'Full Chicken + Chips',
        amount: 18.0,
        status: 'completed',
        created_at: '2026-07-28T18:00:00Z',
        completed_at: '2026-07-28T18:25:00Z',
      },
      {
        legId: 'L-4',
        type: 'ride',
        providerId: 'd2',
        providerName: 'Tendai R.',
        description: 'Restaurant → Home',
        amount: 5.0,
        status: 'completed',
        created_at: '2026-07-28T18:00:00Z',
        completed_at: '2026-07-28T18:30:00Z',
      },
    ],
    totalAmount: 23.0,
    status: 'completed',
    escrowHold: 0,
    paymentMethod: 'InnBucks',
    created_at: '2026-07-28T18:00:00Z',
    updated_at: '2026-07-28T18:30:00Z',
  },
  {
    masterId: 'MO-1003',
    userId: 'u1',
    legs: [
      {
        legId: 'L-5',
        type: 'errands',
        providerId: 't1',
        providerName: 'Tanaka E.',
        description: 'Pick up dry cleaning + deliver',
        amount: 15.0,
        status: 'in_progress',
        created_at: '2026-07-28T14:00:00Z',
      },
      {
        legId: 'L-6',
        type: 'ride',
        providerId: 'd3',
        providerName: 'Waiting...',
        description: 'Tasker transport (dynamic)',
        amount: 8.0,
        status: 'pending',
        created_at: '2026-07-28T14:00:00Z',
      },
    ],
    totalAmount: 23.0,
    status: 'active',
    escrowHold: 23.0,
    paymentMethod: 'Ecocash',
    created_at: '2026-07-28T14:00:00Z',
    updated_at: '2026-07-28T14:30:00Z',
  },
];

function getModeIcon(type: Mode): string {
  const map: Record<string, string> = {
    ride: 'car',
    shop: 'cart',
    eat: 'restaurant',
    errands: 'run',
  };
  return map[type] || 'ellipse';
}

export default function MasterOrderScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [orders] = useState(MOCK_MASTER_ORDERS);
  const [filter, setFilter] = useState<MasterOrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<MasterOrder | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader height={30} width="40%" style={{ marginBottom: 16 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);
  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Cross-Mode Orchestration</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={s.banner}>
          <Icon name="git-network" size={20} color={Colors.primary} />
          <Text style={s.bannerText}>Single checkout across Ride + Shop + Eat + Errands</Text>
        </View>

        <View style={s.filterRow}>
          {(['all', 'active', 'completed', 'cancelled'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[s.filterChip, filter === f && s.filterChipActive]}
              onPress={() => setFilter(f)}
              activeOpacity={0.7}
            >
              <Text style={[s.filterChipText, filter === f && s.filterChipTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
          {filtered.length === 0 && (
            <View style={s.empty}>
              <Icon name="document-text-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyText}>No orders found</Text>
            </View>
          )}

          {filtered.map((order) => (
            <TouchableOpacity
              key={order.masterId}
              style={s.orderCard}
              onPress={() => setSelectedOrder(order)}
              activeOpacity={0.7}
            >
              <View style={s.orderHeader}>
                <Text style={s.orderId}>{order.masterId}</Text>
                <StatusBadge
                  status={
                    order.status === 'active'
                      ? 'active'
                      : order.status === 'completed'
                        ? 'completed'
                        : 'inactive'
                  }
                />
              </View>
              <Text style={s.orderDate}>
                {new Date(order.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
              <View style={s.escrowRow}>
                <Icon name="shield-checkmark" size={14} color={Colors.info} />
                <Text style={s.escrowText}>Escrow: ${order.escrowHold.toFixed(2)}</Text>
              </View>
              {order.legs.map((leg) => (
                <View key={leg.legId} style={s.legRow}>
                  <View style={[s.legBadge, { backgroundColor: MODE_COLORS[leg.type] + '20' }]}>
                    <Icon name={getModeIcon(leg.type)} size={14} color={MODE_COLORS[leg.type]} />
                  </View>
                  <View style={s.legInfo}>
                    <Text style={s.legProvider}>{leg.providerName}</Text>
                    <Text style={s.legDesc}>{leg.description}</Text>
                  </View>
                  <Text style={s.legAmount}>${leg.amount.toFixed(2)}</Text>
                  <View
                    style={[
                      s.legStatus,
                      {
                        backgroundColor:
                          leg.status === 'completed'
                            ? Colors.successLight
                            : leg.status === 'in_progress'
                              ? Colors.infoLight
                              : Colors.surfaceSecondary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.legStatusText,
                        {
                          color:
                            leg.status === 'completed'
                              ? Colors.success
                              : leg.status === 'in_progress'
                                ? Colors.info
                                : Colors.textTertiary,
                        },
                      ]}
                    >
                      {leg.status === 'in_progress'
                        ? '...'
                        : leg.status === 'completed'
                          ? '\u2713'
                          : '\u25CB'}
                    </Text>
                  </View>
                </View>
              ))}
              <View style={s.totalRow}>
                <Text style={s.totalLabel}>Total</Text>
                <Text style={s.totalAmount}>${order.totalAmount.toFixed(2)}</Text>
              </View>
              <Text style={s.paymentMethod}>via {order.paymentMethod}</Text>
            </TouchableOpacity>
          ))}
          <View style={{ height: Spacing.xxl }} />
        </ScrollView>

        <Modal visible={!!selectedOrder} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              {selectedOrder && (
                <>
                  <View style={s.modalHeader}>
                    <TouchableOpacity onPress={() => setSelectedOrder(null)} activeOpacity={0.7}>
                      <Icon name="close" size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={s.modalTitle}>{selectedOrder.masterId}</Text>
                    <StatusBadge
                      status={
                        selectedOrder.status === 'active'
                          ? 'active'
                          : selectedOrder.status === 'completed'
                            ? 'completed'
                            : 'inactive'
                      }
                    />
                  </View>
                  <ScrollView contentContainerStyle={s.modalBody}>
                    <View style={s.escrowCard}>
                      <Icon name="shield-checkmark" size={24} color={Colors.info} />
                      <View>
                        <Text style={s.escrowCardLabel}>Escrow Protection</Text>
                        <Text style={s.escrowCardAmount}>
                          ${selectedOrder.escrowHold.toFixed(2)} held
                        </Text>
                        <Text style={s.escrowCardDesc}>Funds released per completed leg</Text>
                      </View>
                    </View>
                    <Text style={s.modalSection}>Legs ({selectedOrder.legs.length})</Text>
                    {selectedOrder.legs.map((leg) => (
                      <View key={leg.legId} style={s.legDetailCard}>
                        <View style={s.legDetailHeader}>
                          <View
                            style={[
                              s.legBadgeLg,
                              { backgroundColor: MODE_COLORS[leg.type] + '20' },
                            ]}
                          >
                            <Icon
                              name={getModeIcon(leg.type)}
                              size={20}
                              color={MODE_COLORS[leg.type]}
                            />
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={s.legDetailType}>{leg.type.toUpperCase()}</Text>
                            <Text style={s.legDetailProvider}>{leg.providerName}</Text>
                          </View>
                          <Text style={s.legDetailAmount}>${leg.amount.toFixed(2)}</Text>
                        </View>
                        <Text style={s.legDetailDesc}>{leg.description}</Text>
                        <View style={s.legDetailMeta}>
                          <StatusBadge
                            status={
                              leg.status === 'completed'
                                ? 'completed'
                                : leg.status === 'in_progress'
                                  ? 'active'
                                  : 'inactive'
                            }
                          />
                          <Text style={s.legDetailDate}>
                            {new Date(leg.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Text>
                        </View>
                        {leg.completed_at && (
                          <Text style={s.legDetailCompleted}>
                            Completed:{' '}
                            {new Date(leg.completed_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Text>
                        )}
                      </View>
                    ))}
                    <View style={s.modalTotal}>
                      <Text style={s.modalTotalLabel}>Grand Total</Text>
                      <Text style={s.modalTotalAmount}>
                        ${selectedOrder.totalAmount.toFixed(2)}
                      </Text>
                    </View>
                    <Button
                      title="Track All Legs"
                      variant="primary"
                      onPress={() => setSelectedOrder(null)}
                    />
                  </ScrollView>
                </>
              )}
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySurface,
    padding: Spacing.s,
    marginHorizontal: Spacing.ml,
    marginTop: Spacing.s,
    borderRadius: BorderRadius.m,
    gap: Spacing.s,
  },
  bannerText: { ...Typography.caption1, color: Colors.primary, flex: 1 },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
  },
  filterChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  filterChipActive: { backgroundColor: Colors.primary },
  filterChipText: { ...Typography.caption1, color: Colors.textTertiary },
  filterChipTextActive: { color: Colors.white, fontWeight: '600' },
  scrollContent: { padding: Spacing.ml, paddingBottom: Spacing.xxl },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxxl, gap: Spacing.s },
  emptyText: { ...Typography.subhead, color: Colors.textTertiary },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxs,
  },
  orderId: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  orderDate: { ...Typography.caption2, color: Colors.textTertiary, marginBottom: Spacing.s },
  escrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginBottom: Spacing.s,
  },
  escrowText: { ...Typography.caption2, color: Colors.info },
  legRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.s,
  },
  legBadge: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legInfo: { flex: 1 },
  legProvider: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '500' },
  legDesc: { ...Typography.caption2, color: Colors.textTertiary },
  legAmount: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  legStatus: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legStatusText: { fontSize: 12, fontWeight: '700' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.s,
    borderTopWidth: 2,
    borderTopColor: Colors.border,
    marginTop: Spacing.s,
  },
  totalLabel: { ...Typography.callout, color: Colors.textTertiary },
  totalAmount: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '700' },
  paymentMethod: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxs },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '85%',
    paddingBottom: Spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { ...Typography.title3, color: Colors.textPrimary, flex: 1, marginLeft: Spacing.s },
  modalBody: { padding: Spacing.ml },
  escrowCard: {
    flexDirection: 'row',
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    gap: Spacing.s,
  },
  escrowCardLabel: { ...Typography.callout, color: Colors.info, fontWeight: '600' },
  escrowCardAmount: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '700' },
  escrowCardDesc: { ...Typography.caption2, color: Colors.textTertiary },
  modalSection: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.ms },
  legDetailCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  legDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  legBadgeLg: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legDetailType: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  legDetailProvider: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '500' },
  legDetailAmount: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '700' },
  legDetailDesc: { ...Typography.callout, color: Colors.textPrimary, marginBottom: Spacing.s },
  legDetailMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  legDetailDate: { ...Typography.caption2, color: Colors.textTertiary },
  legDetailCompleted: { ...Typography.caption2, color: Colors.success, marginTop: Spacing.xxs },
  modalTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    borderTopWidth: 2,
    borderTopColor: Colors.border,
    marginTop: Spacing.m,
    marginBottom: Spacing.l,
  },
  modalTotalLabel: { ...Typography.headline, color: Colors.textTertiary },
  modalTotalAmount: { ...Typography.title1, color: Colors.textPrimary, fontWeight: '700' },
});

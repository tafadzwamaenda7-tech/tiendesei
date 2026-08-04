import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import type { RideReceipt } from '../../src/store/AppContext';

const MOCK_RECEIPT: RideReceipt = {
  rideId: 'RIDE-4829',
  baseFare: 3.5,
  distanceCharge: 2.8,
  timeCharge: 1.2,
  tolls: 0,
  insurance: 0.5,
  tip: 2.0,
  promo: -0.85,
  surge: 0,
  subtotal: 9.15,
  tax: 1.37,
  total: 10.52,
  paymentMethod: 'Wallet',
  billingType: 'wallet',
};

const MOCK_RIDE = {
  pickup: '123 Main St, Harare',
  dropoff: '456 High St, Harare',
  date: 'Jul 20, 2026',
  time: '14:35',
  driver: 'Tinashe M.',
  distanceKm: 8.7,
  durationMin: 18,
};

function formatCurrency(value: number): string {
  if (value < 0) return `-$${Math.abs(value).toFixed(2)}`;
  return `$${value.toFixed(2)}`;
}

export default function RideReceiptScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { lastReceipt, activeRide } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const receipt = lastReceipt ?? MOCK_RECEIPT;
  const ride = activeRide
    ? {
        pickup: activeRide.pickup,
        dropoff: activeRide.dropoff,
        date: new Date(activeRide.createdAt).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        time: new Date(activeRide.createdAt).toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        driver: activeRide.driver?.name ?? 'N/A',
        distanceKm: activeRide.distanceKm,
        durationMin: Math.round(activeRide.etaSeconds / 60),
      }
    : MOCK_RIDE;

  const escrowDriver = receipt.subtotal * 0.8;
  const escrowPlatform = receipt.subtotal * 0.15;
  const escrowInsurance = receipt.subtotal * 0.05;

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <View style={s.scrollContent}>
          <SkeletonLoader height={140} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={200} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={160} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={60} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={60} borderRadius={8} style={{ marginBottom: Spacing.m }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Trip Receipt</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Ride Summary */}
        <View style={s.card}>
          <Text style={s.rideId}>{receipt.rideId}</Text>

          <View style={s.routeSection}>
            <View style={s.routeRow}>
              <View style={[s.dot, { backgroundColor: Colors.success }]} />
              <Text style={s.routeText} numberOfLines={1}>
                {ride.pickup}
              </Text>
            </View>
            <View style={s.routeLine} />
            <View style={s.routeRow}>
              <View style={[s.dot, { backgroundColor: Colors.error }]} />
              <Text style={s.routeText} numberOfLines={1}>
                {ride.dropoff}
              </Text>
            </View>
          </View>

          <View style={s.infoGrid}>
            <View style={s.infoItem}>
              <Icon name="calendar" size={14} color={Colors.textTertiary} />
              <Text style={s.infoLabel}>{ride.date}</Text>
            </View>
            <View style={s.infoItem}>
              <Icon name="time" size={14} color={Colors.textTertiary} />
              <Text style={s.infoLabel}>{ride.time}</Text>
            </View>
            <View style={s.infoItem}>
              <Icon name="person" size={14} color={Colors.textTertiary} />
              <Text style={s.infoLabel}>{ride.driver}</Text>
            </View>
            <View style={s.infoItem}>
              <Icon name="navigate" size={14} color={Colors.textTertiary} />
              <Text style={s.infoLabel}>
                {ride.distanceKm} km · {ride.durationMin} min
              </Text>
            </View>
          </View>
        </View>

        {/* Fare Breakdown */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Fare Breakdown</Text>

          <FareLine label="Base fare" value={receipt.baseFare} />
          <FareLine label={`Distance (${ride.distanceKm} km)`} value={receipt.distanceCharge} />
          <FareLine label={`Time (${ride.durationMin} min)`} value={receipt.timeCharge} />
          <FareLine label="Tolls" value={receipt.tolls} emptyText="None" />
          <FareLine label="Insurance" value={receipt.insurance} emptyText="Not included" />
          <FareLine label="Tip" value={receipt.tip} emptyText="No tip" />
          {receipt.promo !== 0 && <FareLine label="Promo discount" value={receipt.promo} />}
          <FareLine
            label={receipt.surge > 0 ? `Surge (${receipt.surge.toFixed(1)}x)` : 'Surge'}
            value={receipt.surge > 0 ? receipt.total * (receipt.surge - 1) : 0}
            emptyText={receipt.surge > 0 ? undefined : 'None'}
          />
        </View>

        {/* Escrow Breakdown */}
        <View style={s.card}>
          <View style={s.escrowHeader}>
            <View style={[s.escrowIcon, { backgroundColor: Colors.infoLight }]}>
              <Icon name="shield-checkmark" size={18} color={Colors.info} />
            </View>
            <View style={s.escrowHeaderText}>
              <Text style={s.cardTitle}>Payment held in escrow</Text>
            </View>
          </View>

          <FareLine label="Driver payment" value={escrowDriver} />
          <FareLine label="Platform commission" value={escrowPlatform} />
          <FareLine label="Insurance reserve" value={escrowInsurance} />

          <Text style={s.escrowNote}>Funds released upon trip completion confirmation</Text>

          <View style={s.escrowBadge}>
            <Icon name="checkmark-circle" size={16} color={Colors.success} />
            <Text style={s.escrowBadgeText}>Escrow protected</Text>
          </View>
        </View>

        {/* Total */}
        <View style={s.totalRowCard}>
          <Text style={s.totalLabel}>Total</Text>
          <Text style={s.totalValue}>{formatCurrency(receipt.total)}</Text>
        </View>

        {/* Payment Method */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Payment</Text>
          <View style={s.paymentRow}>
            <View style={s.paymentBadge}>
              <Icon
                name={
                  receipt.billingType === 'wallet'
                    ? 'wallet'
                    : receipt.billingType === 'corporate'
                      ? 'briefcase'
                      : 'card'
                }
                size={16}
                color={Colors.primary}
              />
              <Text style={s.paymentBadgeText}>{receipt.paymentMethod}</Text>
            </View>
            <Text style={s.billingType}>
              {receipt.billingType.charAt(0).toUpperCase() + receipt.billingType.slice(1)} billing
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={s.actions}>
          <TouchableOpacity activeOpacity={0.7} style={s.downloadBtn} onPress={() => {}}>
            <Icon name="download" size={18} color={Colors.info} />
            <Text style={s.downloadBtnText}>Download Receipt</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={s.reportBtn}
            onPress={() => router.push('/ride/dispute')}
          >
            <Text style={s.reportBtnText}>Report Issue</Text>
          </TouchableOpacity>
        </View>

        {/* Rate Driver */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={s.rateBtn}
          onPress={() => {
            router.push('/ride/rate');
          }}
        >
          <Text style={s.rateBtnText}>Rate Driver</Text>
        </TouchableOpacity>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function FareLine({
  label,
  value,
  emptyText,
}: {
  label: string;
  value: number;
  emptyText?: string;
}) {
  const isZero = value === 0;
  return (
    <View style={fareLineStyles.row}>
      <Text style={fareLineStyles.label}>{label}</Text>
      <Text style={fareLineStyles.value}>
        {isZero && emptyText ? emptyText : isZero ? '$0.00' : formatCurrency(value)}
      </Text>
    </View>
  );
}

const fareLineStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 40,
  },
  label: { ...Typography.subhead, flex: 1, color: Colors.textSecondary },
  value: { ...Typography.subhead, fontWeight: '500', color: Colors.textPrimary },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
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
  headerTitle: { ...Typography.title2 },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingTop: Spacing.m, gap: Spacing.m },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  rideId: {
    ...Typography.caption2,
    color: Colors.primary,
    marginBottom: Spacing.ms,
  },

  routeSection: { marginBottom: Spacing.ms },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  dot: { width: 10, height: 10, borderRadius: BorderRadius.full },
  routeText: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },
  routeLine: {
    width: 1.5,
    height: 16,
    backgroundColor: Colors.border,
    marginLeft: 4,
    marginVertical: Spacing.xxs,
  },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    width: '48%',
  },
  infoLabel: { ...Typography.caption1, color: Colors.textSecondary, flex: 1 },

  cardTitle: { ...Typography.headline, marginBottom: Spacing.ms },

  escrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.ms,
  },
  escrowIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escrowHeaderText: {
    flex: 1,
  },

  escrowNote: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.m,
    textAlign: 'center',
  },
  escrowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.m,
    backgroundColor: Colors.successLight,
    paddingVertical: Spacing.s,
    paddingHorizontal: Spacing.m,
    borderRadius: BorderRadius.full,
    alignSelf: 'center',
  },
  escrowBadgeText: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.success,
  },

  totalRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  totalLabel: { ...Typography.title3 },
  totalValue: { ...Typography.priceLarge },

  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  paymentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
  },
  paymentBadgeText: { ...Typography.subhead, fontWeight: '600', color: Colors.primary },
  billingType: { ...Typography.subhead, color: Colors.textSecondary },

  actions: {
    gap: Spacing.s,
    alignItems: 'center',
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    height: 52,
    borderRadius: BorderRadius.m,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.info,
  },
  downloadBtnText: { ...Typography.buttonSecondary, color: Colors.info },
  reportBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: BorderRadius.m,
    width: '100%',
  },
  reportBtnText: {
    ...Typography.subhead,
    color: Colors.error,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },

  rateBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.info,
    height: 52,
    borderRadius: BorderRadius.m,
    width: '100%',
  },
  rateBtnText: { ...Typography.buttonPrimary },
});

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon, IconCircle } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';
import { Tag } from '../../../src/components/Badge';
import { useApp, ActiveRide } from '../../../src/store/AppContext';

interface Bid {
  id: string;
  driverName: string;
  driverInitials: string;
  driverColor: string;
  rating: number;
  totalRides: number;
  vehicle: string;
  plate: string;
  price: number;
  eta: string;
  distance: string;
  badges: string[];
  isLowest: boolean;
  isFastest: boolean;
  isRecommended: boolean;
}

const BIDS: Bid[] = [
  {
    id: 'b1',
    driverName: 'Tinashe M.',
    driverInitials: 'TM',
    driverColor: SemanticColors.ride,
    rating: 4.9,
    totalRides: 1240,
    vehicle: 'Toyota Corolla',
    plate: 'ABC 123',
    price: 8.5,
    eta: '4 min',
    distance: '1.2 km',
    badges: ['Pro Driver', 'Fast Responder'],
    isLowest: true,
    isFastest: false,
    isRecommended: true,
  },
  {
    id: 'b2',
    driverName: 'Farai K.',
    driverInitials: 'FK',
    driverColor: SemanticColors.eat,
    rating: 4.7,
    totalRides: 876,
    vehicle: 'Honda Fit',
    plate: 'DEF 456',
    price: 9.0,
    eta: '6 min',
    distance: '2.5 km',
    badges: ['Top Rated'],
    isLowest: false,
    isFastest: false,
    isRecommended: false,
  },
  {
    id: 'b3',
    driverName: 'Chipo N.',
    driverInitials: 'CN',
    driverColor: SemanticColors.shop,
    rating: 4.8,
    totalRides: 1023,
    vehicle: 'Suzuki Swift',
    plate: 'GHI 789',
    price: 10.0,
    eta: '3 min',
    distance: '0.8 km',
    badges: ['Fastest Pickup'],
    isLowest: false,
    isFastest: true,
    isRecommended: false,
  },
  {
    id: 'b4',
    driverName: 'Tendai R.',
    driverInitials: 'TR',
    driverColor: SemanticColors.errands,
    rating: 4.6,
    totalRides: 654,
    vehicle: 'Nissan Note',
    plate: 'JKL 012',
    price: 7.5,
    eta: '8 min',
    distance: '3.1 km',
    badges: ['Budget Friendly'],
    isLowest: false,
    isFastest: false,
    isRecommended: false,
  },
];

type SortMode = 'price' | 'eta' | 'rating';

export default function BiddingScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { activeRide, setActiveRide, createRideEscrow, dispatchCandidates } = useApp();
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortMode>('price');
  const [acceptedBid, setAcceptedBid] = useState<string | null>(null);
  const [bids, setBids] = useState<Bid[]>(BIDS);

  const request = {
    id: activeRide?.id ?? 'REQ-001',
    pickup: activeRide?.pickup ?? '123 Main St, Harare',
    dropoff: activeRide?.dropoff ?? '456 High St, Harare',
    distance: activeRide ? `${activeRide.distanceKm.toFixed(1)} km` : '8.7 km',
    estimatedTime: activeRide
      ? `${Math.max(1, Math.round(activeRide.etaSeconds / 60))} min`
      : '18 min',
    maxBudget: activeRide?.budgetUsd ?? 12.0,
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    const candidates = dispatchCandidates(request.id, 'ride');
    if (candidates.length > 0) {
      const mapped: Bid[] = candidates.map((c, i) => ({
        id: c.providerId,
        driverName: c.name,
        driverInitials: c.name
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
        driverColor: [
          SemanticColors.ride,
          SemanticColors.eat,
          SemanticColors.shop,
          SemanticColors.errands,
        ][i % 4],
        rating: c.rating,
        totalRides: 600 + i * 200,
        vehicle: c.vehicle,
        plate: `ACK ${4100 + i * 101}`,
        price: Math.max(5, Math.round((request.maxBudget - i * 0.7) * 100) / 100),
        eta: `${c.etaMinutes} min`,
        distance: `${c.distanceKm.toFixed(1)} km`,
        badges:
          i === 0
            ? ['Recommended', 'Fast Responder']
            : i === 1
              ? ['Top Rated']
              : i === 2
                ? ['Fastest Pickup']
                : [],
        isLowest: false,
        isFastest: false,
        isRecommended: i === 0,
      }));
      const minPrice = Math.min(...mapped.map((b) => b.price));
      const minEta = Math.min(...mapped.map((b) => parseInt(b.eta)));
      setBids(
        mapped.map((b) => ({
          ...b,
          isLowest: b.price === minPrice,
          isFastest: parseInt(b.eta) === minEta,
        }))
      );
    }
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sortedBids = [...bids]
    .filter((b) => b.price <= request.maxBudget)
    .sort((a, b) => {
      switch (sortBy) {
        case 'eta':
          return parseInt(a.eta) - parseInt(b.eta);
        case 'rating':
          return b.rating - a.rating;
        case 'price':
        default:
          return a.price - b.price;
      }
    });

  const confirmBid = () => {
    const selected = bids.find((b) => b.id === acceptedBid);
    if (!selected) return;
    const rideId = activeRide?.id ?? `RIDE-${Date.now().toString(36).toUpperCase()}`;
    const ride: ActiveRide = {
      id: rideId,
      status: 'payment_escrow_held',
      vehicleId: activeRide?.vehicleId ?? 'sedan',
      pickup: request.pickup,
      dropoff: request.dropoff,
      stops: [],
      fare: { usd: selected.price, zig: Math.round(selected.price * 36) },
      driver: {
        name: selected.driverName,
        initials: selected.driverInitials,
        rating: selected.rating,
        rides: selected.totalRides,
        vehicle: selected.vehicle,
        plate: selected.plate,
        phone: '+263 77 000 0000',
      },
      etaSeconds: 240,
      distanceKm: activeRide?.distanceKm ?? (parseFloat(request.distance) || 8.7),
      createdAt: activeRide?.createdAt ?? new Date().toISOString(),
      favorite: activeRide?.favorite ?? false,
      preferences: activeRide?.preferences ?? {
        wheelchair: false,
        childSeat: false,
        quietRide: false,
      },
      insurance: activeRide?.insurance ?? false,
      billingType: activeRide?.billingType ?? 'wallet',
      trafficLevel: activeRide?.trafficLevel ?? 'moderate',
      altRoutes: activeRide?.altRoutes ?? [],
      budgetUsd: request.maxBudget,
      acceptedBidUsd: selected.price,
    };
    setActiveRide(ride);
    createRideEscrow(
      {
        payeeId: `driver_${selected.id}`,
        payeeName: selected.driverName,
        role: 'driver',
        amount: selected.price,
      },
      selected.price
    );
    router.push(`/ride/${rideId}`);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={140} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width="60%" height={16} style={{ marginBottom: Spacing.m }} />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>P2P Bidding</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── REQUEST CARD ── */}
          <View style={s.requestCard}>
            <View style={s.requestHeader}>
              <IconCircle
                iconName="car"
                backgroundColor={SemanticColors.rideLight}
                iconColor={SemanticColors.ride}
                size={40}
                iconSize={20}
              />
              <View style={s.requestInfo}>
                <Text style={s.requestTitle}>Your Ride Request</Text>
                <View style={s.requestStatus}>
                  <View style={s.statusDot} />
                  <Text style={s.requestStatusText}>
                    Active — {sortedBids.length} bids in budget
                  </Text>
                </View>
              </View>
              <TouchableOpacity style={s.editBtn} activeOpacity={0.7}>
                <Icon name="create" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={s.routeRow}>
              <View style={s.routeLine}>
                <View style={s.routeDot} />
                <View style={s.routeDash} />
                <View style={[s.routeDot, s.routeDotEnd]} />
              </View>
              <View style={s.routeText}>
                <Text style={s.routeLabel}>Pickup</Text>
                <Text style={s.routeAddress}>{request.pickup}</Text>
                <View style={s.routeSpacer} />
                <Text style={s.routeLabel}>Dropoff</Text>
                <Text style={s.routeAddress}>{request.dropoff}</Text>
              </View>
            </View>

            <View style={s.requestMeta}>
              <View style={s.metaChip}>
                <Icon name="map-outline" size={14} color={Colors.textTertiary} />
                <Text style={s.metaText}>{request.distance}</Text>
              </View>
              <View style={s.metaChip}>
                <Icon name="time-outline" size={14} color={Colors.textTertiary} />
                <Text style={s.metaText}>{request.estimatedTime}</Text>
              </View>
              <View style={s.metaChip}>
                <Icon name="cash-outline" size={14} color={Colors.textTertiary} />
                <Text style={s.metaText}>Max ${request.maxBudget.toFixed(2)}</Text>
              </View>
            </View>
          </View>

          {/* ── SORT TOGGLE ── */}
          <View style={s.sortRow}>
            <Text style={s.sortLabel}>Sort by</Text>
            {(['price', 'eta', 'rating'] as const).map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[s.sortChip, sortBy === mode && s.sortChipActive]}
                onPress={() => setSortBy(mode)}
                activeOpacity={0.7}
              >
                <Text style={[s.sortChipText, sortBy === mode && s.sortChipTextActive]}>
                  {mode === 'price'
                    ? 'Lowest Price'
                    : mode === 'eta'
                      ? 'Fastest ETA'
                      : 'Highest Rated'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ── BID LIST ── */}
          <View style={s.bidsSection}>
            <Text style={s.sectionTitle}>
              {sortedBids.length} Bid{sortedBids.length !== 1 ? 's' : ''} Available
            </Text>
            {sortedBids.length === 0 && (
              <View style={s.noBidsCard}>
                <Icon name="hourglass-outline" size={20} color={Colors.textTertiary} />
                <Text style={s.noBidsText}>
                  No bids within your ${request.maxBudget.toFixed(2)} budget yet — drivers are
                  bidding.
                </Text>
              </View>
            )}

            {sortedBids.map((bid, i) => {
              const isAccepted = acceptedBid === bid.id;
              const isBest = i === 0 && !acceptedBid;
              return (
                <TouchableOpacity
                  key={bid.id}
                  style={[
                    s.bidCard,
                    isAccepted && s.bidCardAccepted,
                    isBest && !isAccepted && s.bidCardBest,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => {
                    if (!acceptedBid) setAcceptedBid(bid.id);
                  }}
                >
                  {isBest && !isAccepted && (
                    <View style={s.bestBadge}>
                      <Icon name="star" size={12} color={Colors.white} />
                      <Text style={s.bestBadgeText}>Best Match</Text>
                    </View>
                  )}
                  {isAccepted && (
                    <View style={s.acceptedBadge}>
                      <Icon name="checkmark-circle" size={12} color={Colors.white} />
                      <Text style={s.bestBadgeText}>Accepted</Text>
                    </View>
                  )}

                  <View style={s.bidTop}>
                    <View style={[s.driverAvatar, { backgroundColor: bid.driverColor }]}>
                      <Text style={s.driverAvatarText}>{bid.driverInitials}</Text>
                    </View>
                    <View style={s.bidInfo}>
                      <Text style={s.driverName}>{bid.driverName}</Text>
                      <View style={s.driverMeta}>
                        <Icon name="star" size={12} color={Colors.star} />
                        <Text style={s.driverRating}>{bid.rating}</Text>
                        <Text style={s.driverRides}>{bid.totalRides} rides</Text>
                      </View>
                      <Text style={s.vehicleInfo}>
                        {bid.vehicle} • {bid.plate}
                      </Text>
                    </View>
                    <View style={s.bidPrice}>
                      <Text style={s.priceAmount}>${bid.price.toFixed(2)}</Text>
                      <Text style={s.priceLabel}>fixed</Text>
                    </View>
                  </View>

                  {bid.badges.length > 0 && (
                    <View style={s.badgeRow}>
                      {bid.badges.map((badge) => (
                        <Tag key={badge} label={badge} color={bid.driverColor} />
                      ))}
                    </View>
                  )}

                  <View style={s.bidBottom}>
                    <View style={s.bidStat}>
                      <Icon name="time-outline" size={14} color={Colors.textTertiary} />
                      <Text style={s.bidStatText}>ETA {bid.eta}</Text>
                    </View>
                    <View style={s.bidStat}>
                      <Icon name="map-outline" size={14} color={Colors.textTertiary} />
                      <Text style={s.bidStatText}>{bid.distance}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── ACCEPTED BID ACTIONS ── */}
          {acceptedBid &&
            (() => {
              const selected = bids.find((b) => b.id === acceptedBid)!;
              return (
                <View style={s.acceptedActions}>
                  <Button
                    title="Confirm Ride & Secure Escrow"
                    onPress={confirmBid}
                    variant="primary"
                    style={s.actionBtn}
                  />
                  <Button
                    title="Cancel & Review Others"
                    onPress={() => setAcceptedBid(null)}
                    variant="outline"
                    style={s.actionBtn}
                  />
                  <View style={s.escrowNote}>
                    <Icon name="shield-checkmark-outline" size={14} color={SemanticColors.ride} />
                    <Text style={s.escrowNoteText}>
                      ${selected.price.toFixed(2)} will be held in escrow the moment you confirm —
                      the driver is paid only after the trip.
                    </Text>
                  </View>
                  <TouchableOpacity style={s.chatLink} activeOpacity={0.7}>
                    <Icon name="chatbubble-outline" size={16} color={Colors.primary} />
                    <Text style={s.chatLinkText}>Chat with {selected.driverName}</Text>
                  </TouchableOpacity>
                </View>
              );
            })()}

          <View style={{ height: Spacing.xxl * 2 }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  headerSpacer: { width: 44 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  /* Request Card */
  requestCard: {
    margin: Spacing.l,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.m,
    ...Shadow.sm,
  },
  requestHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m },
  requestInfo: { flex: 1, marginLeft: Spacing.ms },
  requestTitle: { ...Typography.headline, color: Colors.textPrimary },
  requestStatus: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success },
  requestStatusText: { ...Typography.caption1, color: Colors.success, fontWeight: '600' },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeRow: { flexDirection: 'row', gap: Spacing.ms, marginBottom: Spacing.m },
  routeLine: { alignItems: 'center', width: 12 },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: SemanticColors.ride,
  },
  routeDotEnd: { backgroundColor: Colors.error },
  routeDash: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 2 },
  routeText: { flex: 1 },
  routeLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  routeAddress: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  routeSpacer: { height: 8 },
  requestMeta: { flexDirection: 'row', gap: Spacing.s },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  metaText: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary },

  /* Sort */
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  sortLabel: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '600' },
  sortChip: {
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortChipActive: { backgroundColor: Colors.primarySurface, borderColor: Colors.primaryMuted },
  sortChipText: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary },
  sortChipTextActive: { color: Colors.primary },

  /* Bids */
  bidsSection: { paddingHorizontal: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  bidCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.m,
    marginBottom: Spacing.ms,
    ...Shadow.xs,
    position: 'relative',
    overflow: 'hidden',
  },
  bidCardBest: { borderColor: Colors.primary, borderWidth: 1.5 },
  bidCardAccepted: {
    borderColor: Colors.success,
    borderWidth: 2,
    backgroundColor: Colors.successLight,
  },
  bestBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.s,
    paddingVertical: 3,
    borderBottomLeftRadius: BorderRadius.m,
  },
  acceptedBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.success,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.s,
    paddingVertical: 3,
    borderBottomLeftRadius: BorderRadius.m,
  },
  bestBadgeText: { fontSize: 10, fontWeight: '800', color: Colors.white },
  bidTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.ms },
  driverAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: { fontSize: 16, fontWeight: '800', color: Colors.white },
  bidInfo: { flex: 1 },
  driverName: { ...Typography.headline, color: Colors.textPrimary, fontSize: 15 },
  driverMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  driverRating: { ...Typography.footnote, fontWeight: '700', color: Colors.textPrimary },
  driverRides: { ...Typography.caption1, color: Colors.textTertiary, marginLeft: 2 },
  vehicleInfo: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1 },
  bidPrice: { alignItems: 'flex-end' },
  priceAmount: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5 },
  priceLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textTertiary,
    textTransform: 'uppercase',
  },
  badgeRow: { flexDirection: 'row', gap: Spacing.xs, marginTop: Spacing.s, paddingLeft: 52 },
  bidBottom: { flexDirection: 'row', gap: Spacing.m, marginTop: Spacing.s, paddingLeft: 52 },
  bidStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bidStatText: { fontSize: 12, fontWeight: '600', color: Colors.textTertiary },

  /* Accepted Actions */
  acceptedActions: { paddingHorizontal: Spacing.l, marginTop: Spacing.m, gap: Spacing.s },
  actionBtn: {},
  chatLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.ms,
  },
  chatLinkText: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  escrowNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: `${SemanticColors.ride}12`,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
  },
  escrowNoteText: { flex: 1, fontSize: 12, color: Colors.textSecondary },
  noBidsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
  },
  noBidsText: { flex: 1, fontSize: 13, color: Colors.textSecondary },
});

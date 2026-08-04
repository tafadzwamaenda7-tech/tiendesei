import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';
import {
  VehicleSelector,
  RideVehicle,
  SectionTitle,
  StickyBottomBar,
} from '../../src/components/ride/RideKit';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import {
  findPoolMatches,
  applyPoolDiscount,
  estimatePoolSavings,
  PoolMatch,
} from '../../src/services/ridePooling';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;

const parseFare = (fare: string) => parseFloat(fare.replace(/[^0-9.]/g, '')) || 0;

const POOL_CANDIDATES = [
  {
    id: 'p1',
    name: 'Grace M.',
    pickup: '123 Main St',
    dropoff: '456 High St',
    rating: 4.8,
    routeHash: '123 Main St→456 High St',
  },
  {
    id: 'p2',
    name: 'Peter K.',
    pickup: '123 Main St',
    dropoff: 'CBD',
    rating: 4.6,
    routeHash: '123 Main St→456 High St→CBD',
  },
  {
    id: 'p3',
    name: 'Tinashe B.',
    pickup: 'CBD',
    dropoff: 'Airport',
    rating: 4.7,
    routeHash: 'CBD→456 High St→Airport',
  },
];

const QUICK_DESTINATIONS = [
  { label: 'Home', address: '123 Main St, Harare', icon: 'home' },
  { label: 'Work', address: '456 High St, Harare', icon: 'briefcase' },
  { label: 'Airport', address: 'Robert Mugabe Intl', icon: 'airplane' },
];

const VEHICLES: RideVehicle[] = [
  {
    id: 'go',
    name: 'Go',
    subtitle: '4 seats',
    icon: 'car-sedan',
    iconFamily: 'material-community',
    fare: '$5.00',
    eta: '3 min',
    capacity: '4 seats',
    color: '#00695C',
    badge: 'BEST',
  },
  {
    id: 'comfort',
    name: 'Comfort',
    subtitle: '4 seats',
    icon: 'car',
    iconFamily: 'material-community',
    fare: '$7.00',
    eta: '5 min',
    capacity: '4 seats',
    color: '#004D40',
  },
  {
    id: 'xl',
    name: 'XL',
    subtitle: '6 seats',
    icon: 'car-estate',
    iconFamily: 'material-community',
    fare: '$9.00',
    eta: '6 min',
    capacity: '6 seats',
    color: '#0F766E',
  },
  {
    id: 'premium',
    name: 'Premium',
    subtitle: '4 seats',
    icon: 'car-luxury',
    iconFamily: 'material-community',
    fare: '$12.00',
    eta: '7 min',
    capacity: '4 seats',
    color: '#212121',
  },
];

const QUICK_LINKS = [
  { label: 'Schedule', icon: 'calendar-outline', route: '/ride/schedule' },
  { label: 'Saved Routes', icon: 'bookmark-outline', route: '/ride/saved-routes' },
  { label: 'History', icon: 'time-outline', route: '/ride/history' },
  { label: 'Parcel', icon: 'cube-outline', route: '/ride/parcel-dashboard' },
  { label: 'Deliveries', icon: 'locate', route: '/ride/delivery-tracker' },
];

export default function PeopleTransportScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { walletBalance } = useApp();
  const [loading, setLoading] = useState(true);
  const [pickup, setPickup] = useState('123 Main St, Harare');
  const [dropoff, setDropoff] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('go');
  const [pooling, setPooling] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const vehicle = VEHICLES.find((v) => v.id === selectedVehicle) ?? VEHICLES[0];
  const baseFare = parseFare(vehicle.fare);

  // PRD §3.1 Ride Pooling — live auto-match from ridePooling engine
  const poolMatches = useMemo<PoolMatch[]>(() => {
    if (!dropoff.trim()) return [];
    const fromPickup = pickup.trim() || '123 Main St, Harare';
    const hash = `${fromPickup}→${dropoff.trim()}`;
    return findPoolMatches(
      { pickup: fromPickup, dropoff: dropoff.trim(), baseFareUsd: baseFare, routeHash: hash },
      POOL_CANDIDATES
    );
  }, [pickup, dropoff, baseFare]);

  const bestMatch = poolMatches[0] ?? null;
  const poolSavingsUsd = bestMatch ? estimatePoolSavings(baseFare, bestMatch.matchScore) : 0;
  const finalFare = pooling && bestMatch ? baseFare - poolSavingsUsd : baseFare;

  const handleBook = useCallback(() => {
    if (!dropoff.trim()) return;
    haptics.impact('medium');
    router.push({
      pathname: '/ride/booking',
      params: {
        pickup,
        dropoff,
        vehicleId: selectedVehicle,
        fare: finalFare.toFixed(2),
        pooled: pooling && bestMatch ? '1' : '0',
        poolSavings: poolSavingsUsd.toFixed(2),
      },
    } as never);
  }, [dropoff, pickup, selectedVehicle, router, finalFare, pooling, bestMatch, poolSavingsUsd]);

  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={60} height={18} />
          <SkeletonLoader width={80} height={32} borderRadius={16} />
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.m }}>
          <SkeletonLoader height={120} borderRadius={16} style={{ marginBottom: Spacing.l }} />
          <SkeletonLoader height={48} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={48} borderRadius={12} style={{ marginBottom: Spacing.l }} />
          <SkeletonLoader height={110} borderRadius={16} style={{ marginBottom: Spacing.l }} />
          <View style={{ flexDirection: 'row', gap: 10, marginTop: Spacing.m }}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader
                key={i}
                width={(W - PAD * 2 - 30) / 4}
                height={110}
                borderRadius={12}
              />
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} activeOpacity={0.7} style={s.backBtn}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>People Transport</Text>
            <Text style={s.headerSub}>4-door cars · on demand</Text>
          </View>
          <TouchableOpacity
            style={s.walletBtn}
            onPress={() => router.push('/wallet')}
            activeOpacity={0.75}
          >
            <Icon name="wallet" size={14} color={Colors.primary} />
            <Text style={s.walletText}>${(walletBalance?.usd ?? 45).toFixed(2)}</Text>
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={s.heroCard}>
          <Image source={require('../../assets/images/hero_ride.jpg')} style={s.heroImage} />
          <View style={s.heroOverlay} />
          <View style={s.heroContent}>
            <View style={s.heroPill}>
              <Icon name="car" size={12} color={Colors.white} />
              <Text style={s.heroPillText}>On-demand</Text>
            </View>
            <Text style={s.heroTitle}>Get there fast</Text>
            <Text style={s.heroSub}>4-door cars · drivers nearby</Text>
          </View>
        </View>

        {/* Route inputs */}
        <View style={s.inputSection}>
          <View style={s.inputRow}>
            <View style={s.dotRow}>
              <View style={[s.dot, { backgroundColor: SemanticColors.ride }]} />
              <View style={s.dotLine} />
              <View style={[s.dot, { backgroundColor: Colors.error }]} />
            </View>
            <View style={s.inputFields}>
              <View style={s.inputField}>
                <TextInput
                  style={s.textInput}
                  value={pickup}
                  onChangeText={setPickup}
                  placeholder="Pickup location"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
              <View style={s.inputDivider} />
              <View style={s.inputField}>
                <TextInput
                  style={s.textInput}
                  value={dropoff}
                  onChangeText={setDropoff}
                  placeholder="Where to?"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
            </View>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.quickDestRow}
          >
            {QUICK_DESTINATIONS.map((qd, idx) => (
              <TouchableOpacity
                key={idx}
                style={s.quickDestChip}
                activeOpacity={0.7}
                onPress={() => {
                  setDropoff(qd.address);
                  haptics.selection();
                }}
              >
                <Icon name={qd.icon} size={16} color={SemanticColors.ride} />
                <Text style={s.quickDestText}>{qd.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Vehicle selector */}
        <View style={s.section}>
          <SectionTitle title="Choose a ride" subtitle="Real-time fares · ETAs" />
          <VehicleSelector
            vehicles={VEHICLES}
            selected={selectedVehicle}
            onSelect={(id) => {
              setSelectedVehicle(id);
              haptics.selection();
            }}
          />
        </View>

        {/* Ride Pooling */}
        <View style={s.section}>
          <SectionTitle
            title="Ride Pooling"
            subtitle="Save up to 40% by sharing your ride"
            right={
              <View style={s.liveBadge}>
                <View style={s.liveDot} />
                <Text style={s.liveBadgeText}>2 nearby</Text>
              </View>
            }
          />

          <View style={s.poolCard}>
            <View style={s.poolIconWrap}>
              <Icon name="people" size={24} color={SemanticColors.ride} />
            </View>
            <View style={s.poolInfo}>
              <Text style={s.poolTitle}>Smart Match</Text>
              <Text style={s.poolDesc}>
                {poolMatches.length > 0
                  ? `${poolMatches.length} passenger${poolMatches.length === 1 ? '' : 's'} heading your way`
                  : dropoff.trim()
                    ? 'No strong matches yet — enter a route'
                    : 'Enter a destination to auto-match'}
              </Text>
            </View>
            <View style={s.poolSavings}>
              <Text style={s.poolSavingsLabel}>Save</Text>
              <Text style={s.poolSavingsValue}>up to 40%</Text>
            </View>
          </View>

          {poolMatches.length > 0 ? (
            poolMatches.map((match) => (
              <TouchableOpacity
                key={match.id}
                style={s.poolMatchCard}
                activeOpacity={0.85}
                onPress={() => {
                  setPooling(true);
                  haptics.selection();
                }}
              >
                <View style={s.poolMatchAvatar}>
                  <Text style={s.poolMatchInitial}>{match.passenger.name.charAt(0)}</Text>
                </View>
                <View style={s.poolMatchInfo}>
                  <Text style={s.poolMatchName}>{match.passenger.name}</Text>
                  <Text style={s.poolMatchRoute}>
                    {match.passenger.pickup} → {match.passenger.dropoff}
                  </Text>
                  <View style={s.poolMatchRating}>
                    <Icon name="star" size={10} color={Colors.star} />
                    <Text style={s.poolMatchRatingText}>
                      {match.passenger.rating} · {Math.round(match.matchScore * 100)}% route overlap
                    </Text>
                  </View>
                </View>
                <View style={s.poolMatchSavings}>
                  <Text style={s.poolMatchSavingsLabel}>You save</Text>
                  <Text style={s.poolMatchSavingsValue}>${match.savingsUsd.toFixed(2)}</Text>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={s.poolEmpty}>
              <Icon name="people-outline" size={18} color={Colors.textTertiary} />
              <Text style={s.poolEmptyText}>Ride pooling scans for matches as you type</Text>
            </View>
          )}

          {bestMatch && (
            <View style={s.poolToggleRow}>
              <View style={s.poolToggleLeft}>
                <Icon name="people" size={16} color={Colors.success} />
                <View>
                  <Text style={s.poolToggleTitle}>Ride Pooling</Text>
                  <Text style={s.poolToggleDesc}>Share with {bestMatch.passenger.name}</Text>
                </View>
              </View>
              <View
                style={[s.toggle, pooling && s.toggleActive]}
                onTouchEnd={() => {
                  setPooling(!pooling);
                  haptics.selection();
                }}
              >
                <View style={[s.toggleKnob, pooling && s.toggleKnobActive]} />
              </View>
            </View>
          )}
        </View>

        {/* Quick Links */}
        <View style={s.section}>
          <SectionTitle title="Travel tools" />
          <View style={s.linksGrid}>
            {QUICK_LINKS.map((link, idx) => (
              <TouchableOpacity
                key={idx}
                style={s.linkCard}
                activeOpacity={0.7}
                onPress={() => router.push(link.route as any)}
              >
                <View style={s.linkIconWrap}>
                  <Icon name={link.icon} size={20} color={SemanticColors.ride} />
                </View>
                <Text style={s.linkLabel}>{link.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Sticky book bar */}
      <StickyBottomBar style={s.stickyBar}>
        <View style={s.fareRow}>
          <View>
            <Text style={s.fareLabel}>Estimated fare</Text>
            <View style={s.fareValueRow}>
              <Text style={s.fareValue}>${finalFare.toFixed(2)}</Text>
              <Text style={s.fareEta}>· {vehicle.eta} away</Text>
            </View>
            {pooling && bestMatch && poolSavingsUsd > 0 && (
              <Text style={s.fareSaving}>Pooling saves ${poolSavingsUsd.toFixed(2)}</Text>
            )}
          </View>
          <Text style={s.fareHint}>{vehicle.capacity}</Text>
        </View>
        <TouchableOpacity
          style={[s.bookBtn, !dropoff.trim() && s.bookBtnDisabled]}
          activeOpacity={0.85}
          onPress={handleBook}
          disabled={!dropoff.trim()}
        >
          <Text style={s.bookBtnText}>
            {dropoff.trim() ? `Book ${vehicle.name ?? 'ride'}` : 'Enter destination'}
          </Text>
          <Icon name="arrow-forward" size={18} color={Colors.white} />
        </TouchableOpacity>
      </StickyBottomBar>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },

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
  headerCenter: { flex: 1, marginLeft: Spacing.s },
  headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1 },
  walletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: BorderRadius.full,
  },
  walletText: { fontSize: 12, fontWeight: '700', color: Colors.primary },

  heroCard: {
    marginHorizontal: PAD,
    height: 150,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    position: 'relative',
    ...Shadow.sm,
  },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15,23,42,0.42)' },
  heroContent: { position: 'absolute', bottom: Spacing.m, left: Spacing.m },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xs,
  },
  heroPillText: { color: Colors.white, fontSize: 11, fontWeight: '700' },
  heroTitle: { color: Colors.white, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '500', marginTop: 2 },

  inputSection: {
    marginHorizontal: PAD,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.md,
  },
  inputRow: { flexDirection: 'row', gap: 10 },
  dotRow: { alignItems: 'center', width: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotLine: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 3 },
  inputFields: { flex: 1 },
  inputField: { height: 40, justifyContent: 'center' },
  textInput: { fontSize: 15, fontWeight: '500', color: Colors.textPrimary, padding: 0 },
  inputDivider: { height: 1, backgroundColor: Colors.divider },

  quickDestRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  quickDestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SemanticColors.rideLight,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: BorderRadius.full,
  },
  quickDestText: { fontSize: 12, fontWeight: '600', color: SemanticColors.ride },

  section: { marginTop: Spacing.l },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  liveDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.success },
  liveBadgeText: { fontSize: 11, fontWeight: '700', color: Colors.success },

  linksGrid: { flexDirection: 'row', gap: 10, paddingHorizontal: PAD },
  linkCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    alignItems: 'center',
    ...Shadow.xs,
  },
  linkIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  linkLabel: { fontSize: 11, fontWeight: '600', color: Colors.textSecondary, textAlign: 'center' },

  stickyBar: { paddingBottom: Spacing.l },
  fareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.m,
  },
  fareLabel: { ...Typography.caption1, color: Colors.textTertiary },
  fareValue: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  fareEta: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  fareHint: { ...Typography.caption1, color: Colors.textTertiary },

  bookBtn: {
    backgroundColor: SemanticColors.ride,
    borderRadius: BorderRadius.m,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  bookBtnDisabled: { opacity: 0.5 },
  bookBtnText: { color: Colors.white, fontSize: 17, fontWeight: '700' },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
    paddingHorizontal: PAD,
  },
  sectionSub: { ...Typography.caption1, color: Colors.textTertiary },
  poolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: PAD,
    ...Shadow.xs,
  },
  poolIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poolInfo: { flex: 1 },
  poolTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  poolDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  poolSavings: { alignItems: 'flex-end' },
  poolSavingsLabel: { ...Typography.caption2, color: Colors.textTertiary },
  poolSavingsValue: { ...Typography.headline, color: Colors.success, fontSize: 14 },
  poolEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginHorizontal: PAD,
    marginTop: Spacing.s,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  poolEmptyText: { ...Typography.caption1, color: Colors.textTertiary, flex: 1 },
  poolToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: PAD,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  poolToggleLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  poolToggleTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  poolToggleDesc: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleActive: { backgroundColor: Colors.success },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    ...Shadow.xs,
  },
  toggleKnobActive: { alignSelf: 'flex-end' },
  fareValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  fareSaving: { ...Typography.caption2, color: Colors.success, fontWeight: '700', marginTop: 2 },
  poolMatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: PAD,
    marginTop: Spacing.s,
    ...Shadow.xs,
  },
  poolMatchAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poolMatchInitial: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.ride },
  poolMatchInfo: { flex: 1 },
  poolMatchName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '500' },
  poolMatchRoute: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  poolMatchRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    marginTop: Spacing.xxxs,
  },
  poolMatchRatingText: { ...Typography.caption1, color: Colors.textSecondary },
  poolMatchSavings: { alignItems: 'flex-end' },
  poolMatchSavingsLabel: { ...Typography.caption2, color: Colors.textTertiary },
  poolMatchSavingsValue: { ...Typography.headline, color: Colors.success, fontSize: 13 },
});

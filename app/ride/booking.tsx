import React, { useState, useMemo, useCallback } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import {
  calculateRideEstimate,
  assignVehicle,
  findRideShareMatches,
  splitPoolFare,
  VehicleCategory,
} from '../../src/services/rideEngine';
import { findNearbyDrivers } from '../../src/services/geohash';
import { calculateSurge, getTimeOfDay } from '../../src/services/surgePricing';
import { mockDrivers } from '../../src/data/mockData';
import {
  calculateRidePlusFare,
  validateRidePlusFeasibility,
  RidePlusConfig,
  RidePlusMode,
} from '../../src/engine/ServiceOrchestrationEngine';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;

const MOCK_USER_LOC = { lat: -17.8252, lng: 31.0335 };

const QUICK_PLACES = [
  { label: 'Home', addr: '123 Main St, Harare', icon: 'home' },
  { label: 'Work', addr: '456 High St, Harare', icon: 'briefcase' },
  { label: 'Airport', addr: 'Robert Mugabe Intl', icon: 'airplane' },
];

const DRIVERS = mockDrivers.map((d) => ({
  id: d.id,
  name: d.name,
  rating: d.rating,
  vehicle: d.vehicle,
  lat: MOCK_USER_LOC.lat + (Math.random() - 0.5) * 0.05,
  lng: MOCK_USER_LOC.lng + (Math.random() - 0.5) * 0.05,
  available: true,
  totalRides: d.totalRides,
  responseTimeMin: 2,
}));

export default function RideBookingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    pickup?: string;
    dropoff?: string;
    vehicleId?: string;
    fare?: string;
    pooled?: string;
    poolSavings?: string;
  }>();
  const { walletBalance, activeRide, setActiveRide } = useApp();
  const [pickup, setPickup] = useState(params.pickup ?? '123 Main St, Harare');
  const [dropoff, setDropoff] = useState(params.dropoff ?? '');
  const [passengers, setPassengers] = useState(1);
  const [weight, setWeight] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [ridePlusMode, setRidePlusMode] = useState<RidePlusMode>('STANDARD');
  const [ridePlusConfig, setRidePlusConfig] = useState<RidePlusConfig | null>(null);
  const [nameYourPrice, setNameYourPrice] = useState(false);
  const [budgetUsd, setBudgetUsd] = useState('');

  const distance = useMemo(() => (dropoff.trim() ? 5 + Math.random() * 10 : 0), [dropoff]);
  const duration = useMemo(() => distance * 3 + 5, [distance]);

  const nearbyDrivers = useMemo(() => findNearbyDrivers(MOCK_USER_LOC, DRIVERS, 5), []);

  const vehicle = useMemo(() => assignVehicle(weight, passengers), [weight, passengers]);

  const estimate = useMemo(() => {
    if (!dropoff.trim()) return null;
    return calculateRideEstimate(
      MOCK_USER_LOC,
      { lat: -17.83, lng: 31.045 },
      distance,
      duration,
      weight,
      passengers,
      Math.round(Math.random() * 20),
      nearbyDrivers.length
    );
  }, [dropoff, distance, duration, weight, passengers, nearbyDrivers.length]);

  const pooledFareUsd = params.fare ? parseFloat(params.fare) : null;
  const isPooled = params.pooled === '1' && pooledFareUsd != null;
  const fareUsd = isPooled ? pooledFareUsd! : (estimate?.adjustedFare ?? 0);

  // Ride+ Orchestration Logic
  const ridePlusFare = useMemo(() => {
    if (ridePlusMode === 'STANDARD' || !estimate) return null;
    const config: RidePlusConfig = { mode: ridePlusMode };
    const feasible = validateRidePlusFeasibility(distance, config);
    if (!feasible.feasible) return null;
    return calculateRidePlusFare(distance, config, 0.5); // Mock demand
  }, [ridePlusMode, distance, estimate]);

  const finalFareUsd = ridePlusFare ? ridePlusFare.total : fareUsd;

  const poolMatches = useMemo(() => {
    if (!dropoff.trim()) return [];
    return findRideShareMatches(
      { pickup: MOCK_USER_LOC, dropoff: { lat: -17.83, lng: 31.045 } },
      [
        {
          id: 'p1',
          name: 'Tinashe',
          pickup: { lat: -17.822, lng: 31.03 },
          dropoff: { lat: -17.828, lng: 31.042 },
        },
        {
          id: 'p2',
          name: 'Rudo',
          pickup: { lat: -17.828, lng: 31.035 },
          dropoff: { lat: -17.832, lng: 31.048 },
        },
      ],
      3
    );
  }, [dropoff]);

  const handleBook = useCallback(() => {
    if (!dropoff.trim() || !estimate) return;
    haptics.impact('medium');

    const ride = {
      id: `RIDE-${Date.now().toString(36).toUpperCase()}`,
      status: nameYourPrice ? ('bidding' as const) : ('searching' as const),
      vehicleId: estimate.vehicle.category,
      pickup,
      dropoff,
      stops: [] as string[],
      fare: { usd: finalFareUsd, zig: Math.round(finalFareUsd * 36) },
      driver: null,
      etaSeconds: estimate.etaMinutes * 60,
      distanceKm: estimate.distanceKm,
      createdAt: new Date().toISOString(),
      favorite: false,
      preferences: { wheelchair: false, childSeat: false, quietRide: false },
      insurance: false,
      billingType: 'wallet' as const,
      trafficLevel: 'moderate' as const,
      altRoutes: [],
      budgetUsd: nameYourPrice ? parseFloat(budgetUsd) || estimate.adjustedFare : undefined,
    };

    setActiveRide(ride);
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      router.push({
        pathname: nameYourPrice ? '/ride/bidding' : '/ride/driver-offers',
        params: { pickup, dropoff },
      } as never);
    }, 2000);
  }, [dropoff, pickup, estimate, fareUsd, setActiveRide, router, nameYourPrice, budgetUsd]);

  const handleShareRide = useCallback(() => {
    haptics.selection();
    setShowShareOptions(!showShareOptions);
  }, [showShareOptions]);

  return (
    <SafeAreaView style={s.root}>
      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Book a Ride</Text>
          <TouchableOpacity
            style={s.walletBtn}
            onPress={() => router.push('/wallet')}
            activeOpacity={0.75}
          >
            <Icon name="wallet" size={14} color={Colors.primary} />
            <Text style={s.walletText}>${(walletBalance?.usd ?? 45).toFixed(2)}</Text>
          </TouchableOpacity>
        </View>

        <View style={s.inputSection}>
          <View style={s.inputRow}>
            <View style={s.dotCol}>
              <View style={[s.dot, { backgroundColor: SemanticColors.ride }]} />
              <View style={s.dotLine} />
              <View style={[s.dot, { backgroundColor: Colors.error }]} />
            </View>
            <View style={s.inputFields}>
              <View style={s.field}>
                <TextInput
                  style={s.input}
                  value={pickup}
                  onChangeText={setPickup}
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
              <View style={s.fieldDivider} />
              <View style={s.field}>
                <TextInput
                  style={s.input}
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
            contentContainerStyle={s.chipRow}
          >
            {QUICK_PLACES.map((q, i) => (
              <TouchableOpacity
                key={i}
                style={s.chip}
                activeOpacity={0.7}
                onPress={() => {
                  setDropoff(q.addr);
                  haptics.selection();
                }}
              >
                <Icon name={q.icon} size={14} color={SemanticColors.ride} />
                <Text style={s.chipLabel}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {estimate && (
          <View style={s.estimateCard}>
            <View style={s.estimateHeader}>
              <Text style={s.estimateTitle}>Fare Estimate</Text>
              {estimate.isSurge && (
                <View style={s.surgeBadge}>
                  <Icon name="trending-up" size={12} color={Colors.white} />
                  <Text style={s.surgeText}>
                    {estimate.surgeLevel} surge {estimate.surgeMultiplier}x
                  </Text>
                </View>
              )}
            </View>
            <View style={s.estimateBody}>
              <View style={s.vehicleBadge}>
                <Icon name={estimate.vehicle.icon} size={18} color={Colors.white} />
              </View>
              <View style={s.estimateInfo}>
                <Text style={s.vehicleLabel}>{estimate.vehicle.label}</Text>
                <Text style={s.vehicleDesc}>{estimate.vehicle.description}</Text>
                <Text style={s.estimateDist}>
                  {Math.round(estimate.distanceKm)} km · {Math.round(estimate.durationMin)} min
                </Text>
              </View>
              <View style={s.fareCol}>
                <Text style={s.fareAmount}>${fareUsd.toFixed(2)}</Text>
                <Text style={s.etaLabel}>ETA {estimate.etaMinutes} min</Text>
              </View>
            </View>
            <View style={s.estimateBreakdown}>
              {isPooled ? (
                <Text style={s.breakdownText}>
                  Pooled ride · saved $
                  {params.poolSavings ? parseFloat(params.poolSavings).toFixed(2) : '0.00'}
                </Text>
              ) : (
                <Text style={s.breakdownText}>Base fare ${estimate.baseFare.toFixed(2)}</Text>
              )}
              {estimate.isSurge && (
                <Text style={s.breakdownText}>Surge ×{estimate.surgeMultiplier}</Text>
              )}
              <Text style={s.breakdownText}>{nearbyDrivers.length} drivers nearby</Text>
            </View>
          </View>
        )}

        <View style={s.optionsSection}>
          <Text style={s.sectionTitle}>Trip Options</Text>
          <View style={s.optionRow}>
            <View style={s.optionLabel}>
              <Icon name="people" size={16} color={Colors.textSecondary} />
              <Text style={s.optionText}>Passengers</Text>
            </View>
            <View style={s.stepper}>
              <TouchableOpacity
                style={s.stepperBtn}
                onPress={() => {
                  setPassengers(Math.max(1, passengers - 1));
                  haptics.selection();
                }}
              >
                <Icon name="remove" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={s.stepperValue}>{passengers}</Text>
              <TouchableOpacity
                style={s.stepperBtn}
                onPress={() => {
                  setPassengers(Math.min(6, passengers + 1));
                  haptics.selection();
                }}
              >
                <Icon name="add" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
          {passengers === 1 && (
            <View style={s.optionRow}>
              <View style={s.optionLabel}>
                <Icon name="cube" size={16} color={Colors.textSecondary} />
                <Text style={s.optionText}>Weight (kg)</Text>
              </View>
              <View style={s.stepper}>
                <TouchableOpacity
                  style={s.stepperBtn}
                  onPress={() => {
                    setWeight(Math.max(0, weight - 5));
                    haptics.selection();
                  }}
                >
                  <Icon name="remove" size={16} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={s.stepperValue}>{weight}kg</Text>
                <TouchableOpacity
                  style={s.stepperBtn}
                  onPress={() => {
                    setWeight(weight + 5);
                    haptics.selection();
                  }}
                >
                  <Icon name="add" size={16} color={Colors.textPrimary} />
                </TouchableOpacity>
              </View>
            </View>
          )}
          <View style={s.optionRow}>
            <View style={s.optionLabel}>
              <Icon name="pricetag" size={16} color={SemanticColors.ride} />
              <Text style={s.optionText}>Name Your Price</Text>
            </View>
            <TouchableOpacity
              style={[s.nypToggle, nameYourPrice && s.nypToggleActive]}
              activeOpacity={0.7}
              onPress={() => {
                setNameYourPrice(!nameYourPrice);
                haptics.selection();
              }}
            >
              <Text style={[s.nypToggleText, nameYourPrice && s.nypToggleTextActive]}>
                {nameYourPrice ? 'ON' : 'OFF'}
              </Text>
            </TouchableOpacity>
          </View>
          {nameYourPrice && (
            <View style={s.optionRow}>
              <View style={s.optionLabel}>
                <Icon name="wallet" size={16} color={SemanticColors.ride} />
                <Text style={s.optionText}>Max budget</Text>
              </View>
              <TextInput
                style={s.nypBudgetInput}
                value={budgetUsd}
                onChangeText={setBudgetUsd}
                placeholder={`$${(estimate?.adjustedFare ?? 12).toFixed(2)}`}
                placeholderTextColor={Colors.textTertiary}
                keyboardType="decimal-pad"
              />
            </View>
          )}
          {poolMatches.length > 0 && (
            <TouchableOpacity style={s.poolOption} activeOpacity={0.8} onPress={handleShareRide}>
              <View style={s.poolLabel}>
                <Icon name="people" size={16} color={SemanticColors.ride} />
                <Text style={s.poolText}>Shared Ride (Pool)</Text>
              </View>
              <View>
                <Text style={s.poolSavings}>Save up to {poolMatches[0].savingsPercent}%</Text>
                {showShareOptions && (
                  <Text style={s.poolMatchCount}>
                    {poolMatches.length} match{poolMatches.length > 1 ? 'es' : ''} found
                  </Text>
                )}
              </View>
              <Icon
                name={showShareOptions ? 'chevron-up' : 'chevron-down'}
                size={16}
                color={Colors.textTertiary}
              />
            </TouchableOpacity>
          )}
          {showShareOptions &&
            poolMatches.map((m, i) => (
              <View key={i} style={s.poolMatchCard}>
                <View style={s.poolMatchTop}>
                  <View style={s.poolMatchAvatar}>
                    <Text style={s.poolMatchInitial}>{m.passengerName[0]}</Text>
                  </View>
                  <View style={s.poolMatchInfo}>
                    <Text style={s.poolMatchName}>{m.passengerName}</Text>
                    <Text style={s.poolMatchRoute}>
                      Detour {m.detourKm} km · +{m.extraTimeMin} min
                    </Text>
                  </View>
                  <Text style={s.poolMatchSave}>-{m.savingsPercent}%</Text>
                </View>
                <View style={s.poolMatchOverlap}>
                  <View style={s.overlapBar}>
                    <View style={[s.overlapFill, { width: `${m.overlapPercent}%` }]} />
                  </View>
                  <Text style={s.overlapLabel}>{m.overlapPercent}% route overlap</Text>
                </View>
              </View>
            ))}
        </View>

        <View style={s.bookSection}>
          <TouchableOpacity
            style={[s.bookBtn, (!dropoff.trim() || isSearching) && s.bookBtnDisabled]}
            activeOpacity={0.85}
            onPress={handleBook}
            disabled={!dropoff.trim() || isSearching}
          >
            {isSearching ? (
              <View style={s.searchingRow}>
                <ActivityIndicator color={Colors.white} size="small" />
                <Text style={s.bookBtnText}>Finding your ride...</Text>
              </View>
            ) : (
              <Text style={s.bookBtnText}>
                {dropoff.trim()
                  ? nameYourPrice
                    ? `Name Your Price · max $${(parseFloat(budgetUsd) || estimate?.adjustedFare || 0).toFixed(2)}`
                    : `Create Order · $${estimate?.adjustedFare.toFixed(2) ?? '—'}`
                  : 'Enter destination'}
              </Text>
            )}
          </TouchableOpacity>
          <View style={s.bookMeta}>
            <Text style={s.bookMetaText}>{nearbyDrivers.length} drivers nearby</Text>
            <Text style={s.bookMetaText}>Wallet: ${(walletBalance?.usd ?? 0).toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingBottom: 40 },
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
  },
  walletText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  inputSection: {
    marginHorizontal: PAD,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.md,
  },
  inputRow: { flexDirection: 'row', gap: 10 },
  dotCol: { alignItems: 'center', width: 12 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotLine: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 3 },
  inputFields: { flex: 1 },
  field: { height: 40, justifyContent: 'center' },
  input: { fontSize: 15, fontWeight: '500', color: Colors.textPrimary, padding: 0 },
  fieldDivider: { height: 1, backgroundColor: Colors.borderLight },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: SemanticColors.rideLight,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: BorderRadius.full,
  },
  chipLabel: { fontSize: 12, fontWeight: '600', color: SemanticColors.ride },
  estimateCard: {
    marginHorizontal: PAD,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    ...Shadow.sm,
  },
  estimateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  estimateTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  surgeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.error,
    paddingHorizontal: 8,
    height: 24,
    borderRadius: BorderRadius.full,
  },
  surgeText: { fontSize: 11, fontWeight: '700', color: Colors.white },
  estimateBody: { flexDirection: 'row', padding: Spacing.s, alignItems: 'center', gap: 10 },
  vehicleBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SemanticColors.ride,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estimateInfo: { flex: 1 },
  vehicleLabel: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  vehicleDesc: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  estimateDist: { fontSize: 12, fontWeight: '500', color: Colors.textSecondary, marginTop: 2 },
  fareCol: { alignItems: 'flex-end' },
  fareAmount: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary },
  etaLabel: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary, marginTop: 1 },
  estimateBreakdown: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: Spacing.s,
    paddingBottom: Spacing.s,
  },
  breakdownText: { fontSize: 10, color: Colors.textTertiary },
  optionsSection: { marginTop: Spacing.m, paddingHorizontal: PAD },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: 6,
    ...Shadow.xs,
  },
  optionLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  optionText: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepperBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 30,
    textAlign: 'center',
  },
  nypToggle: {
    paddingHorizontal: 12,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nypToggleActive: { backgroundColor: SemanticColors.ride },
  nypToggleText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: Colors.textSecondary,
  },
  nypToggleTextActive: { color: Colors.white },
  nypBudgetInput: {
    minWidth: 72,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'right',
  },
  poolOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    ...Shadow.xs,
    marginTop: 6,
  },
  poolLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  poolText: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  poolSavings: { fontSize: 13, fontWeight: '700', color: SemanticColors.ride },
  poolMatchCount: { fontSize: 11, color: Colors.textTertiary },
  poolMatchCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginTop: 6,
  },
  poolMatchTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  poolMatchAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  poolMatchInitial: { fontSize: 13, fontWeight: '700', color: SemanticColors.ride },
  poolMatchInfo: { flex: 1 },
  poolMatchName: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  poolMatchRoute: { fontSize: 11, color: Colors.textTertiary },
  poolMatchSave: { fontSize: 14, fontWeight: '800', color: '#2E7D32' },
  poolMatchOverlap: { marginTop: 6 },
  overlapBar: { height: 4, borderRadius: 2, backgroundColor: Colors.borderLight },
  overlapFill: { height: 4, borderRadius: 2, backgroundColor: SemanticColors.ride },
  overlapLabel: { fontSize: 10, color: Colors.textTertiary, marginTop: 2 },
  bookSection: { marginTop: Spacing.l, paddingHorizontal: PAD },
  bookBtn: {
    backgroundColor: SemanticColors.ride,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  bookBtnDisabled: { opacity: 0.5 },
  searchingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bookBtnText: { color: Colors.white, fontSize: 17, fontWeight: '700' },
  bookMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.s,
    paddingHorizontal: 4,
  },
  bookMetaText: { fontSize: 11, color: Colors.textTertiary },
});

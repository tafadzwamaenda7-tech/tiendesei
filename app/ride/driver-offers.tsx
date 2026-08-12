import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  StatusBar,
  Animated,
  TextInput,
  Image,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { StickyBottomBar } from '../../src/components/ride/RideKit';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

interface DriverBid {
  id: string;
  name: string;
  photo: string;
  rating: number;
  rides: number;
  vehicle: string;
  plate: string;
  etaMin: number;
  bidUsd: number;
  distanceKm: number;
  topRated: boolean;
}

const BASE_FARE = 5.0;
const COUNTDOWN_SEC = 30;

const DRIVER_BIDS: DriverBid[] = [
  {
    id: 'd1',
    name: 'Tariro M.',
    photo: 'https://i.pravatar.cc/96?img=12',
    rating: 4.9,
    rides: 1240,
    vehicle: 'Toyota Aqua',
    plate: 'ACK 3981',
    etaMin: 3,
    bidUsd: 5.4,
    distanceKm: 1.2,
    topRated: true,
  },
  {
    id: 'd2',
    name: 'Farai C.',
    photo: 'https://i.pravatar.cc/96?img=15',
    rating: 4.7,
    rides: 980,
    vehicle: 'Honda Fit',
    plate: 'ABK 7842',
    etaMin: 5,
    bidUsd: 5.1,
    distanceKm: 2.1,
    topRated: false,
  },
  {
    id: 'd3',
    name: 'Nyasha D.',
    photo: 'https://i.pravatar.cc/96?img=32',
    rating: 4.8,
    rides: 1560,
    vehicle: 'Suzuki Swift',
    plate: 'ADZ 5120',
    etaMin: 4,
    bidUsd: 4.8,
    distanceKm: 1.8,
    topRated: false,
  },
  {
    id: 'd4',
    name: 'Blessing T.',
    photo: 'https://i.pravatar.cc/96?img=44',
    rating: 4.6,
    rides: 720,
    vehicle: 'Kia Picanto',
    plate: 'ACJ 6640',
    etaMin: 6,
    bidUsd: 4.5,
    distanceKm: 2.6,
    topRated: false,
  },
];

export default function DriverOffersScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { pickup, dropoff, mode, item, recipientName, weight, fare } = useLocalSearchParams<{
    pickup?: string;
    dropoff?: string;
    mode?: string;
    item?: string;
    recipientName?: string;
    weight?: string;
    fare?: string;
  }>();
  const isParcel = mode === 'parcel';
  const {
    activeRide,
    setActiveRide,
    clearActiveRide,
    createRideEscrow,
    addParcelShipment,
    createOrderEscrow,
    dispatchCandidates,
  } = useApp();
  const [declined, setDeclined] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [accepted, setAccepted] = useState<string | null>(null);
  const [watching, setWatching] = useState(true);
  const [seconds, setSeconds] = useState(COUNTDOWN_SEC);
  const [offerUsd, setOfferUsd] = useState(BASE_FARE);
  const [offerInput, setOfferInput] = useState(BASE_FARE.toFixed(2));
  const [offers, setOffers] = useState<DriverBid[]>(DRIVER_BIDS);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const barAnim = useRef(new Animated.Value(1)).current;

  const refreshOffers = useCallback(() => {
    const candidates = dispatchCandidates(activeRide?.id ?? 'RIDE-REQ', 'ride');
    const next = candidates.map((c, i) => {
      const baseFare = isParcel
        ? parseFloat(String(fare ?? '0')) || BASE_FARE
        : (activeRide?.fare?.usd ?? BASE_FARE);
      return {
        id: c.providerId,
        name: c.name,
        photo: `https://i.pravatar.cc/96?img=${((i * 7 + 12) % 60) + 5}`,
        rating: c.rating,
        rides: 600 + i * 150,
        vehicle: c.vehicle,
        plate: `ACK ${3100 + i * 137}`,
        etaMin: c.etaMinutes,
        bidUsd: Math.max(BASE_FARE, Math.round((baseFare - i * 0.5) * 100) / 100),
        distanceKm: c.distanceKm,
        topRated: i === 0,
      };
    });
    if (next.length > 0) setOffers(next);
  }, [dispatchCandidates, activeRide, isParcel, fare]);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 900,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  useEffect(() => {
    refreshOffers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!watching) {
      barAnim.stopAnimation();
      return;
    }
    setSeconds(COUNTDOWN_SEC);
    barAnim.setValue(1);
    let isActive = true;
    const animate = () => {
      Animated.timing(barAnim, {
        toValue: 0,
        duration: COUNTDOWN_SEC * 1000,
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (finished && isActive && watching) {
          setSeconds(COUNTDOWN_SEC);
          barAnim.setValue(1);
          refreshOffers();
          animate();
        }
      });
    };
    animate();
    const timer = setInterval(() => {
      setSeconds((prev) => (prev > 1 ? prev - 1 : COUNTDOWN_SEC));
    }, 1000);
    return () => {
      isActive = false;
      clearInterval(timer);
      barAnim.stopAnimation();
    };
  }, [watching, barAnim, refreshOffers]);

  const activeBids = offers.filter((d) => !declined.includes(d.id));
  const lowestBid =
    activeBids.length > 0 ? Math.min(...activeBids.map((b) => b.bidUsd)) : BASE_FARE;
  const barWidth = barAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  const handleAccept = (driver: DriverBid) => {
    if (accepted) return;
    haptics.impact('medium');
    setAccepted(driver.id);
    if (isParcel) {
      const shipment = addParcelShipment({
        item: item || 'Parcel',
        from: pickup || '123 Main St, Harare',
        to: dropoff || '456 High St, Harare',
        customer: recipientName || 'Recipient',
        orderCostUsd: driver.bidUsd,
        weightKg: parseFloat(weight || '0') || 0,
        quantity: 1,
        courier: driver.name,
      });
      createOrderEscrow(
        shipment.id,
        'parcel',
        {
          payeeId: `driver_${driver.id}`,
          payeeName: driver.name,
          role: 'courier',
          amount: driver.bidUsd,
        },
        driver.bidUsd
      );
    } else if (activeRide) {
      const initials = driver.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      setActiveRide({
        ...activeRide,
        status: 'accepted',
        acceptedBidUsd: driver.bidUsd,
        driver: {
          name: driver.name,
          initials,
          rating: driver.rating,
          rides: driver.rides,
          vehicle: driver.vehicle,
          plate: driver.plate,
          phone: '+263 771 234 567',
        },
      });
      createRideEscrow(
        {
          payeeId: `driver_${driver.id}`,
          payeeName: driver.name,
          role: 'driver',
          amount: driver.bidUsd,
        },
        driver.bidUsd
      );
    }
    setTimeout(() => {
      router.push({
        pathname: '/ride/driver-confirmed',
        params: {
          pickup,
          dropoff,
          driverName: driver.name,
          vehicle: driver.vehicle,
          plate: driver.plate,
          bidUsd: String(driver.bidUsd),
          mode: isParcel ? 'parcel' : 'ride',
        },
      });
    }, 600);
  };

  const handleDecline = (driver: DriverBid) => {
    if (accepted) return;
    haptics.selection();
    setDeclined((prev) => [...prev, driver.id]);
  };

  const handleExitSearch = () => {
    haptics.impact('medium');
    clearActiveRide();
    router.replace('/ride');
  };

  const handleIncreaseOffer = () => {
    haptics.impact('light');
    setWatching(true);
    setSeconds(COUNTDOWN_SEC);
    barAnim.setValue(1);
    refreshOffers();
  };

  const QUICK_OFFERS = [0.5, 1.0, 2.0, 5.0];

  const commitOffer = (next: number) => {
    const clamped = Math.max(BASE_FARE, Math.round(next * 100) / 100);
    haptics.impact('light');
    setOfferUsd(clamped);
    setOfferInput(clamped.toFixed(2));
    setWatching(true);
    setSeconds(COUNTDOWN_SEC);
    barAnim.setValue(1);
    refreshOffers();
  };

  const handleOfferInputSubmit = () => {
    const parsed = parseFloat(offerInput);
    if (!Number.isNaN(parsed) && parsed >= BASE_FARE) {
      commitOffer(parsed);
    } else {
      setOfferInput(offerUsd.toFixed(2));
      haptics.notification('error');
    }
  };

  const inBudget = (bidUsd: number) => bidUsd <= offerUsd;

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle}>{isParcel ? 'Courier Offers' : 'Driver Offers'}</Text>
          <Text style={s.headerSub} numberOfLines={1}>
            {pickup} → {dropoff}
          </Text>
        </View>
        <TouchableOpacity style={s.refreshBtn} activeOpacity={0.7} onPress={handleIncreaseOffer}>
          <Icon name="refresh" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.countdownCard}>
          <View style={s.countdownRow}>
            <View style={s.radarWrap}>
              <Animated.View style={[s.radarRing, { transform: [{ scale: pulseAnim }] }]} />
              <View style={s.radarCore}>
                <Icon name="radio" size={22} color={SemanticColors.ride} />
              </View>
            </View>
            <View style={s.countdownInfo}>
              <Text style={s.countdownTitle}>
                {isParcel ? 'Waiting for courier offers' : 'Finding the best price'}
              </Text>
              <Text style={s.countdownSub}>
                {activeBids.length} {isParcel ? 'courier' : 'driver'}
                {activeBids.length !== 1 ? 's' : ''} bidding · lowest ${lowestBid.toFixed(2)}
              </Text>
            </View>
            <TouchableOpacity
              style={s.pauseBtn}
              onPress={() => {
                setWatching((w) => !w);
                haptics.selection();
              }}
            >
              <Icon name={watching ? 'pause' : 'play'} size={14} color={SemanticColors.ride} />
              <Text style={s.pauseText}>{watching ? 'Pause' : 'Resume'}</Text>
            </TouchableOpacity>
          </View>
          <View style={s.barTrack}>
            <Animated.View style={[s.barFill, { width: barWidth }]} />
          </View>
          <View style={s.barMeta}>
            <Text style={s.barMetaText}>{watching ? 'Refreshing offers in' : 'Search paused'}</Text>
            <Text style={s.barCount}>{seconds}s</Text>
          </View>
        </View>

        <View style={s.offerCard}>
          <View style={s.offerCardHeader}>
            <Text style={s.offerCardTitle}>Your max offer</Text>
            <Text style={s.offerCardSub}>Drivers at or below your max appear as available.</Text>
          </View>
          <View style={s.offerCardRow}>
            <View style={s.offerInputWrap}>
              <Text style={s.offerCurrency}>$</Text>
              <TextInput
                style={s.offerInput}
                value={offerInput}
                onChangeText={setOfferInput}
                onSubmitEditing={handleOfferInputSubmit}
                onBlur={handleOfferInputSubmit}
                keyboardType="decimal-pad"
                returnKeyType="done"
                accessibilityLabel="Your maximum offer in dollars"
              />
            </View>
            <View style={s.quickRow}>
              {QUICK_OFFERS.map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={s.quickBtn}
                  activeOpacity={0.7}
                  onPress={() => commitOffer(offerUsd + amt)}
                  accessibilityLabel={`Add ${amt} dollars to your offer`}
                >
                  <Text style={s.quickBtnText}>+${amt.toFixed(2)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={s.offerBudgetRow}>
            <Icon name="pricetag" size={13} color={Colors.success} />
            <Text style={s.offerBudgetText}>
              {offerUsd <= lowestBid
                ? `Lowest offer is $${lowestBid.toFixed(2)} — bump your max to match it.`
                : `${activeBids.filter((b) => inBudget(b.bidUsd)).length} of ${activeBids.length} offers fit your budget.`}
            </Text>
          </View>
        </View>

        <View style={s.sectionHead}>
          <Text style={s.sectionTitle}>
            {isParcel ? 'Choose your courier' : 'Choose your driver'}
          </Text>
          <Text style={s.sectionSub}>
            Compare offers and pick the one you like. You only pay the agreed fare.
          </Text>
        </View>

        {activeBids.length === 0 ? (
          <View style={s.emptyCard}>
            <View style={s.emptyIcon}>
              <Icon name="refresh" size={28} color={SemanticColors.ride} />
            </View>
            <Text style={s.emptyTitle}>No more offers</Text>
            <Text style={s.emptySub}>Increase your offer or wait for new drivers to join.</Text>
            <TouchableOpacity style={s.emptyExitBtn} activeOpacity={0.8} onPress={handleExitSearch}>
              <Icon name="close-circle" size={16} color={SemanticColors.ride} />
              <Text style={s.emptyExitText}>Cancel this request</Text>
            </TouchableOpacity>
          </View>
        ) : (
          activeBids.map((driver) => {
            const isExpanded = expanded === driver.id;
            const saving = BASE_FARE - driver.bidUsd;
            const overBudget = !inBudget(driver.bidUsd);
            return (
              <View
                key={driver.id}
                style={[
                  s.bidCard,
                  Shadow.md,
                  accepted === driver.id && s.bidCardAccepted,
                  overBudget && s.bidCardOver,
                ]}
              >
                <TouchableOpacity
                  style={s.bidTop}
                  activeOpacity={0.85}
                  onPress={() => setExpanded(isExpanded ? null : driver.id)}
                  disabled={!!accepted}
                >
                  <View style={s.driverRow}>
                    <View style={s.avatar}>
                      <Image source={{ uri: driver.photo }} style={s.avatarImg} />
                      <LinearGradient
                        colors={['transparent', 'rgba(15,23,42,0.35)']}
                        style={s.avatarShade}
                      />
                      <View style={s.avatarStatus}>
                        <View style={s.avatarStatusDot} />
                      </View>
                    </View>
                    <View style={s.driverInfo}>
                      <View style={s.nameRow}>
                        <Text style={s.driverName} numberOfLines={1}>
                          {driver.name}
                        </Text>
                        {driver.topRated && (
                          <View style={s.bestPill}>
                            <Icon name="star" size={10} color="#B45309" />
                            <Text style={s.bestPillText}>Best</Text>
                          </View>
                        )}
                      </View>
                      <View style={s.metaRow}>
                        <Icon name="star" size={12} color={Colors.star} />
                        <Text style={s.metaText}>{driver.rating.toFixed(1)}</Text>
                        <View style={s.dot} />
                        <Text style={s.metaText}>{driver.rides.toLocaleString()} rides</Text>
                      </View>
                      <Text style={s.vehicleText} numberOfLines={1}>
                        {driver.vehicle} · {driver.plate}
                      </Text>
                    </View>
                    <View style={s.bidCol}>
                      <Text style={s.bidAmount}>${driver.bidUsd.toFixed(2)}</Text>
                      {saving > 0 ? (
                        <Text style={s.saveText}>Save ${saving.toFixed(2)}</Text>
                      ) : (
                        <Text style={s.saveTextMuted}>Market rate</Text>
                      )}
                    </View>
                  </View>
                  <View style={s.etaRow}>
                    <View style={s.etaChip}>
                      <Icon name="time" size={13} color={Colors.textSecondary} />
                      <Text style={s.etaChipText}>{driver.etaMin} min away</Text>
                    </View>
                    <View style={s.etaChip}>
                      <Icon name="navigate" size={13} color={Colors.textSecondary} />
                      <Text style={s.etaChipText}>{driver.distanceKm.toFixed(1)} km</Text>
                    </View>
                    <View style={s.expandChip}>
                      <Icon
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={14}
                        color={Colors.textTertiary}
                      />
                      <Text style={s.expandChipText}>{isExpanded ? 'Hide' : 'Details'}</Text>
                    </View>
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={s.details}>
                    <View style={s.detailRow}>
                      <Icon name="shield-checkmark" size={15} color={Colors.success} />
                      <Text style={s.detailText}>Verified · Background checked</Text>
                    </View>
                    <View style={s.detailRow}>
                      <Icon name="time" size={15} color={Colors.textTertiary} />
                      <Text style={s.detailText}>Arrives in {driver.etaMin} minutes</Text>
                    </View>
                    <View style={s.detailRow}>
                      <Icon name="navigate" size={15} color={Colors.textTertiary} />
                      <Text style={s.detailText}>{driver.distanceKm.toFixed(1)} km away</Text>
                    </View>
                  </View>
                )}

                {accepted === driver.id ? (
                  <View style={s.acceptedBanner}>
                    <Icon name="checkmark-circle" size={16} color={Colors.white} />
                    <Text style={s.acceptedText}>Offer accepted · Driver confirmed</Text>
                  </View>
                ) : overBudget ? (
                  <View style={s.overRow}>
                    <Pressable
                      style={({ pressed }) => [s.raiseBtn, pressed && s.btnPressed]}
                      onPress={() => commitOffer(driver.bidUsd)}
                      disabled={!!accepted}
                    >
                      <Icon name="trending-up" size={15} color={SemanticColors.ride} />
                      <Text style={s.raiseText}>Match ${driver.bidUsd.toFixed(2)}</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [s.declineBtn, pressed && s.btnPressed]}
                      onPress={() => handleDecline(driver)}
                      disabled={!!accepted}
                    >
                      <Text style={s.declineText}>Decline</Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={s.actionRow}>
                    <Pressable
                      style={({ pressed }) => [s.declineBtn, pressed && s.btnPressed]}
                      onPress={() => handleDecline(driver)}
                      disabled={!!accepted}
                    >
                      <Text style={s.declineText}>Decline</Text>
                    </Pressable>
                    <Pressable
                      style={({ pressed }) => [s.acceptBtn, pressed && s.btnPressed]}
                      onPress={() => handleAccept(driver)}
                      disabled={!!accepted}
                    >
                      <Text style={s.acceptText}>Accept</Text>
                      <Icon name="arrow-forward" size={16} color={Colors.white} />
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={s.infoCard}>
          <Icon name="information-circle" size={18} color={SemanticColors.ride} />
          <Text style={s.infoText}>
            Fares are the driver's final bid. No extra charges after acceptance.
          </Text>
        </View>
        <View style={{ height: Spacing.l }} />
      </ScrollView>

      <StickyBottomBar>
        <View style={s.offerRow}>
          <View style={s.offerSummary}>
            <Text style={s.offerLabel}>Current round</Text>
            <Text style={s.offerValue}>
              {activeBids.length} offers · lowest ${lowestBid.toFixed(2)}
            </Text>
          </View>
          <TouchableOpacity
            style={[s.offerBtn, activeBids.length === 0 && s.offerBtnMuted]}
            activeOpacity={0.85}
            onPress={handleIncreaseOffer}
            disabled={!!accepted}
          >
            <Icon name="trending-up" size={18} color={Colors.white} />
            <Text style={s.offerBtnText}>Increase offer</Text>
          </TouchableOpacity>
        </View>
      </StickyBottomBar>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: Spacing.s },
  headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1, maxWidth: 220 },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: Spacing.m },

  countdownCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.md,
  },

  offerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
    ...Shadow.md,
  },
  offerCardHeader: { marginBottom: Spacing.m },
  offerCardTitle: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
  offerCardSub: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  offerCardRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  offerInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 48,
    width: 96,
  },
  offerCurrency: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  offerInput: {
    flex: 1,
    ...Typography.title3,
    color: Colors.textPrimary,
    fontWeight: '800',
    padding: 0,
    marginLeft: 4,
  },
  quickRow: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  quickBtn: {
    backgroundColor: SemanticColors.rideLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.ms,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickBtnText: { ...Typography.caption1, color: SemanticColors.ride, fontWeight: '800' },
  offerBudgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.m,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  offerBudgetText: { flex: 1, ...Typography.caption2, color: Colors.success, fontWeight: '600' },

  countdownRow: { flexDirection: 'row', alignItems: 'center' },
  radarWrap: {
    position: 'relative',
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radarRing: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: SemanticColors.ride + '14',
  },
  radarCore: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownInfo: { flex: 1, marginLeft: Spacing.m },
  countdownTitle: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
  countdownSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  pauseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: SemanticColors.rideLight,
    paddingHorizontal: Spacing.s,
    height: 30,
    borderRadius: BorderRadius.full,
  },
  pauseText: { ...Typography.caption1, color: SemanticColors.ride, fontWeight: '700' },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surfaceSecondary,
    marginTop: Spacing.m,
    overflow: 'hidden',
  },
  barFill: { height: 6, borderRadius: 3, backgroundColor: SemanticColors.ride },
  barMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  barMetaText: { ...Typography.caption2, color: Colors.textTertiary },
  barCount: { ...Typography.caption1, color: SemanticColors.ride, fontWeight: '800' },

  sectionHead: { marginTop: Spacing.l, marginBottom: Spacing.s },
  sectionTitle: { ...Typography.title3, color: Colors.textPrimary },
  sectionSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2, lineHeight: 18 },

  emptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadow.xs,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary, marginTop: Spacing.m },
  emptySub: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: 2,
    textAlign: 'center',
  },
  emptyExitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: Spacing.m,
    backgroundColor: SemanticColors.rideLight,
    paddingHorizontal: Spacing.m,
    height: 44,
    borderRadius: BorderRadius.full,
  },
  emptyExitText: { ...Typography.subheadline, color: SemanticColors.ride, fontWeight: '700' },

  bidCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    marginTop: Spacing.m,
    padding: Spacing.m,
  },
  bidCardAccepted: { borderWidth: 1.5, borderColor: Colors.success },
  bidCardOver: { opacity: 0.88 },
  bidTop: { gap: Spacing.m },
  driverRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImg: { width: '100%', height: '100%' },
  avatarShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 18 },
  avatarStatus: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarStatusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  driverInfo: { flex: 1, marginLeft: Spacing.m },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  driverName: { ...Typography.headline, color: Colors.textPrimary },
  bestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  bestPillText: { ...Typography.caption2, color: '#B45309', fontWeight: '800' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  metaText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textTertiary,
    marginHorizontal: 2,
  },
  vehicleText: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  bidCol: { alignItems: 'flex-end' },
  bidAmount: { ...Typography.headline, color: Colors.textPrimary, fontSize: 19, fontWeight: '800' },
  saveText: { ...Typography.caption2, color: Colors.success, fontWeight: '700', marginTop: 2 },
  saveTextMuted: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  etaRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  etaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    height: 28,
    borderRadius: BorderRadius.full,
  },
  etaChipText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  expandChip: { flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 'auto' },
  expandChipText: { ...Typography.caption2, color: Colors.textTertiary },

  details: {
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    gap: Spacing.xs,
  },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  detailText: { ...Typography.caption1, color: Colors.textSecondary },

  actionRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.m },
  overRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.m },
  raiseBtn: {
    flex: 1.4,
    height: 46,
    borderRadius: BorderRadius.m,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.rideLight,
    borderWidth: 1.5,
    borderColor: SemanticColors.ride,
  },
  raiseText: { ...Typography.subheadline, color: SemanticColors.ride, fontWeight: '700' },
  declineBtn: {
    flex: 1,
    height: 46,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
  },
  declineText: { ...Typography.subheadline, color: Colors.textSecondary, fontWeight: '700' },
  acceptBtn: {
    flex: 1.4,
    height: 46,
    borderRadius: BorderRadius.m,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: SemanticColors.ride,
  },
  acceptText: { ...Typography.subheadline, color: Colors.white, fontWeight: '700' },
  btnPressed: { opacity: 0.85 },
  acceptedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.s,
    paddingVertical: Spacing.s,
    marginTop: Spacing.m,
  },
  acceptedText: { ...Typography.caption1, color: Colors.white, fontWeight: '700' },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.l,
  },
  infoText: { flex: 1, ...Typography.caption1, color: Colors.textSecondary, lineHeight: 17 },

  offerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  offerSummary: { flex: 1 },
  offerLabel: { ...Typography.caption2, color: Colors.textTertiary },
  offerValue: {
    ...Typography.subheadline,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: 1,
  },
  offerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.ride,
    borderRadius: BorderRadius.m,
    height: 50,
    paddingHorizontal: Spacing.l,
    ...Shadow.md,
  },
  offerBtnMuted: { opacity: 0.5 },
  offerBtnText: { ...Typography.headline, color: Colors.white, fontWeight: '700' },
});

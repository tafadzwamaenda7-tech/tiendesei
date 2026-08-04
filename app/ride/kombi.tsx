import React, { useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { haptics } from '../../src/utils/haptics';
import {
  MOCK_ROUTES,
  NEARBY_STOPS,
  VEHICLE_META,
  LIVE_STATUS_META,
  CROWD_META,
  VehicleType,
  KombiRoute,
} from '../../src/data/kombiMock';
import { fillUpCountdown, KombiVehicleState } from '../../src/services/kombiEngine';

const DATES = ['Today, 10 Aug', 'Tomorrow, 11 Aug', 'Sat, 12 Aug'];

export default function KombiSearchScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();

  const [vehicleType, setVehicleType] = useState<VehicleType>('kombi');
  const [from, setFrom] = useState('CBD, Harare');
  const [to, setTo] = useState('Mbare, Harare');
  const [dateIndex, setDateIndex] = useState(0);
  const [searched, setSearched] = useState(false);
  const [waitlistRoute, setWaitlistRoute] = useState<KombiRoute | null>(null);

  const meta = VEHICLE_META[vehicleType];
  const routes = useMemo(
    () => MOCK_ROUTES.filter((r) => r.vehicleType === vehicleType),
    [vehicleType]
  );

  const handleSearch = () => {
    haptics.impact('light');
    setSearched(true);
  };

  const openRoute = (route: KombiRoute) => {
    haptics.impact('light');
    router.push({
      pathname: '/ride/kombi-seats',
      params: { routeId: route.id },
    });
  };

  const openWaitlist = (route: KombiRoute) => {
    haptics.impact('light');
    setWaitlistRoute(route);
  };

  const joinWaitlist = () => {
    haptics.notification('success');
    const route = waitlistRoute;
    setWaitlistRoute(null);
    if (!route) return;
    router.push({
      pathname: '/ride/kombi-ticket',
      params: { routeId: route.id, mode: 'waitlist', queue: '3' },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => safeBack()}
          style={styles.iconBtn}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Kombi & Bus</Text>
          <Text style={styles.headerSub}>Book a seat in seconds</Text>
        </View>
        <TouchableOpacity
          style={styles.iconBtn}
          accessibilityRole="button"
          accessibilityLabel="Help"
        >
          <Icon name="help-circle" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.typeToggle}>
          {(['kombi', 'bus'] as const).map((type) => {
            const active = vehicleType === type;
            const m = VEHICLE_META[type];
            return (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeOption,
                  active && { backgroundColor: m.color, borderColor: m.color },
                ]}
                activeOpacity={0.85}
                onPress={() => {
                  setVehicleType(type);
                  haptics.selection();
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Icon
                  name={m.icon}
                  size={18}
                  color={active ? '#FFFFFF' : m.color}
                  family="material-community"
                />
                <View>
                  <Text style={[styles.typeLabel, active && styles.typeLabelActive]}>
                    {m.label}
                  </Text>
                  <Text style={[styles.typeCapacity, active && styles.typeCapacityActive]}>
                    {m.capacity}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.searchCard, Shadow.sm]}>
          <View style={styles.field}>
            <View style={[styles.fieldIcon, { backgroundColor: Colors.successLight }]}>
              <Icon name="ellipse" size={10} color={Colors.success} />
            </View>
            <View style={styles.fieldBody}>
              <Text style={styles.fieldLabel}>From</Text>
              <TextInput
                style={styles.fieldInput}
                value={from}
                onChangeText={setFrom}
                placeholder="Starting point"
                placeholderTextColor={Colors.textTertiary}
                accessibilityLabel="From location"
              />
            </View>
          </View>

          <View style={styles.swapRow}>
            <View style={styles.fieldLine} />
            <TouchableOpacity
              style={styles.swapBtn}
              onPress={() => {
                setFrom(to);
                setTo(from);
                haptics.selection();
              }}
              accessibilityRole="button"
              accessibilityLabel="Swap locations"
            >
              <Icon name="swap-vertical" size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
            <View style={styles.fieldLine} />
          </View>

          <View style={styles.field}>
            <View style={[styles.fieldIcon, { backgroundColor: Colors.errorLight }]}>
              <Icon name="location" size={14} color={Colors.error} />
            </View>
            <View style={styles.fieldBody}>
              <Text style={styles.fieldLabel}>To</Text>
              <TextInput
                style={styles.fieldInput}
                value={to}
                onChangeText={setTo}
                placeholder="Destination"
                placeholderTextColor={Colors.textTertiary}
                accessibilityLabel="To location"
              />
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.field}>
            <View style={[styles.fieldIcon, { backgroundColor: Colors.infoLight }]}>
              <Icon name="calendar" size={14} color={Colors.info} />
            </View>
            <View style={styles.fieldBody}>
              <Text style={styles.fieldLabel}>Departure date</Text>
              <Text style={styles.fieldDate}>{DATES[dateIndex]}</Text>
            </View>
            <View style={styles.dateChips}>
              {DATES.map((d, i) => (
                <TouchableOpacity
                  key={d}
                  style={[
                    styles.dateChip,
                    dateIndex === i && { backgroundColor: Colors.info, borderColor: Colors.info },
                  ]}
                  onPress={() => {
                    setDateIndex(i);
                    haptics.selection();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: dateIndex === i }}
                >
                  <Text style={[styles.dateChipText, dateIndex === i && styles.dateChipTextActive]}>
                    {d.split(', ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.searchBtn, { backgroundColor: meta.color }]}
            onPress={handleSearch}
            accessibilityRole="button"
          >
            <Icon name="search" size={18} color="#FFFFFF" />
            <Text style={styles.searchBtnText}>Search Routes</Text>
          </TouchableOpacity>
        </View>

        {!searched ? (
          <>
            <Text style={styles.sectionTitle}>Nearby Stops</Text>
            <View style={styles.stopsList}>
              {NEARBY_STOPS.map((stop) => {
                const crowd = CROWD_META[stop.crowd];
                return (
                  <TouchableOpacity
                    key={stop.id}
                    style={[styles.stopCard, Shadow.xs]}
                    onPress={() => {
                      setFrom(`${stop.name}, Harare`);
                      haptics.selection();
                    }}
                    accessibilityRole="button"
                  >
                    <View style={styles.stopIcon}>
                      <Icon name="bus" size={18} color={Colors.info} family="material-community" />
                    </View>
                    <View style={styles.stopInfo}>
                      <Text style={styles.stopName}>{stop.name}</Text>
                      <Text style={styles.stopMeta}>
                        {stop.distanceKm.toFixed(1)} km away · {stop.routes} routes
                      </Text>
                    </View>
                    <View style={[styles.crowdBadge, { backgroundColor: crowd.bg }]}>
                      <Icon name={crowd.icon} size={12} color={crowd.color} />
                      <Text style={[styles.crowdBadgeText, { color: crowd.color }]}>
                        {crowd.label}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        ) : (
          <>
            <View style={styles.resultsHeader}>
              <Text style={styles.sectionTitle}>{meta.label} Routes</Text>
              <Text style={styles.resultsCount}>{routes.length} found</Text>
            </View>
            {routes.map((route) => {
              const live = LIVE_STATUS_META[route.liveStatus];
              const crowd = CROWD_META[route.crowd];
              const isFull = route.liveStatus === 'full';
              const vehicleState: KombiVehicleState = {
                routeId: route.id,
                driverId: route.vehiclePlate,
                driverName: route.driverName,
                vehiclePlate: route.vehiclePlate,
                currentStopIndex: 0,
                occupancy: route.totalSeats - route.availableSeats,
                totalSeats: route.totalSeats,
                etaToNextStop: route.etaToStopMin,
                passengersAlightingAtNextStop: 2,
                isApproaching: route.liveStatus === 'approaching',
                status: route.liveStatus,
                timeAtRankMin: Math.max(3, route.etaToStopMin > 10 ? 8 : 4),
                departed: false,
                conductorLocked: false,
              };
              const fill = fillUpCountdown(vehicleState);
              return (
                <TouchableOpacity
                  key={route.id}
                  style={[styles.routeCard, Shadow.sm]}
                  activeOpacity={0.9}
                  onPress={() => (isFull ? openWaitlist(route) : openRoute(route))}
                  accessibilityRole="button"
                  accessibilityLabel={`${route.from} to ${route.to}, ${route.priceUsd} dollars, ${route.availableSeats} seats available`}
                >
                  <View style={styles.routeTopRow}>
                    <View style={[styles.routeIcon, { backgroundColor: meta.bg }]}>
                      <Icon
                        name={meta.icon}
                        size={22}
                        color={meta.color}
                        family="material-community"
                      />
                    </View>
                    <View style={styles.routeNames}>
                      <Text style={styles.routeName} numberOfLines={1}>
                        {route.from.split(',')[0]} → {route.to.split(',')[0]}
                      </Text>
                      <View style={styles.routeTimes}>
                        <Icon name="time" size={12} color={Colors.textTertiary} />
                        <Text style={styles.routeTimeText}>
                          {route.departureTime} — {route.arrivalTime}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.priceCol}>
                      <Text style={styles.price}>${route.priceUsd.toFixed(2)}</Text>
                      <Text style={styles.pricePer}>per seat</Text>
                    </View>
                  </View>

                  <View style={styles.badgesRow}>
                    <View style={[styles.liveBadge, { backgroundColor: live.bg }]}>
                      <Icon name={live.icon} size={12} color={live.color} />
                      <Text style={[styles.liveBadgeText, { color: live.color }]}>
                        {live.label}
                      </Text>
                    </View>
                    <View style={[styles.crowdBadge, { backgroundColor: crowd.bg }]}>
                      <Icon name={crowd.icon} size={12} color={crowd.color} />
                      <Text style={[styles.crowdBadgeText, { color: crowd.color }]}>
                        {crowd.label}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.seatsRow}>
                    <View style={styles.seatStat}>
                      <Icon
                        name="chair-rolling"
                        size={14}
                        color={isFull ? Colors.error : Colors.success}
                        family="material-community"
                      />
                      <Text
                        style={[
                          styles.seatStatText,
                          { color: isFull ? Colors.error : Colors.success },
                        ]}
                      >
                        {isFull
                          ? 'No seats left'
                          : `${route.availableSeats}/${route.totalSeats} seats`}
                      </Text>
                    </View>
                    <Text style={styles.countdown}>{route.departureCountdown}</Text>
                  </View>

                  {fill.suggestDiscount && !isFull && (
                    <View style={styles.discountBanner}>
                      <Icon name="pricetag" size={14} color={Colors.success} />
                      <Text style={styles.discountText}>
                        Fill-up deal · 20% fill · ${fill.discountUsd.toFixed(2)} off seats now
                      </Text>
                    </View>
                  )}

                  <View style={styles.routeFooter}>
                    <View style={styles.driverMini}>
                      <View style={styles.driverAvatar}>
                        <Text style={styles.driverAvatarText}>{route.driverName.charAt(0)}</Text>
                      </View>
                      <View>
                        <Text style={styles.driverName}>{route.driverName}</Text>
                        <Text style={styles.plateText}>{route.vehiclePlate}</Text>
                      </View>
                    </View>
                    <View style={styles.bookWrap}>
                      <Text style={styles.etaText}>ETA {route.etaToStopMin} min</Text>
                      <Pressable
                        style={({ pressed }) => [
                          styles.bookBtn,
                          { backgroundColor: meta.color },
                          isFull && styles.bookBtnDisabled,
                          pressed && styles.bookBtnPressed,
                        ]}
                        onPress={() => (isFull ? openWaitlist(route) : openRoute(route))}
                        accessibilityRole="button"
                      >
                        <Text style={styles.bookBtnText}>
                          {isFull ? 'Join Waitlist' : 'Book Seat'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}
      </ScrollView>

      <Modal
        transparent
        visible={!!waitlistRoute}
        animationType="fade"
        onRequestClose={() => setWaitlistRoute(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setWaitlistRoute(null)}>
          <Pressable style={[styles.modalCard, Shadow.lg]}>
            <View style={styles.modalIconWrap}>
              <Icon
                name="account-group"
                size={26}
                color={Colors.warning}
                family="material-community"
              />
            </View>
            <Text style={styles.modalTitle}>Route is full</Text>
            <Text style={styles.modalSubtitle}>
              {waitlistRoute?.from.split(',')[0]} → {waitlistRoute?.to.split(',')[0]} ·{' '}
              {waitlistRoute?.departureTime}
            </Text>

            <View style={styles.queueCard}>
              <Text style={styles.queueLabel}>Your queue position</Text>
              <View style={styles.queueRow}>
                <Text style={styles.queueNumber}>#3</Text>
                <View style={styles.queueMeta}>
                  <Text style={styles.queueText}>Estimated wait: 10–15 min</Text>
                  <Text style={styles.queueSub}>2 passengers alighting at your stop</Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.modalConfirm, { backgroundColor: meta.color }]}
              onPress={joinWaitlist}
              accessibilityRole="button"
            >
              <Icon name="account-plus" size={18} color="#FFFFFF" family="material-community" />
              <Text style={styles.modalConfirmText}>Join Waitlist</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalDone}
              onPress={() => setWaitlistRoute(null)}
              accessibilityRole="button"
            >
              <Text style={styles.modalDoneText}>Not now</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F5F5' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: '#F5F5F5',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    ...Shadow.xs,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  headerSub: { ...Typography.caption2, color: Colors.textTertiary },
  content: { paddingHorizontal: Spacing.m, paddingBottom: Spacing.xxxl },

  typeToggle: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.xs },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.m,
  },
  typeLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  typeLabelActive: { color: '#FFFFFF' },
  typeCapacity: { ...Typography.caption2, color: Colors.textTertiary },
  typeCapacityActive: { color: 'rgba(255,255,255,0.85)' },

  searchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  field: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
  fieldIcon: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  fieldBody: { flex: 1 },
  fieldLabel: { ...Typography.caption2, color: Colors.textTertiary },
  fieldInput: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    padding: 0,
    marginTop: 2,
  },
  fieldDate: { ...Typography.subhead, color: Colors.textPrimary, marginTop: 2 },
  swapRow: { flexDirection: 'row', alignItems: 'center' },
  fieldLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: Colors.border },
  swapBtn: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.s,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  dateChips: { flexDirection: 'row', gap: Spacing.xs },
  dateChip: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSecondary,
  },
  dateChipText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  dateChipTextActive: { color: '#FFFFFF' },
  searchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    borderRadius: BorderRadius.m,
    height: 50,
    marginTop: Spacing.m,
  },
  searchBtnText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },

  sectionTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.xl,
    marginBottom: Spacing.m,
  },
  resultsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  resultsCount: { ...Typography.caption1, color: Colors.textTertiary },

  stopsList: { gap: Spacing.s },
  stopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
  },
  stopIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  stopInfo: { flex: 1 },
  stopName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  stopMeta: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  crowdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  crowdBadgeText: { ...Typography.caption2, fontWeight: '700' },

  routeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  routeTopRow: { flexDirection: 'row', alignItems: 'center' },
  routeIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  routeNames: { flex: 1 },
  routeName: { ...Typography.headline, color: Colors.textPrimary },
  routeTimes: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  routeTimeText: { ...Typography.caption1, color: Colors.textTertiary },
  priceCol: { alignItems: 'flex-end' },
  price: { ...Typography.priceLarge, color: Colors.textPrimary },
  pricePer: { ...Typography.caption2, color: Colors.textTertiary },

  badgesRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.m },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  liveBadgeText: { ...Typography.caption2, fontWeight: '700' },

  seatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
    paddingTop: Spacing.ms,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  seatStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seatStatText: { ...Typography.caption1, fontWeight: '600' },
  countdown: { ...Typography.caption1, color: Colors.textTertiary },
  discountBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginTop: Spacing.m,
  },
  discountText: { ...Typography.caption1, color: Colors.success, fontWeight: '700' },

  routeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
    paddingTop: Spacing.ms,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  driverMini: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  driverAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: { ...Typography.subhead, color: Colors.primary, fontWeight: '800' },
  driverName: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '600' },
  plateText: { ...Typography.caption2, color: Colors.textTertiary },
  bookWrap: { alignItems: 'flex-end', gap: 4 },
  etaText: { ...Typography.caption2, color: Colors.textTertiary },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    height: 38,
    borderRadius: BorderRadius.m,
  },
  bookBtnDisabled: { opacity: 0.8 },
  bookBtnPressed: { opacity: 0.85 },
  bookBtnText: { ...Typography.subhead, color: '#FFFFFF', fontWeight: '700' },

  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.l,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  modalTitle: { ...Typography.title3, textAlign: 'center' },
  modalSubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xxxs,
  },
  queueCard: {
    alignSelf: 'stretch',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  queueLabel: { ...Typography.caption2, color: Colors.textTertiary },
  queueRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.s },
  queueNumber: { ...Typography.stat, color: Colors.warning, marginRight: Spacing.m },
  queueMeta: { flex: 1 },
  queueText: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  queueSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  modalConfirm: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    alignSelf: 'stretch',
    borderRadius: BorderRadius.m,
    height: 50,
    marginTop: Spacing.m,
  },
  modalConfirmText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },
  modalDone: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    marginTop: Spacing.xs,
  },
  modalDoneText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '600' },
});

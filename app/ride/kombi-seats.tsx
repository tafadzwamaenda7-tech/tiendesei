import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Switch,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { haptics } from '../../src/utils/haptics';
import {
  MOCK_ROUTES,
  VEHICLE_META,
  buildSeatMap,
  occupiedSeatsFor,
  suggestSeat,
  Seat,
  KombiRoute,
} from '../../src/data/kombiMock';

type Preference = 'window' | 'aisle' | 'middle' | 'none';

const PREFERENCE_OPTIONS: { id: Preference; label: string }[] = [
  { id: 'window', label: 'Window' },
  { id: 'aisle', label: 'Aisle' },
  { id: 'middle', label: 'Middle' },
  { id: 'none', label: 'No preference' },
];

const MAX_SEATS = 4;

export default function KombiSeatsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { routeId } = useLocalSearchParams<{ routeId: string }>();

  const route: KombiRoute = useMemo(
    () => MOCK_ROUTES.find((r) => r.id === routeId) ?? MOCK_ROUTES[0],
    [routeId]
  );
  const meta = VEHICLE_META[route.vehicleType];
  const isKombi = route.vehicleType === 'kombi';

  const initialSeats = useMemo(
    () => buildSeatMap(route.vehicleType, occupiedSeatsFor(route)),
    [route]
  );
  const [seats, setSeats] = useState<Seat[]>(initialSeats);
  const [selected, setSelected] = useState<number[]>([]);
  const [preference, setPreference] = useState<Preference>('none');
  const [suggested, setSuggested] = useState<number | null>(null);
  const [stopAlerts, setStopAlerts] = useState(true);
  const [alightEarly, setAlightEarly] = useState(false);
  const [boardingStopIdx, setBoardingStopIdx] = useState(0);
  const [alightingStopIdx, setAlightingStopIdx] = useState(route.stops.length - 1);
  const [turnoverOpen, setTurnoverOpen] = useState(false);

  const cols = isKombi ? 3 : 5;
  const rows = isKombi ? 5 : 6;

  useEffect(() => {
    setSeats(buildSeatMap(route.vehicleType, occupiedSeatsFor(route)));
    setSelected([]);
    setSuggested(null);
    setPreference('none');
    setBoardingStopIdx(0);
    setAlightingStopIdx(route.stops.length - 1);
    setTurnoverOpen(false);
  }, [route]);

  const boardingStop = route.stops[boardingStopIdx];
  const alightingStop = route.stops[alightingStopIdx];

  // KOMBI-009 Turnover: passengers alighting before our stop free up seats
  const turnoverSeats = useMemo(() => {
    if (alightingStopIdx <= boardingStopIdx) return 0;
    const ahead = route.stops.slice(boardingStopIdx + 1, alightingStopIdx);
    return ahead.reduce((sum, st) => sum + (st.etaMin % 3), 0) + 2;
  }, [route, boardingStopIdx, alightingStopIdx]);

  const applyPreference = (pref: Preference) => {
    haptics.selection();
    setPreference(pref);
    if (pref === 'none') {
      setSuggested(null);
      return;
    }
    const match = suggestSeat(seats, pref, selected);
    setSuggested(match?.number ?? null);
  };

  const toggleSeat = (seat: Seat) => {
    if (seat.status === 'occupied') return;
    haptics.impact('light');
    setSelected((prev) => {
      if (prev.includes(seat.number)) {
        return prev.filter((n) => n !== seat.number);
      }
      if (prev.length >= MAX_SEATS) return prev;
      return [...prev, seat.number];
    });
    if (suggested === seat.number) setSuggested(null);
  };

  const isSeatState = (seat: Seat) => {
    if (seat.status === 'occupied') return 'occupied';
    if (selected.includes(seat.number)) return 'selected';
    if (suggested === seat.number) return 'suggested';
    return 'available';
  };

  const seatCounts = useMemo(() => {
    const available = seats.filter((s) => s.status === 'available').length;
    return { available, occupied: seats.length - available };
  }, [seats]);

  const alightingPassengers = route.stops.length > 2 ? 2 + (route.stops.length % 3) : 2;
  const seatsAfterAlighting = seatCounts.available + turnoverSeats;

  const total = selected.length * route.priceUsd;

  const handleBook = () => {
    if (selected.length === 0) return;
    haptics.impact('medium');
    router.push({
      pathname: '/ride/kombi-ticket',
      params: {
        routeId: route.id,
        seats: selected.join(','),
        total: total.toFixed(2),
        boarding: boardingStop.name,
        alighting: alightingStop.name,
      },
    });
  };

  const seatColor = (state: string): { bg: string; border: string; text: string } => {
    switch (state) {
      case 'occupied':
        return {
          bg: Colors.surfaceSecondary,
          border: Colors.surfaceSecondary,
          text: Colors.textTertiary,
        };
      case 'selected':
        return { bg: meta.color, border: meta.color, text: '#FFFFFF' };
      case 'suggested':
        return { bg: Colors.primarySurface, border: Colors.primary, text: Colors.primary };
      default:
        return { bg: '#FFFFFF', border: Colors.border, text: Colors.textPrimary };
    }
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
          <Text style={styles.headerTitle}>Select Seats</Text>
          <Text style={styles.headerSub}>
            {route.departureTime} · {route.date}
          </Text>
        </View>
        <View style={[styles.typeBadge, { backgroundColor: meta.bg }]}>
          <Icon name={meta.icon} size={14} color={meta.color} family="material-community" />
          <Text style={[styles.typeBadgeText, { color: meta.color }]}>{meta.capacity}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.routeCard, Shadow.sm]}>
          <View style={[styles.routeIcon, { backgroundColor: meta.bg }]}>
            <Icon name={meta.icon} size={24} color={meta.color} family="material-community" />
          </View>
          <View style={styles.routeInfo}>
            <Text style={styles.routeName} numberOfLines={1}>
              {route.from.split(',')[0]} → {route.to.split(',')[0]}
            </Text>
            <Text style={styles.routeMeta}>
              {route.driverName} · {route.vehiclePlate}
            </Text>
            <View style={styles.routeStats}>
              <View style={styles.routeStat}>
                <Icon name="time" size={12} color={Colors.textTertiary} />
                <Text style={styles.routeStatText}>{route.departureTime}</Text>
              </View>
              <View style={styles.routeStat}>
                <Icon
                  name="chair-rolling"
                  size={12}
                  color={Colors.textTertiary}
                  family="material-community"
                />
                <Text style={styles.routeStatText}>{seatCounts.available} seats left</Text>
              </View>
            </View>
          </View>
          <Text style={[styles.price, { color: meta.color }]}>${route.priceUsd.toFixed(2)}</Text>
        </View>

        <Text style={styles.sectionTitle}>Boarding & alighting</Text>
        <View style={[styles.stopsCard, Shadow.xs]}>
          <View style={styles.stopPickerRow}>
            <View style={styles.stopPickerLeft}>
              <Text style={styles.stopPickerLabel}>Boarding stop</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.stopChipsRow}
              >
                {route.stops.slice(0, route.stops.length - 1).map((st, i) => {
                  const active = boardingStopIdx === i;
                  return (
                    <TouchableOpacity
                      key={st.name + i}
                      style={[styles.stopChip, active && { borderColor: meta.color }]}
                      onPress={() => {
                        setBoardingStopIdx(i);
                        if (alightingStopIdx <= i) setAlightingStopIdx(i + 1);
                        haptics.selection();
                      }}
                      accessibilityRole="button"
                    >
                      <Text style={[styles.stopChipText, active && { color: meta.color }]}>
                        {st.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.stopPickerRow}>
            <View style={styles.stopPickerLeft}>
              <Text style={styles.stopPickerLabel}>Alighting stop</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.stopChipsRow}
              >
                {route.stops.slice(boardingStopIdx + 1).map((st, i) => {
                  const idx = i + boardingStopIdx + 1;
                  const active = alightingStopIdx === idx;
                  return (
                    <TouchableOpacity
                      key={st.name + idx}
                      style={[styles.stopChip, active && { borderColor: meta.color }]}
                      onPress={() => {
                        setAlightingStopIdx(idx);
                        haptics.selection();
                      }}
                      accessibilityRole="button"
                    >
                      <Text style={[styles.stopChipText, active && { color: meta.color }]}>
                        {st.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>
          {turnoverSeats > 0 && (
            <View style={styles.turnoverBanner}>
              <Icon
                name="seat-passenger"
                size={14}
                color={Colors.info}
                family="material-community"
              />
              <Text style={styles.turnoverText}>
                {turnoverSeats} seat{turnoverSeats === 1 ? '' : 's'} will free up before your stop
                (turnover) — book ahead
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.sectionTitle}>Seat preference</Text>
        <View style={styles.prefRow}>
          {PREFERENCE_OPTIONS.map((opt) => {
            const active = preference === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.prefChip,
                  active && { backgroundColor: meta.color, borderColor: meta.color },
                ]}
                onPress={() => applyPreference(opt.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.prefChipText, active && styles.prefChipTextActive]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.mapCard, Shadow.sm]}>
          <View style={styles.mapHeader}>
            <View style={styles.steering}>
              <Icon name="car" size={18} color={Colors.textTertiary} family="material-community" />
            </View>
            <Text style={styles.mapTitle}>
              {meta.label} · {rows} rows × {cols} columns
            </Text>
          </View>

          <View style={styles.seatGrid}>
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <View key={rowIdx} style={styles.seatRow}>
                {Array.from({ length: cols }).map((_, colIdx) => {
                  const seat = seats.find((s) => s.row === rowIdx && s.col === colIdx);
                  if (!seat)
                    return (
                      <View key={`e-${rowIdx}-${colIdx}`} style={[styles.seat, styles.seatEmpty]} />
                    );
                  const state = isSeatState(seat);
                  const colors = seatColor(state);
                  const showAisle = isKombi && colIdx === cols - 1;
                  return (
                    <View key={seat.id} style={styles.seatCell}>
                      <TouchableOpacity
                        style={[
                          styles.seat,
                          { backgroundColor: colors.bg, borderColor: colors.border },
                          state === 'suggested' && styles.seatSuggested,
                        ]}
                        activeOpacity={state === 'occupied' ? 1 : 0.7}
                        disabled={state === 'occupied'}
                        onPress={() => toggleSeat(seat)}
                        accessibilityRole="button"
                        accessibilityLabel={`Seat ${seat.number}, ${state}`}
                      >
                        <Text style={[styles.seatText, { color: colors.text }]}>{seat.number}</Text>
                        {state === 'suggested' && <View style={styles.suggestDot} />}
                      </TouchableOpacity>
                      {showAisle && <View style={styles.aisle} />}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: '#FFFFFF', borderColor: Colors.border },
                ]}
              />
              <Text style={styles.legendText}>Available ({seatCounts.available})</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: meta.color }]} />
              <Text style={styles.legendText}>Selected ({selected.length})</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: Colors.surfaceSecondary }]} />
              <Text style={styles.legendText}>Occupied ({seatCounts.occupied})</Text>
            </View>
          </View>
        </View>

        {isKombi ? (
          <View style={[styles.infoCard, Shadow.xs]}>
            <View style={styles.infoIconWrap}>
              <Icon name="map-marker" size={18} color={Colors.info} family="material-community" />
            </View>
            <View style={styles.infoBody}>
              <Text style={styles.infoTitle}>Your stop: {alightingStop.name}</Text>
              <Text style={styles.infoSub}>
                {alightingPassengers} passengers alighting here · {seatsAfterAlighting} seats
                available after alighting
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.infoCard, Shadow.xs]}>
            <View style={styles.infoIconWrap}>
              <Icon name="bag-checkout" size={18} color={Colors.info} family="material-community" />
            </View>
            <View style={styles.infoBody}>
              <Text style={styles.infoTitle}>Luggage allowance: 2 bags</Text>
              <Text style={styles.infoSub}>Large luggage space in the hold below the bus</Text>
            </View>
          </View>
        )}

        <View style={[styles.alertsCard, Shadow.xs]}>
          <View style={styles.alertRow}>
            <View style={styles.alertInfo}>
              <Text style={styles.alertTitle}>Stop alerts</Text>
              <Text style={styles.alertSub}>Remind me before my stop</Text>
            </View>
            <Switch
              value={stopAlerts}
              onValueChange={(v) => {
                setStopAlerts(v);
                haptics.selection();
              }}
              trackColor={{ false: Colors.border, true: meta.color }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.alertRow}>
            <View style={styles.alertInfo}>
              <Text style={styles.alertTitle}>Early warning</Text>
              <Text style={styles.alertSub}>Alert 2 minutes before alighting</Text>
            </View>
            <Switch
              value={alightEarly}
              onValueChange={(v) => {
                setAlightEarly(v);
                haptics.selection();
              }}
              trackColor={{ false: Colors.border, true: meta.color }}
              thumbColor="#FFFFFF"
              disabled={!stopAlerts}
            />
          </View>
        </View>

        {selected.length >= MAX_SEATS && (
          <View style={styles.maxNotice}>
            <Icon name="information-circle" size={14} color={Colors.warning} />
            <Text style={styles.maxNoticeText}>Maximum {MAX_SEATS} seats per booking</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.totalRow}>
          <View>
            <Text style={styles.totalLabel}>
              {selected.length > 0
                ? `${selected.length} seat${selected.length > 1 ? 's' : ''}`
                : 'No seats selected'}
            </Text>
            <Text style={styles.totalAmount}>
              ${total.toFixed(2)}{' '}
              {selected.length > 0 && (
                <Text style={styles.totalHint}>${route.priceUsd.toFixed(2)} each</Text>
              )}
            </Text>
          </View>
          <TouchableOpacity
            style={[
              styles.bookBtn,
              { backgroundColor: meta.color },
              selected.length === 0 && styles.bookBtnDisabled,
            ]}
            activeOpacity={0.85}
            disabled={selected.length === 0}
            onPress={handleBook}
            accessibilityRole="button"
          >
            <Text style={styles.bookBtnText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.s,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  typeBadgeText: { ...Typography.caption2, fontWeight: '700' },
  content: { paddingHorizontal: Spacing.m, paddingBottom: Spacing.xxxl },

  routeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.xs,
  },
  routeIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  routeInfo: { flex: 1 },
  routeName: { ...Typography.headline, color: Colors.textPrimary },
  routeMeta: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  routeStats: { flexDirection: 'row', gap: Spacing.m, marginTop: Spacing.xs },
  routeStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  routeStatText: { ...Typography.caption1, color: Colors.textSecondary },
  price: { ...Typography.priceLarge, marginLeft: Spacing.s },

  sectionTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
  },
  stopsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    gap: Spacing.xs,
  },
  stopPickerRow: { paddingVertical: Spacing.s },
  stopPickerLeft: { gap: Spacing.xs },
  stopPickerLabel: { ...Typography.caption2, color: Colors.textTertiary, fontWeight: '600' },
  stopChipsRow: { gap: Spacing.s },
  stopChip: {
    paddingHorizontal: Spacing.m,
    height: 34,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopChipText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  turnoverBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginVertical: Spacing.s,
  },
  turnoverText: { ...Typography.caption1, color: Colors.info, flex: 1, fontWeight: '600' },
  prefRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  prefChip: {
    paddingHorizontal: Spacing.m,
    height: 38,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prefChipText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '600' },
  prefChipTextActive: { color: '#FFFFFF' },

  mapCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  mapHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m },
  steering: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  mapTitle: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '600' },
  seatGrid: { gap: Spacing.s },
  seatRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.s },
  seatCell: { flexDirection: 'row', alignItems: 'center' },
  seat: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  seatEmpty: { backgroundColor: 'transparent', borderWidth: 0 },
  seatSuggested: { borderWidth: 2 },
  suggestDot: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  aisle: { width: Spacing.xl },
  seatText: { ...Typography.subhead, fontWeight: '700' },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.m,
    marginTop: Spacing.l,
    paddingTop: Spacing.m,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 14, height: 14, borderRadius: BorderRadius.xs, borderWidth: 1 },
  legendText: { ...Typography.caption2, color: Colors.textSecondary },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  infoBody: { flex: 1 },
  infoTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  infoSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },

  alertsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    marginTop: Spacing.m,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.m,
  },
  alertInfo: { flex: 1, marginRight: Spacing.m },
  alertTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  alertSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Colors.border },

  maxNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.m,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
  },
  maxNoticeText: { ...Typography.caption1, fontWeight: '600', color: Colors.warning },

  bottomBar: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.m,
    paddingBottom: Spacing.ms,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    ...Shadow.md,
  },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalLabel: { ...Typography.caption2, color: Colors.textTertiary },
  totalAmount: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800', marginTop: 2 },
  totalHint: { ...Typography.footnote, color: Colors.textTertiary, fontWeight: '400' },
  bookBtn: {
    height: 52,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnDisabled: { opacity: 0.4 },
  bookBtnText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },
});

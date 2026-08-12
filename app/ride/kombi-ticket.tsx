import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Share,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { QRCode } from '../../src/components/QRCode';
import { haptics } from '../../src/utils/haptics';
import { useApp } from '../../src/store/AppContext';
import {
  MOCK_ROUTES,
  VEHICLE_META,
  buildSeatMap,
  occupiedSeatsFor,
  KombiRoute,
} from '../../src/data/kombiMock';
import { signTicket, verifyTicket } from '../../src/services/kombiEngine';

const PAYMENT_METHODS = [
  {
    id: 'wallet',
    label: 'Tiendei Wallet',
    icon: 'wallet',
    color: Colors.primary,
    detail: 'Balance $1,284.87',
  },
  { id: 'card', label: 'Visa •••• 4821', icon: 'card', color: '#00695C', detail: 'Default card' },
];

function makeTicketCode(routeId: string, seats: string, kind: 'KB' | 'WL'): string {
  const raw = `${routeId}:${seats}:${kind}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  }
  const code = String(Math.abs(hash)).padStart(9, '0');
  return `${kind}-${code.slice(0, 3)}-${code.slice(3, 6)}-${code.slice(6)}`;
}

function computeTicketExpiry(departureTime: string): string {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(departureTime.trim());
  if (match) {
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    if (match[3].toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (match[3].toUpperCase() === 'AM' && hours === 12) hours = 0;
    const dep = new Date();
    dep.setHours(hours, minutes, 0, 0);
    if (dep.getTime() <= Date.now()) dep.setDate(dep.getDate() + 1);
    if (Number.isFinite(dep.getTime())) return dep.toISOString();
  }
  return new Date(Date.now() + 90 * 60 * 1000).toISOString();
}

export default function KombiTicketScreen() {
  const safeBack = useSafeBack();
  const router = useRouter();
  const { setActiveRide } = useApp();
  const { routeId, seats, total, mode, queue } = useLocalSearchParams<{
    routeId?: string;
    seats?: string;
    total?: string;
    mode?: string;
    queue?: string;
  }>();

  const isWaitlist = mode === 'waitlist';
  const queuePosition = queue ?? '3';

  const route: KombiRoute = useMemo(
    () => MOCK_ROUTES.find((r) => r.id === routeId) ?? MOCK_ROUTES[0],
    [routeId]
  );
  const meta = VEHICLE_META[route.vehicleType];
  const seatList = useMemo(() => (seats ?? '').split(',').filter(Boolean), [seats]);

  const assignedSeat = useMemo(() => {
    const map = buildSeatMap(route.vehicleType, occupiedSeatsFor(route));
    return map.find((s) => s.status === 'available')?.number ?? 1;
  }, [route]);

  const confirmedSeats = isWaitlist ? [assignedSeat] : seatList;
  const confirmedTotal = isWaitlist
    ? route.priceUsd.toFixed(2)
    : (total ?? (route.priceUsd * seatList.length).toFixed(2));

  const passCode = useMemo(() => makeTicketCode(route.id, 'waitlist', 'WL'), [route]);
  const bookingCode = useMemo(
    () => makeTicketCode(route.id, confirmedSeats.join(','), 'KB'),
    [route, confirmedSeats]
  );

  const [payment, setPayment] = useState('wallet');
  const [seatOpened, setSeatOpened] = useState(false);
  const [seatConfirmed, setSeatConfirmed] = useState(false);
  const [orderPaid, setOrderPaid] = useState(false);
  const [checking, setChecking] = useState(false);
  const checkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (checkTimer.current) clearTimeout(checkTimer.current);
    };
  }, []);

  const confirmed = isWaitlist ? seatConfirmed : orderPaid;
  const pending = !isWaitlist && !confirmed;
  const qrValue = confirmed ? bookingCode : isWaitlist ? passCode : bookingCode;

  const jwtTicket = useMemo(() => {
    if (!confirmed) return null;
    const now = new Date().toISOString();
    return signTicket({
      ticketId: bookingCode,
      bookingId: bookingCode,
      routeId: route.id,
      seat: confirmedSeats.join(', '),
      boardingStop: route.stops[0]?.name ?? route.from,
      alightingStop: route.stops[route.stops.length - 1]?.name ?? route.to,
      departureTime: route.departureTime,
      issuedAt: now,
      expiresAt: computeTicketExpiry(route.departureTime),
      fare: parseFloat(confirmedTotal) || 0,
    });
  }, [confirmed, bookingCode, confirmedSeats, route, confirmedTotal]);

  const ticketExpired = jwtTicket ? Date.now() > new Date(jwtTicket.expiresAt).getTime() : false;
  const expiryLabel = jwtTicket
    ? ticketExpired
      ? 'Expired — no longer valid'
      : `Valid until ${new Date(jwtTicket.expiresAt).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })}`
    : '';

  const handleCheckStatus = () => {
    if (checking) return;
    setChecking(true);
    checkTimer.current = setTimeout(() => {
      setChecking(false);
      setSeatOpened(true);
      haptics.notification('success');
    }, 1400);
  };

  const handleConfirmSeat = () => {
    haptics.notification('success');
    setSeatConfirmed(true);
  };

  const handleCreateOrder = () => {
    haptics.impact('medium');
    haptics.notification('success');
    setOrderPaid(true);
  };

  const handleTrackRide = () => {
    const fareUsd = isWaitlist
      ? route.priceUsd
      : parseFloat(total ?? '') || route.priceUsd * confirmedSeats.length;
    const rideId = `KB-${Date.now().toString(36).toUpperCase()}`;
    setActiveRide({
      id: rideId,
      status: 'en_route',
      vehicleId: route.vehicleType,
      pickup: route.from,
      dropoff: route.to,
      stops: route.stops.map((st) => st.name),
      fare: { usd: Math.round(fareUsd * 100) / 100, zig: Math.round(fareUsd * 36) },
      driver: {
        name: route.driverName,
        initials: route.driverName
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2),
        rating: route.rating,
        rides: route.rides,
        vehicle: meta.label,
        plate: route.vehiclePlate,
        phone: '+263 71 234 5678',
      },
      etaSeconds: route.etaToStopMin * 60,
      distanceKm: Math.round((2 + route.stops.length * 1.5) * 10) / 10,
      createdAt: new Date().toISOString(),
      favorite: false,
      preferences: { wheelchair: false, childSeat: false, quietRide: false },
      insurance: false,
      billingType: 'wallet' as const,
      trafficLevel: 'moderate' as const,
      altRoutes: [
        { label: 'Samora Machel Ave', distance: 6.2, duration: 14 },
        { label: 'Simon Muzenda St', distance: 7.1, duration: 16 },
      ],
    });
    haptics.impact('medium');
    router.push(`/ride/${rideId}`);
  };

  const handleDownload = () => {
    haptics.impact('light');
    Alert.alert('Ticket downloaded', `${qrValue}.pdf saved to your device.`);
  };

  const handleShare = async () => {
    haptics.impact('light');
    try {
      await Share.share({
        message: `Tiendei ${meta.label} ${confirmed ? 'ticket' : isWaitlist ? 'waitlist pass' : 'booking'} ${qrValue} · ${route.from} → ${route.to} · ${route.departureTime} · Seats ${confirmed || !isWaitlist ? confirmedSeats.join(', ') : 'TBD'}`,
      });
    } catch {}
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
          <Text style={styles.headerTitle}>
            {isWaitlist && !confirmed
              ? 'Waitlist Pass'
              : pending
                ? 'Confirm Booking'
                : 'Your Ticket'}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.headerAction}
            onPress={handleDownload}
            accessibilityRole="button"
          >
            <Icon name="download" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerAction}
            onPress={handleShare}
            accessibilityRole="button"
          >
            <Icon name="share-social" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {confirmed ? (
          <View style={styles.successRow}>
            <View style={styles.successIcon}>
              <Icon name="checkmark" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.successTextCol}>
              <Text style={styles.successTitle}>
                {isWaitlist ? 'Seat confirmed' : 'Booking confirmed'}
              </Text>
              <Text style={styles.successSub}>Show this QR code to the conductor to board.</Text>
            </View>
          </View>
        ) : pending ? (
          <View style={[styles.successRow, styles.pendingRow]}>
            <View style={[styles.successIcon, styles.pendingIcon]}>
              <Icon name="lock-closed" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.successTextCol}>
              <Text style={styles.successTitle}>Review your booking</Text>
              <Text style={styles.pendingSub}>Complete payment below to create your order.</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.successRow, styles.waitlistRow]}>
            <View style={[styles.successIcon, styles.waitlistIcon]}>
              <Icon name="account-group" size={20} color="#FFFFFF" family="material-community" />
            </View>
            <View style={styles.successTextCol}>
              <Text style={styles.successTitle}>You're on the waitlist</Text>
              <Text style={[styles.successSub, { color: Colors.warning }]}>
                Pass ready. We'll notify you the moment a seat opens.
              </Text>
            </View>
          </View>
        )}

        <View style={[styles.ticketCard, Shadow.md]}>
          <View
            style={[
              styles.ticketAccent,
              {
                backgroundColor: confirmed ? meta.color : isWaitlist ? Colors.warning : Colors.info,
              },
            ]}
          />

          <View style={styles.ticketTop}>
            <View>
              <Text style={styles.ticketLabel}>Tiendei {meta.label}</Text>
              <Text style={styles.bookingCode}>{qrValue}</Text>
            </View>
            {confirmed ? (
              <View style={[styles.ticketTypeBadge, { backgroundColor: meta.bg }]}>
                <Icon name={meta.icon} size={14} color={meta.color} family="material-community" />
                <Text style={[styles.ticketTypeText, { color: meta.color }]}>{meta.label}</Text>
              </View>
            ) : isWaitlist ? (
              <View style={[styles.ticketTypeBadge, { backgroundColor: Colors.warningLight }]}>
                <Icon
                  name="account-group"
                  size={14}
                  color={Colors.warning}
                  family="material-community"
                />
                <Text style={[styles.ticketTypeText, { color: Colors.warning }]}>Waitlist</Text>
              </View>
            ) : (
              <View style={[styles.ticketTypeBadge, { backgroundColor: Colors.infoLight }]}>
                <Icon name="lock-closed" size={14} color={Colors.info} />
                <Text style={[styles.ticketTypeText, { color: Colors.info }]}>Pending</Text>
              </View>
            )}
          </View>

          <View style={styles.ticketRoute}>
            <View style={styles.ticketStop}>
              <Text style={styles.ticketTime}>{route.departureTime}</Text>
              <Text style={styles.ticketPlace}>{route.from}</Text>
            </View>
            <View style={styles.ticketLineWrap}>
              <View style={styles.ticketDot} />
              <View style={styles.ticketLine} />
              <View style={[styles.ticketDot, { backgroundColor: Colors.error }]} />
            </View>
            <View style={[styles.ticketStop, styles.ticketStopRight]}>
              <Text style={styles.ticketTime}>{route.arrivalTime}</Text>
              <Text style={styles.ticketPlace}>{route.to}</Text>
            </View>
          </View>

          <View style={styles.ticketDivider}>
            <View style={styles.ticketNotchLeft} />
            <View style={styles.ticketDash} />
            <View style={styles.ticketNotchRight} />
          </View>

          <View style={styles.qrWrap}>
            <QRCode
              value={confirmed && jwtTicket ? JSON.stringify(jwtTicket) : qrValue}
              size={172}
              color={Colors.textPrimary}
              bgColor="#FFFFFF"
            />
            {!confirmed && (
              <Text style={styles.qrCaption}>
                {isWaitlist
                  ? 'Scan this pass at the boarding stop to hold your place.'
                  : 'Payment pending — complete checkout to reserve these seats.'}
              </Text>
            )}
            {confirmed && jwtTicket && (
              <>
                <View style={styles.offlineBadge}>
                  <Icon name="shield-checkmark" size={13} color={Colors.success} />
                  <Text style={styles.offlineBadgeText}>
                    Offline-verifiable · signed {jwtTicket.signature.slice(0, 12)}…
                  </Text>
                </View>
                <View style={[styles.expiryBadge, ticketExpired && styles.expiryBadgeExpired]}>
                  <Icon
                    name={ticketExpired ? 'alert-circle' : 'time'}
                    size={13}
                    color={ticketExpired ? Colors.error : Colors.warning}
                  />
                  <Text
                    style={[styles.expiryBadgeText, ticketExpired && styles.expiryBadgeTextExpired]}
                  >
                    {expiryLabel}
                  </Text>
                </View>
              </>
            )}
          </View>

          {confirmed && jwtTicket && (
            <View style={styles.conductorCard}>
              <View style={styles.conductorHeader}>
                <Icon name="bus" size={16} color={Colors.info} family="material-community" />
                <Text style={styles.conductorTitle}>Conductor scan simulator</Text>
              </View>
              <TouchableOpacity
                style={styles.conductorScanBtn}
                activeOpacity={0.8}
                onPress={() => {
                  const res = verifyTicket(jwtTicket, jwtTicket.ticketId);
                  haptics.impact('medium');
                  Alert.alert(
                    res.valid ? 'Ticket Accepted' : 'Ticket Rejected',
                    res.valid
                      ? `Seat ${jwtTicket.seat} confirmed on ${route.from} → ${route.to}.`
                      : res.reason === 'expired'
                        ? 'This ticket has expired.'
                        : 'Ticket signature could not be verified.',
                    [{ text: 'OK' }]
                  );
                }}
              >
                <Icon name="scan" size={16} color={Colors.white} />
                <Text style={styles.conductorScanText}>Simulate conductor scan</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.ticketDetails}>
            <View style={styles.ticketDetailRow}>
              <View style={styles.ticketDetailItem}>
                <Text style={styles.ticketDetailLabel}>Date</Text>
                <Text style={styles.ticketDetailValue}>{route.date}</Text>
              </View>
              <View style={styles.ticketDetailItem}>
                <Text style={styles.ticketDetailLabel}>Seats</Text>
                <Text style={styles.ticketDetailValue}>
                  {confirmed || !isWaitlist ? confirmedSeats.join(', ') : 'TBD'}
                </Text>
              </View>
              <View style={styles.ticketDetailItem}>
                <Text style={styles.ticketDetailLabel}>Total</Text>
                <Text
                  style={[
                    styles.ticketDetailValue,
                    { color: confirmed || !isWaitlist ? meta.color : Colors.textTertiary },
                  ]}
                >
                  {isWaitlist && !confirmed ? '$0.00' : `$${confirmedTotal}`}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.vehicleCard, Shadow.xs]}>
          <View style={styles.vehicleIcon}>
            <Icon name={meta.icon} size={20} color={meta.color} family="material-community" />
          </View>
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleTitle}>
              {meta.label} · {route.vehiclePlate}
            </Text>
            <Text style={styles.vehicleSub}>
              Driver: {route.driverName} · {route.rides.toLocaleString()} rides
            </Text>
          </View>
          <View style={styles.ratingRow}>
            <Icon name="star" size={13} color={Colors.star} />
            <Text style={styles.ratingText}>{route.rating.toFixed(1)}</Text>
          </View>
        </View>

        {isWaitlist && !seatOpened && (
          <>
            <View style={[styles.statusCard, Shadow.xs]}>
              <View style={styles.statusHeader}>
                <View style={styles.livePill}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>Live · monitoring this route</Text>
                </View>
              </View>

              <View style={styles.queueRow}>
                <View style={styles.queueNumberWrap}>
                  <Text style={styles.queueNumber}>#{queuePosition}</Text>
                </View>
                <View style={styles.queueMeta}>
                  <Text style={styles.queueText}>Estimated wait: 10–15 min</Text>
                  <Text style={styles.queueSub}>2 passengers alighting at your stop</Text>
                </View>
              </View>

              <View style={styles.statusInfoRow}>
                <Icon name="information-circle" size={14} color={Colors.info} />
                <Text style={styles.statusInfoText}>
                  You're third in line. Tap check to see if a seat has opened.
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.checkBtn, checking && styles.checkBtnBusy]}
                onPress={handleCheckStatus}
                disabled={checking}
                accessibilityRole="button"
              >
                {checking ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Icon name="refresh" size={18} color="#FFFFFF" />
                    <Text style={styles.checkBtnText}>Check Seat Status</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}

        {isWaitlist && seatOpened && !seatConfirmed && (
          <View style={styles.seatOpenBanner}>
            <View style={[styles.successIcon, { backgroundColor: Colors.success }]}>
              <Icon name="checkmark" size={20} color="#FFFFFF" />
            </View>
            <View style={styles.successTextCol}>
              <Text style={styles.successTitle}>Seat {assignedSeat} is open!</Text>
              <Text style={styles.successSub}>Confirm your payment to lock it in.</Text>
            </View>
          </View>
        )}

        {(!isWaitlist || (seatOpened && !seatConfirmed)) && (
          <>
            <Text style={styles.sectionTitle}>Payment method</Text>
            {PAYMENT_METHODS.map((method) => {
              const selected = payment === method.id;
              return (
                <TouchableOpacity
                  key={method.id}
                  style={[styles.paymentCard, selected && styles.paymentCardSelected]}
                  onPress={() => {
                    setPayment(method.id);
                    haptics.selection();
                  }}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <View style={[styles.paymentIcon, { backgroundColor: `${method.color}18` }]}>
                    <Icon name={method.icon} size={18} color={method.color} />
                  </View>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentLabel}>{method.label}</Text>
                    <Text style={styles.paymentDetail}>{method.detail}</Text>
                  </View>
                  <View style={[styles.radio, selected && { borderColor: Colors.primary }]}>
                    {selected && (
                      <View style={[styles.radioInner, { backgroundColor: Colors.primary }]} />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {pending && (
          <TouchableOpacity
            style={[styles.confirmBtn, { backgroundColor: meta.color }]}
            onPress={handleCreateOrder}
            accessibilityRole="button"
          >
            <Icon name="receipt-outline" size={18} color="#FFFFFF" />
            <Text style={styles.confirmBtnText}>Create Order · ${confirmedTotal}</Text>
          </TouchableOpacity>
        )}

        {isWaitlist && seatOpened && !seatConfirmed && (
          <TouchableOpacity
            style={[styles.confirmBtn, { backgroundColor: meta.color }]}
            onPress={handleConfirmSeat}
            accessibilityRole="button"
          >
            <Icon name="lock" size={18} color="#FFFFFF" />
            <Text style={styles.confirmBtnText}>Confirm Seat · ${route.priceUsd.toFixed(2)}</Text>
          </TouchableOpacity>
        )}

        {confirmed && (
          <>
            <TouchableOpacity
              style={[styles.trackBtn, { backgroundColor: meta.color }]}
              onPress={handleTrackRide}
              accessibilityRole="button"
            >
              <Icon name="navigate" size={18} color="#FFFFFF" />
              <Text style={styles.trackBtnText}>Track your {meta.label} on the map</Text>
              <Icon name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: meta.color }]}
                onPress={handleDownload}
                accessibilityRole="button"
              >
                <Icon name="download" size={18} color="#FFFFFF" />
                <Text style={styles.actionText}>Download</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.actionBtnSecondary]}
                onPress={handleShare}
                accessibilityRole="button"
              >
                <Icon name="share-social" size={18} color={Colors.textPrimary} />
                <Text style={styles.actionSecondaryText}>Share</Text>
              </TouchableOpacity>
            </View>
            {isWaitlist && (
              <TouchableOpacity
                style={styles.doneBtn}
                onPress={() => safeBack()}
                accessibilityRole="button"
              >
                <Text style={styles.doneBtnText}>Done</Text>
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={styles.safetyNote}>
          <Icon name="shield-checkmark" size={18} color={Colors.success} />
          <Text style={styles.safetyText}>Driver checked in · Stop alerts enabled</Text>
        </View>
      </ScrollView>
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
  headerRight: { flexDirection: 'row', gap: Spacing.s },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    ...Shadow.xs,
  },
  content: { paddingHorizontal: Spacing.m, paddingBottom: Spacing.xxxl },

  successRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.xs,
  },
  waitlistRow: { backgroundColor: Colors.warningLight },
  pendingRow: { backgroundColor: Colors.infoLight },
  pendingIcon: { backgroundColor: Colors.info },
  pendingSub: { ...Typography.caption1, color: Colors.info, marginTop: 2 },
  successIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  waitlistIcon: { backgroundColor: Colors.warning },
  successTextCol: { flex: 1 },
  successTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  successSub: { ...Typography.caption1, color: Colors.success, marginTop: 2 },

  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.l,
    marginTop: Spacing.m,
    overflow: 'hidden',
    paddingBottom: Spacing.m,
  },
  ticketAccent: { height: 5 },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingTop: Spacing.m,
  },
  ticketLabel: { ...Typography.caption2, color: Colors.textTertiary },
  bookingCode: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800', marginTop: 2 },
  ticketTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.s,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  ticketTypeText: { ...Typography.caption2, fontWeight: '700' },

  ticketRoute: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.ml,
    marginTop: Spacing.ml,
  },
  ticketStop: { flex: 1 },
  ticketStopRight: { alignItems: 'flex-end' },
  ticketTime: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '800' },
  ticketPlace: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  ticketLineWrap: { alignItems: 'center', marginHorizontal: Spacing.s },
  ticketDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  ticketLine: { width: 2, height: 28, backgroundColor: Colors.border },

  ticketDivider: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.m },
  ticketNotchLeft: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F5F5F5',
    marginRight: -4,
  },
  ticketDash: {
    flex: 1,
    borderTopWidth: 1.5,
    borderTopColor: Colors.border,
    borderStyle: 'dashed',
  },
  ticketNotchRight: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#F5F5F5',
    marginLeft: -4,
  },

  qrWrap: { alignItems: 'center', paddingHorizontal: Spacing.ml },
  qrCaption: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.s,
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 5,
    marginTop: Spacing.m,
  },
  offlineBadgeText: { ...Typography.caption2, color: Colors.success, fontWeight: '700' },
  expiryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 5,
    marginTop: Spacing.s,
  },
  expiryBadgeExpired: { backgroundColor: Colors.errorLight },
  expiryBadgeText: { ...Typography.caption2, color: Colors.warning, fontWeight: '700' },
  expiryBadgeTextExpired: { color: Colors.error },
  conductorCard: {
    marginHorizontal: Spacing.ml,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.ms,
  },
  conductorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  conductorTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  conductorScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
  },
  conductorScanText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  ticketDetails: { paddingHorizontal: Spacing.ml, marginTop: Spacing.m },
  ticketDetailRow: { flexDirection: 'row' },
  ticketDetailItem: { flex: 1 },
  ticketDetailLabel: { ...Typography.caption2, color: Colors.textTertiary },
  ticketDetailValue: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: 2,
  },

  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  vehicleIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  vehicleInfo: { flex: 1 },
  vehicleTitle: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  vehicleSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '700' },

  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  statusHeader: { flexDirection: 'row', marginBottom: Spacing.m },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 5,
  },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  liveText: { ...Typography.caption2, color: Colors.success, fontWeight: '700' },
  queueRow: { flexDirection: 'row', alignItems: 'center' },
  queueNumberWrap: { alignItems: 'center', marginRight: Spacing.m },
  queueNumber: { ...Typography.stat, color: Colors.warning },
  queueMeta: { flex: 1 },
  queueText: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  queueSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  statusInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginTop: Spacing.m,
  },
  statusInfoText: { ...Typography.caption1, color: Colors.info, flex: 1 },
  checkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    borderRadius: BorderRadius.m,
    height: 50,
    marginTop: Spacing.m,
  },
  checkBtnBusy: { opacity: 0.8 },
  checkBtnText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },

  seatOpenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },

  sectionTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  paymentCardSelected: { borderColor: Colors.primary },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  paymentInfo: { flex: 1 },
  paymentLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  paymentDetail: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: { width: 10, height: 10, borderRadius: 5 },

  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    borderRadius: BorderRadius.m,
    height: 54,
    marginTop: Spacing.l,
  },
  confirmBtnText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },

  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    borderRadius: BorderRadius.m,
    height: 54,
    marginTop: Spacing.l,
    ...Shadow.md,
  },
  trackBtnText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },

  actionsRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.l },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    height: 52,
    borderRadius: BorderRadius.m,
  },
  actionBtnSecondary: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: Colors.border },
  actionText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },
  actionSecondaryText: { ...Typography.headline, color: Colors.textPrimary, fontWeight: '700' },
  doneBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: '#FFFFFF',
    marginTop: Spacing.s,
  },
  doneBtnText: { ...Typography.headline, color: Colors.textPrimary, fontWeight: '700' },

  safetyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    marginTop: Spacing.l,
  },
  safetyText: { ...Typography.caption1, color: Colors.textSecondary },
});

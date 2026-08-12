import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import Colors, { SemanticColors } from '../../../src/theme/colors';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { Toast } from '../../../src/components/Toast';
import { UnifiedStatusBar } from '../../../src/components/UnifiedStatusBar';
import { QRCode } from '../../../src/components/QRCode';
import {
  issueRideQrToken,
  verifyRideQrToken,
  RideQrPayload,
} from '../../../src/services/rideEngine';
import { formatBlockedUntil } from '../../../src/services/driverSafety';

const DRIVER_NAME = 'Tinashe M.';

export default function DriverDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const {
    user,
    driverVerification,
    isDriverBlocked,
    getDriverBlockInfo,
    sobrietyChecks,
    activeRide,
    updateRideStatus: updateAppRideStatus,
    addRideToHistory,
    orderHistory,
    updateOrderStatus,
    clearActiveRide,
    rideRequests,
    acceptRideRequest,
    declineRideRequest,
    rideHistory,
    releaseRideEscrow,
    releaseOrderEscrow,
    addDriverAvailability,
    breakdownForActiveRide,
    dispatchLog,
    syncQueue,
    lastSyncAt,
    flushSyncTier,
    recalculateEta,
    reportDriverProximity,
    geofence,
    publishRtEvent,
  } = useApp();

  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeFoodId, setActiveFoodId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const [qrToken, setQrToken] = useState<RideQrPayload | null>(null);
  const [qrVerified, setQrVerified] = useState(false);

  useEffect(() => {
    if (activeRide?.status === 'arrived') {
      setQrToken(issueRideQrToken(activeRide.id, 'arrived_handshake'));
      setQrVerified(false);
    } else {
      setQrToken(null);
    }
  }, [activeRide?.id, activeRide?.status]);

  const handleQrHandoff = () => {
    if (!activeRide || !qrToken) return;
    const res = verifyRideQrToken(JSON.stringify(qrToken), {
      rideId: activeRide.id,
      purpose: 'arrived_handshake',
    });
    if (!res.valid) {
      showToast(`QR check failed: ${res.reason ?? 'invalid'}`, 'error');
      return;
    }
    setQrVerified(true);
    updateAppRideStatus('qr_handoff_verifying');
    publishRtEvent({
      kind: 'ride.qr_verified',
      entityType: 'ride',
      entityId: activeRide.id,
      title: 'QR handoff verified',
      detail: 'Client scan confirmed — ride handoff complete',
      tone: 'success',
    });
    setTimeout(() => {
      updateAppRideStatus('in_progress');
      showToast('QR verified — trip started', 'success');
    }, 1200);
    setQrToken(null);
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const blockInfo = getDriverBlockInfo();
  const blocked = isDriverBlocked();

  const foodRequests = orderHistory.filter(
    (o) => o.mode === 'eat' && o.status === 'out_for_delivery' && o.id !== activeFoodId
  );
  const activeFood = activeFoodId ? orderHistory.find((o) => o.id === activeFoodId) : null;

  const handleAcceptFood = (id: string) => setActiveFoodId(id);

  const handleCompleteFood = () => {
    if (!activeFoodId) return;
    updateOrderStatus(activeFoodId, 'completed');
    releaseOrderEscrow(activeFoodId);
    setActiveFoodId(null);
  };

  const appSearchingRide = activeRide && activeRide.status === 'searching' ? activeRide : null;
  const hasActiveRide =
    !!activeRide &&
    activeRide.status !== 'searching' &&
    activeRide.status !== 'idle' &&
    activeRide.status !== 'completed' &&
    activeRide.status !== 'canceled';
  const incomingCount = rideRequests.length + (appSearchingRide ? 1 : 0);

  const driverCompletedRides = rideHistory.filter(
    (h) => h.status === 'completed' && h.driver === DRIVER_NAME
  );

  const totalEarnings = driverCompletedRides.reduce((sum, h) => sum + h.amount.usd, 0);
  const ratingTotal = driverCompletedRides.reduce((sum, h) => sum + (h.driverRating ?? 0), 0);
  const avgRating = driverCompletedRides.length ? ratingTotal / driverCompletedRides.length : 4.9;

  const earningsRows = (() => {
    const rows: Record<string, { rides: number; amount: number }> = {};
    driverCompletedRides.forEach((h) => {
      const key = h.date;
      rows[key] = rows[key] || { rides: 0, amount: 0 };
      rows[key].rides += 1;
      rows[key].amount += h.amount.usd;
    });
    return Object.entries(rows)
      .map(([date, v]) => ({ date, ...v }))
      .slice(0, 3);
  })();

  const handleToggleOnline = async () => {
    if (blocked) return;
    const newStatus = !isOnline;
    setIsOnline(newStatus);
    addDriverAvailability({
      id: `DAVL-${Date.now()}`,
      driverId: user.id,
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
      days: [1, 2, 3, 4, 5, 6],
      routes: [],
    });
  };

  const handleAcceptRide = (rideId: string) => {
    const reason = acceptRideRequest(rideId);
    if (reason) {
      showToast(reason, 'error');
    }
  };

  const handleDeclineRide = (rideId: string) => {
    if (appSearchingRide && rideId === appSearchingRide.id) {
      clearActiveRide();
      return;
    }
    declineRideRequest(rideId);
  };

  const handleStartTrip = () => {
    if (!activeRide) return;
    if (
      activeRide.status === 'accepted' ||
      activeRide.status === 'en_route' ||
      activeRide.status === 'arrived'
    ) {
      updateAppRideStatus('in_progress');
    }
  };

  const handleBreakdown = () => {
    if (!activeRide) return;
    Alert.alert(
      'Vehicle Breakdown',
      'A replacement driver will be dispatched to your client. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Swap Driver',
          style: 'destructive',
          onPress: () => {
            const result = breakdownForActiveRide('Vehicle breakdown reported by driver');
            if (result?.candidate) {
              showToast(
                `Hot-swap: ${result.candidate.name} dispatched (ETA ${result.candidate.etaMinutes} min)`,
                'success'
              );
            } else {
              showToast('No replacement driver available right now', 'error');
            }
          },
        },
      ]
    );
  };

  const handleCompleteRide = () => {
    if (!activeRide) return;
    updateAppRideStatus('completed');
    releaseRideEscrow();
    addRideToHistory({
      id: activeRide.id,
      route: `${activeRide.pickup} → ${activeRide.dropoff}`,
      pickup: activeRide.pickup,
      dropoff: activeRide.dropoff,
      date: 'Today',
      amount: activeRide.fare,
      status: 'completed',
      driver: activeRide.driver?.name ?? null,
      driverVehicle: activeRide.driver?.vehicle,
      driverPlate: activeRide.driver?.plate,
      driverRating: activeRide.driver?.rating,
      driverRides: activeRide.driver?.rides,
      driverPhone: activeRide.driver?.phone,
      duration: Math.round(activeRide.etaSeconds / 60),
      distance: activeRide.distanceKm,
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <ScrollView
          style={s.container}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonLoader height={160} borderRadius={16} style={{ marginBottom: Spacing.m }} />
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader height={48} borderRadius={24} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
          <SkeletonLoader
            width="40%"
            height={18}
            style={{ marginBottom: Spacing.s, marginTop: Spacing.m }}
          />
          {[1, 2].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── DRIVER PROFILE HEADER CARD ── */}
        <View style={s.headerCard}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
              <Icon name="chevron-back" size={20} color={Colors.textInverse} />
            </TouchableOpacity>
            <View style={s.profileHeaderInfo}>
              <Image
                source={require('../../../assets/images/driver_avatar.jpg')}
                style={s.driverAvatarHeader}
              />
              <View>
                <Text style={s.greeting}>{getGreeting()}</Text>
                <Text style={s.providerName}>{user.name || 'Tinashe M.'}</Text>
              </View>
            </View>
            <RoleSwitcher />
            <TouchableOpacity
              onPress={() => router.push('/provider/driver-dashboard/settings')}
              activeOpacity={0.7}
              style={s.settingsBtn}
            >
              <View style={s.settingsCircle}>
                <Icon name="settings" size={20} color={Colors.textInverse} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: SemanticColors.rideLight }]}>
                <Icon name="car" size={18} color={SemanticColors.ride} />
              </View>
              <Text style={s.statAmount}>{driverCompletedRides.length}</Text>
              <Text style={s.statLabel}>Rides Completed</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statAmount}>${totalEarnings.toFixed(2)}</Text>
              <Text style={s.statLabel}>Earnings</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.warningLight }]}>
                <Icon name="star" size={18} color={Colors.warning} />
              </View>
              <Text style={s.statAmount}>{avgRating.toFixed(1)}</Text>
              <Text style={s.statLabel}>Rating</Text>
            </View>
          </View>
        </View>

        {/* ── COMPLIANCE STATUS BANNER ── */}
        {driverVerification && (
          <View style={s.section}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push('/provider/driver-dashboard/verification')}
              style={[s.complianceBanner, isDriverBlocked() && s.complianceBannerBlocked]}
            >
              <View
                style={[
                  s.complianceIconWrap,
                  { backgroundColor: isDriverBlocked() ? Colors.errorLight : Colors.surface },
                ]}
              >
                <Icon
                  name={isDriverBlocked() ? 'alert-circle' : 'shield-checkmark'}
                  size={20}
                  color={isDriverBlocked() ? Colors.error : Colors.success}
                />
              </View>
              <View style={s.complianceInfo}>
                <Text
                  style={[s.complianceBannerTitle, isDriverBlocked() && { color: Colors.error }]}
                >
                  {isDriverBlocked()
                    ? blockInfo.reason || 'Driving Blocked'
                    : 'Driver Verification'}
                </Text>
                <Text
                  style={[s.complianceBannerSubtitle, isDriverBlocked() && { color: Colors.error }]}
                >
                  {isDriverBlocked()
                    ? blockInfo.blockedUntil
                      ? `Blocked until ${formatBlockedUntil(blockInfo.blockedUntil)}`
                      : 'Your driving access has been revoked. Contact support.'
                    : 'All verified and compliant'}
                </Text>
              </View>
              <Icon name="chevron-forward" size={20} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>
        )}

        {/* ── SAFETY & SOBRIETY ACTIONS ── */}
        <View style={s.section}>
          <View style={s.safetyRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={s.safetyBtn}
              onPress={() => router.push('/provider/driver-dashboard/sobriety-check')}
            >
              <Icon name="shield-checkmark" size={20} color={Colors.info} />
              <Text style={s.safetyBtnText}>Sobriety Check</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              style={s.safetyBtn}
              onPress={() => router.push('/provider/driver-dashboard/sobriety-declaration')}
            >
              <Icon name="hand-left" size={20} color={Colors.primary} />
              <Text style={s.safetyBtnText}>Sobriety Declaration</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── ONLINE / OFFLINE TOGGLE SWITCH ── */}
        <View style={s.section}>
          <TouchableOpacity activeOpacity={0.8} onPress={handleToggleOnline} style={s.touchTarget}>
            <View
              style={[
                s.onlineBar,
                blocked ? s.onlineBarBlocked : isOnline ? s.onlineBarActive : s.onlineBarInactive,
              ]}
            >
              <Icon
                name={blocked ? 'lock-closed' : 'power'}
                size={20}
                color={
                  blocked ? Colors.textInverse : isOnline ? Colors.textInverse : Colors.textTertiary
                }
              />
              <Text
                style={[
                  s.onlineLabel,
                  {
                    color: blocked
                      ? Colors.textInverse
                      : isOnline
                        ? Colors.textInverse
                        : Colors.textSecondary,
                  },
                ]}
              >
                {blocked
                  ? 'BLOCKED — CANNOT GO ONLINE'
                  : isOnline
                    ? 'ONLINE & ACCEPTING TRIPS'
                    : 'OFFLINE'}
              </Text>
              <Text
                style={[
                  s.onlineToggleText,
                  {
                    color: blocked
                      ? 'rgba(255,255,255,0.75)'
                      : isOnline
                        ? Colors.textInverse
                        : Colors.textTertiary,
                  },
                ]}
              >
                {blocked
                  ? 'COMPLIES REMAIN UNAVAILABLE'
                  : isOnline
                    ? 'TAP TO GO OFFLINE'
                    : 'TAP TO GO ONLINE'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── RIDE REQUESTS LIST ── */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Incoming Requests ({incomingCount})</Text>
          </View>
          {incomingCount === 0 ? (
            <View style={[s.card, s.emptyState]}>
              <Icon name="car-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No Ride Requests</Text>
              <Text style={s.emptySubtitle}>
                {isOnline
                  ? 'Requests will appear here when nearby riders book a ride.'
                  : 'Go online to start receiving ride requests.'}
              </Text>
            </View>
          ) : (
            <>
              {rideRequests.map((ride) => (
                <View key={ride.id} style={s.card}>
                  <View style={[s.cardAccent, { backgroundColor: SemanticColors.ride }]} />
                  <View style={s.rideTop}>
                    <View style={s.riderInfo}>
                      <View style={[s.riderAvatar, { backgroundColor: SemanticColors.rideLight }]}>
                        <Text style={[s.riderInitial, { color: SemanticColors.ride }]}>
                          {ride.rider.charAt(0)}
                        </Text>
                      </View>
                      <View>
                        <Text style={s.riderName}>{ride.rider}</Text>
                        <View style={s.ratingRow}>
                          <Icon name="star" size={12} color={Colors.star} />
                          <Text style={s.riderRating}>{ride.riderRating.toFixed(1)}</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={s.rideEarnings}>${ride.fareUsd.toFixed(2)}</Text>
                  </View>
                  <View style={s.routeContainer}>
                    <View style={s.routePoint}>
                      <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
                      <Text style={s.routeText}>{ride.pickup}</Text>
                    </View>
                    <View style={s.routeLine} />
                    <View style={s.routePoint}>
                      <View style={[s.routeDot, { backgroundColor: Colors.warning }]} />
                      <Text style={s.routeText}>{ride.dropoff}</Text>
                    </View>
                  </View>
                  <View style={s.rideMeta}>
                    <View style={s.rideMetaItem}>
                      <Icon name="navigate" size={12} color={Colors.textTertiary} />
                      <Text style={s.rideMetaText}>{ride.distanceKm.toFixed(1)} km</Text>
                    </View>
                    <View style={s.rideMetaItem}>
                      <Icon name="time" size={12} color={Colors.textTertiary} />
                      <Text style={s.rideMetaText}>~{Math.round(ride.etaSeconds / 60)} min</Text>
                    </View>
                  </View>
                  <View style={s.rideActions}>
                    <Button
                      title="Decline"
                      variant="ghost"
                      size="small"
                      fullWidth={false}
                      onPress={() => handleDeclineRide(ride.id)}
                      style={s.declineBtn}
                    />
                    <Button
                      title="Accept Ride"
                      variant="primary"
                      size="small"
                      fullWidth={false}
                      onPress={() => handleAcceptRide(ride.id)}
                    />
                  </View>
                </View>
              ))}
              {appSearchingRide && (
                <View key={appSearchingRide.id} style={s.card}>
                  <View style={[s.cardAccent, { backgroundColor: SemanticColors.ride }]} />
                  <View style={s.rideTop}>
                    <View style={s.riderInfo}>
                      <View style={[s.riderAvatar, { backgroundColor: SemanticColors.rideLight }]}>
                        <Text style={[s.riderInitial, { color: SemanticColors.ride }]}>R</Text>
                      </View>
                      <View>
                        <Text style={s.riderName}>{user.name || 'Rider'}</Text>
                        <View style={s.ratingRow}>
                          <Icon name="star" size={12} color={Colors.star} />
                          <Text style={s.riderRating}>Live request</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={s.rideEarnings}>
                      ${(appSearchingRide.fare.usd || 0).toFixed(2)}
                    </Text>
                  </View>
                  <View style={s.routeContainer}>
                    <View style={s.routePoint}>
                      <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
                      <Text style={s.routeText}>{appSearchingRide.pickup}</Text>
                    </View>
                    <View style={s.routeLine} />
                    <View style={s.routePoint}>
                      <View style={[s.routeDot, { backgroundColor: Colors.warning }]} />
                      <Text style={s.routeText}>{appSearchingRide.dropoff}</Text>
                    </View>
                  </View>
                  <View style={s.rideMeta}>
                    <View style={s.rideMetaItem}>
                      <Icon name="navigate" size={12} color={Colors.textTertiary} />
                      <Text style={s.rideMetaText}>
                        {appSearchingRide.distanceKm.toFixed(1)} km
                      </Text>
                    </View>
                    <View style={s.rideMetaItem}>
                      <Icon name="time" size={12} color={Colors.textTertiary} />
                      <Text style={s.rideMetaText}>
                        ~{Math.round(appSearchingRide.etaSeconds / 60)} min
                      </Text>
                    </View>
                  </View>
                  <View style={s.rideActions}>
                    <Button
                      title="Decline"
                      variant="ghost"
                      size="small"
                      fullWidth={false}
                      onPress={() => handleDeclineRide(appSearchingRide.id)}
                      style={s.declineBtn}
                    />
                    <Button
                      title="Accept Ride"
                      variant="primary"
                      size="small"
                      fullWidth={false}
                      onPress={() => handleAcceptRide(appSearchingRide.id)}
                    />
                  </View>
                </View>
              )}
            </>
          )}
        </View>

        {/* ── FOOD DELIVERY REQUESTS ── */}
        {(foodRequests.length > 0 || activeFood) && (
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Food Deliveries</Text>
            </View>
            {activeFood ? (
              <View style={s.card}>
                <View style={[s.cardAccent, { backgroundColor: SemanticColors.eat }]} />
                <View style={s.rideTop}>
                  <View style={s.riderInfo}>
                    <View style={[s.riderAvatar, { backgroundColor: SemanticColors.eatLight }]}>
                      <Icon name="restaurant" size={18} color={SemanticColors.eat} />
                    </View>
                    <View>
                      <Text style={s.riderName}>
                        #{activeFood.id} · {activeFood.provider}
                      </Text>
                      <View style={s.ratingRow}>
                        <Text style={s.riderRating}>{activeFood.title}</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={s.rideEarnings}>{activeFood.amount}</Text>
                </View>
                <View style={s.routeContainer}>
                  <View style={s.routePoint}>
                    <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
                    <Text style={s.routeText}>{activeFood.provider} · Pickup</Text>
                  </View>
                  <View style={s.routeLine} />
                  <View style={s.routePoint}>
                    <View style={[s.routeDot, { backgroundColor: Colors.warning }]} />
                    <Text style={s.routeText}>Delivery to customer</Text>
                  </View>
                </View>
                <View style={s.rideActions}>
                  <Button
                    title="Complete Delivery"
                    variant="primary"
                    size="small"
                    fullWidth={false}
                    onPress={handleCompleteFood}
                  />
                </View>
              </View>
            ) : (
              foodRequests.map((order) => (
                <View key={order.id} style={s.card}>
                  <View style={[s.cardAccent, { backgroundColor: SemanticColors.eat }]} />
                  <View style={s.rideTop}>
                    <View style={s.riderInfo}>
                      <View style={[s.riderAvatar, { backgroundColor: SemanticColors.eatLight }]}>
                        <Icon name="restaurant" size={18} color={SemanticColors.eat} />
                      </View>
                      <View>
                        <Text style={s.riderName}>
                          #{order.id} · {order.provider}
                        </Text>
                        <View style={s.ratingRow}>
                          <Text style={s.riderRating}>{order.title}</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={s.rideEarnings}>{order.amount}</Text>
                  </View>
                  <View style={s.routeContainer}>
                    <View style={s.routePoint}>
                      <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
                      <Text style={s.routeText}>{order.provider} · Pickup</Text>
                    </View>
                    <View style={s.routeLine} />
                    <View style={s.routePoint}>
                      <View style={[s.routeDot, { backgroundColor: Colors.warning }]} />
                      <Text style={s.routeText}>Delivery to customer</Text>
                    </View>
                  </View>
                  <View style={s.rideActions}>
                    <Button
                      title="Accept Delivery"
                      variant="primary"
                      size="small"
                      fullWidth={false}
                      onPress={() => handleAcceptFood(order.id)}
                    />
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* ── ACTIVE RIDE PANEL ── */}
        {hasActiveRide && activeRide && (
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Active Ride</Text>
              <StatusBadge status={activeRide.status} />
            </View>
            <UnifiedStatusBar
              statusLabel={
                activeRide.status === 'in_progress'
                  ? 'Trip in progress'
                  : activeRide.status === 'arrived'
                    ? 'Driver arrived at pickup'
                    : activeRide.status === 'en_route'
                      ? 'Driver en route to pickup'
                      : 'Driver assigned'
              }
              statusIcon="car"
              accent={SemanticColors.ride}
              currentEtaMin={Math.round(activeRide.etaSeconds / 60)}
              timeline={[
                { label: 'Request accepted', done: true },
                {
                  label: 'Driver en route to pickup',
                  done: ['en_route', 'arrived', 'in_progress'].includes(activeRide.status),
                },
                {
                  label: 'Driver arrived at pickup',
                  done: ['arrived', 'in_progress'].includes(activeRide.status),
                },
                {
                  label: 'Trip in progress',
                  done: activeRide.status === 'in_progress',
                },
                { label: 'Completed', done: activeRide.status === 'completed' },
              ]}
            />
            <View style={s.card}>
              <View style={s.rideTop}>
                <View style={s.riderInfo}>
                  <View style={[s.riderAvatar, { backgroundColor: SemanticColors.rideLight }]}>
                    <Icon name="car" size={18} color={SemanticColors.ride} />
                  </View>
                  <View>
                    <Text style={s.riderName}>{activeRide.driver?.name || 'Tinashe M.'}</Text>
                    <View style={s.ratingRow}>
                      <Icon name="star" size={12} color={Colors.star} />
                      <Text style={s.riderRating}>
                        {activeRide.driver
                          ? `${activeRide.driver.rating} · ${activeRide.driver.rides} rides`
                          : 'Assigned driver'}
                      </Text>
                    </View>
                  </View>
                </View>
                <Text style={s.rideEarnings}>${(activeRide.fare.usd || 0).toFixed(2)}</Text>
              </View>
              <View style={s.routeContainer}>
                <View style={s.routePoint}>
                  <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
                  <Text style={s.routeText}>{activeRide.pickup}</Text>
                </View>
                <View style={s.routeLine} />
                <View style={s.routePoint}>
                  <View style={[s.routeDot, { backgroundColor: Colors.warning }]} />
                  <Text style={s.routeText}>{activeRide.dropoff}</Text>
                </View>
              </View>
              <View style={s.rideMeta}>
                <View style={s.rideMetaItem}>
                  <Icon name="navigate" size={12} color={Colors.textTertiary} />
                  <Text style={s.rideMetaText}>{activeRide.distanceKm.toFixed(1)} km</Text>
                </View>
                <View style={s.rideMetaItem}>
                  <Icon name="time" size={12} color={Colors.textTertiary} />
                  <Text style={s.rideMetaText}>~{Math.round(activeRide.etaSeconds / 60)} min</Text>
                </View>
                {activeRide.driver && (
                  <View style={s.rideMetaItem}>
                    <Icon name="car-sport" size={12} color={Colors.textTertiary} />
                    <Text style={s.rideMetaText}>
                      {activeRide.driver.vehicle} · {activeRide.driver.plate}
                    </Text>
                  </View>
                )}
                {activeRide.parcel && (
                  <View style={s.dynamicCarrierTag}>
                    <Icon name="cube" size={12} color={SemanticColors.shop} />
                    <Text style={s.dynamicCarrierText}>Dynamic Carrier · ride + parcel</Text>
                  </View>
                )}
              </View>
              <View style={s.rideActions}>
                {activeRide.status === 'in_progress' ? (
                  <Button
                    title="Complete Ride"
                    variant="primary"
                    size="small"
                    fullWidth={false}
                    onPress={handleCompleteRide}
                  />
                ) : activeRide.status === 'accepted' ||
                  activeRide.status === 'en_route' ||
                  activeRide.status === 'arrived' ? (
                  <Button
                    title="Start Trip"
                    variant="primary"
                    size="small"
                    fullWidth={false}
                    onPress={handleStartTrip}
                  />
                ) : null}
                <TouchableOpacity
                  style={s.breakdownBtn}
                  onPress={handleBreakdown}
                  activeOpacity={0.8}
                >
                  <Icon name="warning" size={14} color={Colors.error} />
                  <Text style={s.breakdownBtnText}>Breakdown</Text>
                </TouchableOpacity>
              </View>
            </View>

            {activeRide.status === 'arrived' && (
              <View style={s.qrCard}>
                <View style={s.qrHeader}>
                  <View style={s.qrIconWrap}>
                    <Icon name="qr-code" size={16} color={SemanticColors.ride} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.qrTitle}>
                      {qrVerified ? 'Handoff verified' : 'QR Ride Handoff'}
                    </Text>
                    <Text style={s.qrSub}>
                      {qrVerified
                        ? 'Client scan confirmed — starting trip'
                        : 'Ask the client to scan to confirm handoff'}
                    </Text>
                  </View>
                  {qrVerified && <Icon name="checkmark-circle" size={20} color={Colors.success} />}
                </View>
                {qrToken && !qrVerified && (
                  <>
                    <View style={s.qrVisual}>
                      <QRCode value={JSON.stringify(qrToken)} size={148} color="#004D40" />
                    </View>
                    <Text style={s.qrExpiry}>Token expires in 5 min · offline-verifiable</Text>
                    <Button
                      title="Client scanned — verify"
                      variant="primary"
                      size="small"
                      fullWidth
                      onPress={handleQrHandoff}
                    />
                  </>
                )}
              </View>
            )}
          </View>
        )}

        {/* ── LIVE SYNC + SMART ETA ── */}
        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Live Sync</Text>
            <Text style={s.syncTierText}>{syncQueue.filter((e) => !e.synced).length} pending</Text>
          </View>
          <View style={s.syncCard}>
            {(
              [
                ['critical', lastSyncAt.critical],
                ['batch', lastSyncAt.batch],
                ['queued', lastSyncAt.queued],
              ] as const
            ).map(([tier, ts]) => {
              const pending = syncQueue.filter((e) => e.tier === tier && !e.synced).length;
              return (
                <View key={tier} style={s.syncRow}>
                  <View style={s.syncIcon}>
                    <Icon
                      name={tier === 'critical' ? 'flash' : tier === 'batch' ? 'sync' : 'time'}
                      size={14}
                      color={
                        tier === 'critical'
                          ? Colors.error
                          : tier === 'batch'
                            ? Colors.primary
                            : Colors.textTertiary
                      }
                    />
                  </View>
                  <View style={s.syncInfo}>
                    <Text style={s.syncLabel}>{tier}</Text>
                    <Text style={s.syncSub}>
                      {ts ? `${Math.round((Date.now() - ts) / 1000)}s ago` : 'not synced'} ·{' '}
                      {pending} pending
                    </Text>
                  </View>
                  {pending > 0 && (
                    <TouchableOpacity
                      style={s.syncFlushBtn}
                      onPress={() => {
                        flushSyncTier(tier);
                        showToast(`${tier} events flushed`, 'info');
                      }}
                    >
                      <Text style={s.syncFlushText}>Flush</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
            {hasActiveRide && activeRide && (
              <>
                <View style={s.syncDivider} />
                <View style={s.syncRow}>
                  <View style={s.syncIcon}>
                    <Icon name="navigate" size={14} color={SemanticColors.ride} />
                  </View>
                  <View style={s.syncInfo}>
                    <Text style={s.syncLabel}>Smart ETA</Text>
                    <Text style={s.syncSub}>
                      {geofence.nearPickup
                        ? 'Geofence hit — near pickup!'
                        : `~${Math.max(3, Math.round((activeRide.distanceKm / 32) * 60))} min (auto-recalc on)`}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={s.syncFlushBtn}
                    onPress={() => {
                      const eta = recalculateEta(activeRide.id, 'ride');
                      showToast(`ETA recalculated: ~${eta} min`, 'info');
                    }}
                  >
                    <Text style={s.syncFlushText}>Recalc</Text>
                  </TouchableOpacity>
                </View>
                <View style={s.proxRow}>
                  <TouchableOpacity
                    style={[s.proxBtn, geofence.nearPickup && s.proxBtnOn]}
                    onPress={() => {
                      reportDriverProximity(400);
                      showToast(
                        geofence.nearPickup
                          ? 'Geofence alert already triggered'
                          : 'Near pickup (400 m) — geofence alert sent',
                        geofence.nearPickup ? 'info' : 'success'
                      );
                    }}
                  >
                    <Icon name="location" size={13} color={Colors.white} />
                    <Text style={s.proxBtnText}>Simulate 400 m</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.proxBtn}
                    onPress={() => {
                      reportDriverProximity(1200);
                      showToast('Position updated: 1.2 km from pickup', 'info');
                    }}
                  >
                    <Icon name="location" size={13} color={Colors.white} />
                    <Text style={s.proxBtnText}>Simulate 1.2 km</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>

        {/* ── VEHICLE CARD WITH IMAGE ── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Active Vehicle</Text>
          <View style={s.vehicleCardWithImage}>
            <Image
              source={require('../../../assets/images/hero_ride.jpg')}
              style={s.vehicleImage}
            />
            <View style={s.vehicleDetailsOverlay}>
              <View style={s.vehicleInfoLeft}>
                <Text style={s.vehicleModel}>2024 Mercedes C-Class</Text>
                <Text style={s.vehiclePlateNumber}>ABC 1234 • Executive Black</Text>
              </View>
              <StatusBadge status="Approved" />
            </View>
          </View>
        </View>

        {/* ── EARNINGS HISTORY ── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Earnings History</Text>
          <View style={s.card}>
            {earningsRows.length === 0 ? (
              <Text style={s.emptySubtitle}>No earnings yet — accept a ride to get started</Text>
            ) : (
              earningsRows.map((entry, i) => (
                <View
                  key={entry.date}
                  style={[s.historyRow, i < earningsRows.length - 1 && s.historyRowBorder]}
                >
                  <View>
                    <Text style={s.historyDate}>{entry.date}</Text>
                    <Text style={s.historyRides}>{entry.rides} rides completed</Text>
                  </View>
                  <Text style={s.historyAmount}>${entry.amount.toFixed(2)}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* ── SOBRIETY CHECK HISTORY ── */}
        {sobrietyChecks.length > 0 && (
          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Sobriety Check History</Text>
            </View>
            <View style={s.card}>
              {[...sobrietyChecks].reverse().map((check, i, arr) => {
                const passed = check.result === 'pass';
                const failed = check.result === 'fail';
                return (
                  <React.Fragment key={check.id}>
                    <View style={s.historyRow}>
                      <View
                        style={[
                          s.sobrietyIconWrap,
                          {
                            backgroundColor: passed
                              ? Colors.successLight
                              : failed
                                ? Colors.errorLight
                                : Colors.surfaceSecondary,
                          },
                        ]}
                      >
                        <Icon
                          name={
                            passed ? 'checkmark-circle' : failed ? 'close-circle' : 'time-outline'
                          }
                          size={18}
                          color={
                            passed ? Colors.success : failed ? Colors.error : Colors.textTertiary
                          }
                        />
                      </View>
                      <View style={s.sobrietyInfo}>
                        <Text style={s.sobrietyDate}>
                          {new Date(check.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                          {' · '}
                          {new Date(check.createdAt).toLocaleTimeString('en-GB', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                        <Text style={s.sobrietyMeta}>
                          {check.result === null
                            ? 'Pending check'
                            : passed
                              ? `Passed · ${check.reactionTimeMs} ms`
                              : `Failed · ${check.reactionTimeMs} ms`}
                        </Text>
                      </View>
                      <StatusBadge
                        status={passed ? 'Approved' : failed ? 'Blocked' : 'Processing'}
                        size="small"
                      />
                    </View>
                    {i < arr.length - 1 && <View style={s.historyRowBorder} />}
                  </React.Fragment>
                );
              })}
            </View>
          </View>
        )}

        <View style={s.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  complianceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.successMuted,
    gap: Spacing.s,
  },
  complianceBannerBlocked: {
    backgroundColor: Colors.errorLight,
    borderColor: Colors.errorMuted,
  },
  complianceIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  complianceInfo: {
    flex: 1,
  },
  complianceBannerTitle: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  complianceBannerSubtitle: {
    ...Typography.caption1,
    color: Colors.success,
    marginTop: Spacing.xxxs,
  },
  safetyRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  safetyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  safetyBtnText: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  headerCard: {
    backgroundColor: SemanticColors.ride,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.s,
    ...Shadow.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: Spacing.s,
  },
  profileHeaderInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginLeft: Spacing.s,
  },
  driverAvatarHeader: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  vehicleCardWithImage: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.xs,
    height: 160,
    position: 'relative',
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
  },
  vehicleDetailsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    padding: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vehicleInfoLeft: {
    flex: 1,
  },
  vehicleModel: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  vehiclePlateNumber: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
    marginTop: 2,
  },
  greeting: {
    ...Typography.subhead,
    color: Colors.textInverse,
    opacity: 0.7,
    marginBottom: Spacing.xxs,
  },
  providerName: {
    ...Typography.title1,
    color: Colors.textInverse,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingHorizontal: Spacing.ml,
    marginTop: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.l,
    padding: Spacing.ms,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statAmount: {
    ...Typography.headline,
    color: Colors.textInverse,
  },
  statLabel: {
    ...Typography.caption1,
    color: Colors.textInverse,
    opacity: 0.7,
  },
  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.ms,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  seeAll: {
    ...Typography.footnote,
    color: SemanticColors.ride,
    fontWeight: '600',
  },
  touchTarget: {
    minHeight: 44,
    justifyContent: 'center',
  },
  onlineBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  onlineBarActive: {
    backgroundColor: Colors.success,
  },
  onlineBarInactive: {
    backgroundColor: Colors.surfaceSecondary,
  },
  onlineBarBlocked: {
    backgroundColor: Colors.error,
  },
  onlineLabel: {
    ...Typography.footnote,
    fontWeight: '600',
    flex: 1,
  },
  onlineToggleText: {
    ...Typography.caption1,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: BorderRadius.l,
    borderBottomLeftRadius: BorderRadius.l,
  },
  rideTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  riderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  riderAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  riderInitial: {
    ...Typography.headline,
    fontSize: 16,
  },
  riderName: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    marginTop: Spacing.xxxs,
  },
  riderRating: {
    ...Typography.caption1,
    color: Colors.textSecondary,
  },
  rideEarnings: {
    ...Typography.headline,
    color: Colors.success,
  },
  routeContainer: {
    paddingLeft: Spacing.xs,
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  routeDot: {
    width: 10,
    height: 10,
    borderRadius: BorderRadius.full,
  },
  routeLine: {
    width: 2,
    height: 12,
    marginLeft: 4,
    marginVertical: Spacing.xxs,
    backgroundColor: Colors.border,
  },
  routeText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
  },
  rideMeta: {
    flexDirection: 'row',
    gap: Spacing.m,
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  rideMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
  },
  rideMetaText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  rideActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.s,
    marginLeft: Spacing.ms,
  },
  breakdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.errorLight,
    backgroundColor: Colors.errorLight,
  },
  breakdownBtnText: { ...Typography.caption1, fontWeight: '700', color: Colors.error },
  qrCard: {
    marginTop: Spacing.s,
    backgroundColor: SemanticColors.rideLight,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: SemanticColors.rideMuted,
  },
  qrHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  qrIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrTitle: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary },
  qrSub: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  qrVisual: {
    alignSelf: 'center',
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginVertical: Spacing.m,
    ...Shadow.sm,
  },
  qrExpiry: {
    textAlign: 'center',
    fontSize: 11,
    color: Colors.textTertiary,
    marginBottom: Spacing.s,
  },
  dynamicCarrierTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: SemanticColors.shopLight,
  },
  dynamicCarrierText: { ...Typography.caption2, fontWeight: '700', color: SemanticColors.shop },
  syncTierText: { ...Typography.caption2, color: Colors.textTertiary },
  syncCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.sm,
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  syncIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncInfo: { flex: 1 },
  syncLabel: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  syncSub: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  syncFlushBtn: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
  },
  syncFlushText: { ...Typography.caption2, fontWeight: '700', color: Colors.primary },
  syncDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.xs,
  },
  proxRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginTop: Spacing.s,
  },
  proxBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primary,
  },
  proxBtnOn: { backgroundColor: Colors.success },
  proxBtnText: { ...Typography.caption2, fontWeight: '700', color: Colors.white },
  declineBtn: {},
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
  },
  historyRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  historyDate: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  historyRides: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyAmount: {
    ...Typography.headline,
    color: Colors.success,
  },
  sobrietyIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sobrietyInfo: {
    flex: 1,
  },
  sobrietyDate: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  sobrietyMeta: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  vehicleIconWrap: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  vehiclePlate: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl * 2,
  },
  emptyTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.m,
    fontWeight: '600',
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
    paddingHorizontal: Spacing.l,
  },
  bottomSpacer: {
    height: 100,
  },
});

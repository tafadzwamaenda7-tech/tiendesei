import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image } from 'react-native';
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
import { formatBlockedUntil } from '../../../src/services/driverSafety';
import { useDemoStore } from '../../../src/store/demoStore';
import type { Driver, RideBooking } from '../../../src/types';

const rideRequests = [
  {
    id: '#RIDE-501',
    rider: 'Chiedza N.',
    pickup: 'Eastgate Mall',
    dropoff: 'Harare Gardens',
    distance: '4.2 km',
    earnings: '$8.50',
    rating: '4.8',
  },
  {
    id: '#RIDE-502',
    rider: 'Tendai K.',
    pickup: 'Borrowdale SPA',
    dropoff: 'City Centre',
    distance: '6.1 km',
    earnings: '$12.00',
    rating: '4.5',
  },
  {
    id: '#RIDE-503',
    rider: 'Rudo M.',
    pickup: 'Avondale Shops',
    dropoff: 'Msasa Park',
    distance: '3.8 km',
    earnings: '$7.00',
    rating: '4.9',
  },
];

const earningsHistory = [
  { date: 'Today', amount: '$142', rides: 8 },
  { date: 'Yesterday', amount: '$186', rides: 11 },
  { date: 'Jul 23', amount: '$98', rides: 6 },
];

export default function DriverDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user, driverVerification, isDriverBlocked, getDriverBlockInfo, sobrietyChecks } =
    useApp();
  const { state, toggleDriverStatus, updateRideStatus, deleteRideBooking } = useDemoStore();
  
  // Get driver data from store
  const driverData = state.drivers?.[0] || null;
  const rideBookings = state.rideBookings || [];
  
  // Filter rides for this driver (in demo, show all available rides)
  const availableRides = rideBookings.filter((r: RideBooking) => r.status === 'pending');
  
  const [isOnline, setIsOnline] = useState(driverData?.available ?? true);
  const [loading, setLoading] = useState(true);

  const blockInfo = getDriverBlockInfo();
  const blocked = isDriverBlocked();

  const handleToggleOnline = async () => {
    if (blocked) return;
    const newStatus = !isOnline;
    setIsOnline(newStatus);
    if (driverData?.id) {
      await toggleDriverStatus(driverData.id, newStatus);
    }
  };

  const handleAcceptRide = async (rideId: string) => {
    await updateRideStatus(rideId, 'accepted');
  };

  const handleDeclineRide = async (rideId: string) => {
    await deleteRideBooking(rideId);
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
              <Text style={s.statAmount}>8</Text>
              <Text style={s.statLabel}>Rides Today</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statAmount}>$142</Text>
              <Text style={s.statLabel}>Earnings</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.warningLight }]}>
                <Icon name="star" size={18} color={Colors.warning} />
              </View>
              <Text style={s.statAmount}>4.9</Text>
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
            <Text style={s.sectionTitle}>Incoming Requests ({availableRides.length})</Text>
          </View>
          {availableRides.length === 0 ? (
            <View style={[s.card, s.emptyState]}>
              <Icon name="car-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No Ride Requests</Text>
              <Text style={s.emptySubtitle}>
                {isOnline ? 'Requests will appear here when nearby riders book a ride.' : 'Go online to start receiving ride requests.'}
              </Text>
            </View>
          ) : (
            availableRides.map((ride: RideBooking, i: number) => (
              <View key={ride.id || i} style={s.card}>
                <View style={[s.cardAccent, { backgroundColor: SemanticColors.ride }]} />
                <View style={s.rideTop}>
                  <View style={s.riderInfo}>
                    <View style={[s.riderAvatar, { backgroundColor: SemanticColors.rideLight }]}>
                      <Text style={[s.riderInitial, { color: SemanticColors.ride }]}>
                        {(ride.user?.name || 'Rider').charAt(0)}
                      </Text>
                    </View>
                    <View>
                      <Text style={s.riderName}>{ride.user?.name || 'Rider'}</Text>
                      <View style={s.ratingRow}>
                        <Icon name="star" size={12} color={Colors.star} />
                        <Text style={s.riderRating}>{ride.user?.rating || '4.8'}</Text>
                      </View>
                    </View>
                  </View>
                  <Text style={s.rideEarnings}>${(ride.estimatedFare || 0).toFixed(2)}</Text>
                </View>
                <View style={s.routeContainer}>
                  <View style={s.routePoint}>
                    <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
                    <Text style={s.routeText}>{ride.pickupLocation?.address || 'Pickup location'}</Text>
                  </View>
                  <View style={s.routeLine} />
                  <View style={s.routePoint}>
                    <View style={[s.routeDot, { backgroundColor: Colors.warning }]} />
                    <Text style={s.routeText}>{ride.dropoffLocation?.address || 'Dropoff location'}</Text>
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
            ))
          )}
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
            {earningsHistory.map((entry, i) => (
              <View
                key={i}
                style={[s.historyRow, i < earningsHistory.length - 1 && s.historyRowBorder]}
              >
                <View>
                  <Text style={s.historyDate}>{entry.date}</Text>
                  <Text style={s.historyRides}>{entry.rides} rides completed</Text>
                </View>
                <Text style={s.historyAmount}>{entry.amount}</Text>
              </View>
            ))}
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

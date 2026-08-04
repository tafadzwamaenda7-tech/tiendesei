import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';

const DETAILS: Record<
  string,
  {
    id: string;
    status: string;
    pickup: string;
    dropoff: string;
    driver: {
      name: string;
      initials: string;
      rating: number;
      rides: number;
      vehicle: string;
      plate: string;
      phone: string;
    };
    financial: {
      baseFare: number;
      distanceKm: number;
      distanceCost: number;
      timeMin: number;
      timeCost: number;
      surge: number;
      surgeCost: number;
      tolls: number;
      total: number;
      totalZig: number;
    };
    timeline: { event: string; time: string }[];
    duration: number;
  }
> = {
  'RIDE-4829': {
    id: 'RIDE-4829',
    status: 'completed',
    pickup: '123 Main St, Harare',
    dropoff: 'Robert Mugabe Intl Airport',
    driver: {
      name: 'Tinashe M.',
      initials: 'TM',
      rating: 4.8,
      rides: 245,
      vehicle: 'Toyota Corolla',
      plate: 'ABC 1234',
      phone: '0772 123 456',
    },
    financial: {
      baseFare: 5.0,
      distanceKm: 12,
      distanceCost: 3.5,
      timeMin: 15,
      timeCost: 2.0,
      surge: 1.2,
      surgeCost: 1.0,
      tolls: 0.5,
      total: 12.5,
      totalZig: 450,
    },
    timeline: [
      { event: 'Ride requested', time: '8:30 AM' },
      { event: 'Driver accepted', time: '8:30 AM' },
      { event: 'Driver arrived', time: '8:35 AM' },
      { event: 'Ride started', time: '8:36 AM' },
      { event: 'Ride completed', time: '8:55 AM' },
    ],
    duration: 25,
  },
};

const DEFAULT_DETAIL = {
  id: 'RIDE-4828',
  status: 'completed',
  pickup: '456 High St, Harare',
  dropoff: '123 Main St, Harare',
  driver: {
    name: 'Tendai R.',
    initials: 'TR',
    rating: 4.6,
    rides: 189,
    vehicle: 'Honda Fit',
    plate: 'ABC 5678',
    phone: '0773 456 789',
  },
  financial: {
    baseFare: 4.0,
    distanceKm: 8.7,
    distanceCost: 2.8,
    timeMin: 12,
    timeCost: 1.5,
    surge: 1.0,
    surgeCost: 0,
    tolls: 0,
    total: 8.3,
    totalZig: 299,
  },
  timeline: [
    { event: 'Ride requested', time: '6:00 PM' },
    { event: 'Driver accepted', time: '6:01 PM' },
    { event: 'Driver arrived', time: '6:06 PM' },
    { event: 'Ride started', time: '6:07 PM' },
    { event: 'Ride completed', time: '6:25 PM' },
  ],
  duration: 18,
};

export default function RideDetailsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);
  const d = DETAILS[id as string] || { ...DEFAULT_DETAIL, id: id as string };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
          <View style={s.headerCenter}>
            <SkeletonLoader width={100} height={16} />
            <SkeletonLoader width={60} height={12} style={{ marginTop: 4 }} />
          </View>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
        </View>
        <View style={{ paddingHorizontal: Spacing.l, paddingTop: Spacing.m }}>
          <SkeletonLoader height={200} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width="50%" height={18} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={200} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={120} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={100} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={s.headerCenter}>
          <Text style={s.headerTitle}>{d.id}</Text>
          <View style={s.statusBadge}>
            <View
              style={[
                s.statusDot,
                {
                  backgroundColor:
                    d.status === 'completed'
                      ? Colors.success
                      : d.status === 'canceled'
                        ? Colors.warning
                        : Colors.error,
                },
              ]}
            />
            <Text
              style={[
                s.statusText,
                {
                  color:
                    d.status === 'completed'
                      ? Colors.success
                      : d.status === 'canceled'
                        ? Colors.warning
                        : Colors.error,
                },
              ]}
            >
              {d.status.charAt(0).toUpperCase() + d.status.slice(1)}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => setFavorite(!favorite)} style={s.favBtn}>
          <Icon
            name={favorite ? 'heart' : 'heart-outline'}
            size={22}
            color={favorite ? Colors.error : Colors.textTertiary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.mapReplay}>
          <View style={s.mapGrid}>
            <View style={[s.gridLine, { top: '33%' }]} />
            <View style={[s.gridLine, { top: '66%' }]} />
            <View style={[s.gridLineV, { left: '33%' }]} />
            <View style={[s.gridLineV, { left: '66%' }]} />
          </View>
          <View style={s.mapRouteLine}>
            <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
            <View style={s.routeDash} />
            <View style={[s.routeDot, { backgroundColor: Colors.error }]} />
          </View>
          <View style={s.playBtn}>
            <Icon name="play" size={20} color={Colors.white} />
          </View>
          <View style={s.mapStats}>
            <Icon name="time" size={12} color={Colors.white} />
            <Text style={s.mapStatText}>
              {d.duration} min · {d.financial.distanceKm} km
            </Text>
          </View>
        </View>

        <View style={s.section}>
          <View style={s.routeCard}>
            <View style={s.routeTimeline}>
              <View style={[s.routeDot2, { backgroundColor: Colors.success }]} />
              <View style={s.routeTimelineLine} />
              <View style={[s.routeDot2, { backgroundColor: Colors.error }]} />
            </View>
            <View style={s.routeTextCol}>
              <Text style={s.routeLabel}>Pickup</Text>
              <Text style={s.routePoint}>{d.pickup}</Text>
              <View style={{ height: Spacing.m }} />
              <Text style={s.routeLabel}>Drop-off</Text>
              <Text style={s.routePoint}>{d.dropoff}</Text>
            </View>
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Fare Breakdown</Text>
          <View style={s.fareCard}>
            <View style={s.fareRow}>
              <Text style={s.fareLabel}>Base fare</Text>
              <Text style={s.fareValue}>${d.financial.baseFare.toFixed(2)}</Text>
            </View>
            <View style={s.fareRow}>
              <Text style={s.fareLabel}>{d.financial.distanceKm} km</Text>
              <Text style={s.fareValue}>${d.financial.distanceCost.toFixed(2)}</Text>
            </View>
            <View style={s.fareRow}>
              <Text style={s.fareLabel}>{d.financial.timeMin} min</Text>
              <Text style={s.fareValue}>${d.financial.timeCost.toFixed(2)}</Text>
            </View>
            {d.financial.surgeCost > 0 && (
              <View style={s.fareRow}>
                <Text style={s.fareLabel}>Surge ({d.financial.surge}x)</Text>
                <Text style={s.fareValue}>${d.financial.surgeCost.toFixed(2)}</Text>
              </View>
            )}
            {d.financial.tolls > 0 && (
              <View style={s.fareRow}>
                <Text style={s.fareLabel}>Tolls</Text>
                <Text style={s.fareValue}>${d.financial.tolls.toFixed(2)}</Text>
              </View>
            )}
            <View style={s.fareDivider} />
            <View style={s.fareTotalRow}>
              <Text style={s.fareTotalLabel}>Total</Text>
              <View style={s.fareTotalRight}>
                <Text style={s.fareTotalValue}>${d.financial.total.toFixed(2)}</Text>
                <Text style={s.fareTotalZig}>ZWG {d.financial.totalZig}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Timeline</Text>
          <View style={s.timelineCard}>
            {d.timeline.map((item, i) => {
              const isLast = i === d.timeline.length - 1;
              return (
                <View key={i} style={[s.timelineItem, !isLast && s.timelineItemActive]}>
                  <View style={s.timelineLeft}>
                    <View
                      style={[
                        s.timelineDot,
                        isLast ? s.timelineDotCompleted : s.timelineDotDefault,
                      ]}
                    >
                      {isLast && <Icon name="checkmark" size={8} color={Colors.white} />}
                    </View>
                    {!isLast && <View style={s.timelineLine} />}
                  </View>
                  <View style={s.timelineContent}>
                    <Text style={[s.timelineEvent, isLast && s.timelineEventCompleted]}>
                      {item.event}
                    </Text>
                    <Text style={s.timelineTime}>{item.time}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Driver</Text>
          <View style={s.driverCard}>
            <View style={s.driverAvatar}>
              <Text style={s.driverInitials}>{d.driver.initials}</Text>
            </View>
            <View style={s.driverInfo}>
              <Text style={s.driverName}>{d.driver.name}</Text>
              <Text style={s.driverVehicle}>
                {d.driver.vehicle} · {d.driver.plate}
              </Text>
              <View style={s.driverRating}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={s.driverRatingText}>
                  {d.driver.rating} ({d.driver.rides} rides)
                </Text>
              </View>
            </View>
          </View>
          <View style={s.driverActions}>
            <TouchableOpacity
              style={s.driverActionBtn}
              activeOpacity={0.7}
              onPress={() => Alert.alert('Chat', 'Opening chat with driver...')}
            >
              <View style={s.driverActionIconCircle}>
                <Icon name="chatbubble" size={16} color={Colors.info} />
              </View>
              <Text style={s.driverActionText}>Contact Driver</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.driverActionBtn}
              activeOpacity={0.7}
              onPress={() =>
                Alert.alert(
                  'Report',
                  'Select a reason: Unsafe Driving, Rude Behavior, Vehicle Condition, Other'
                )
              }
            >
              <View style={[s.driverActionIconCircle, { backgroundColor: Colors.errorLight }]}>
                <Icon name="flag" size={16} color={Colors.error} />
              </View>
              <Text style={[s.driverActionText, { color: Colors.error }]}>Report Driver</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Actions</Text>
          <View style={s.actionsCard}>
            <TouchableOpacity
              style={s.actionRow}
              activeOpacity={0.7}
              onPress={() => router.push('/ride')}
            >
              <View style={[s.actionIconCircle, { backgroundColor: Colors.infoLight }]}>
                <Icon name="car" size={18} color={Colors.info} />
              </View>
              <Text style={s.actionText}>Re-book this route</Text>
              <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
            <View style={s.actionSeparator} />
            <TouchableOpacity
              style={s.actionRow}
              activeOpacity={0.7}
              onPress={() => Alert.alert('Receipt', 'Generating PDF receipt...')}
            >
              <View style={[s.actionIconCircle, { backgroundColor: Colors.primarySurface }]}>
                <Icon name="download" size={18} color={Colors.primary} />
              </View>
              <Text style={s.actionText}>Download Receipt</Text>
              <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
            <View style={s.actionSeparator} />
            <TouchableOpacity
              style={s.actionRow}
              activeOpacity={0.7}
              onPress={() => setFavorite(!favorite)}
            >
              <View
                style={[
                  s.actionIconCircle,
                  { backgroundColor: favorite ? Colors.errorLight : Colors.successLight },
                ]}
              >
                <Icon
                  name={favorite ? 'heart' : 'heart-outline'}
                  size={18}
                  color={favorite ? Colors.error : Colors.success}
                />
              </View>
              <Text style={s.actionText}>
                {favorite ? 'Remove from Favorites' : 'Add to Favorites'}
              </Text>
              <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { alignItems: 'center' },
  headerTitle: { ...Typography.headline },
  statusBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { ...Typography.caption1, fontWeight: '500' },
  favBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },

  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  mapReplay: {
    height: 200,
    backgroundColor: Colors.surfaceSecondary,
    position: 'relative',
    overflow: 'hidden',
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
  },
  mapGrid: { ...StyleSheet.absoluteFill },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: Colors.borderLight,
  },
  mapRouteLine: {
    position: 'absolute',
    top: '45%',
    left: '15%',
    right: '15%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeDot: { width: 10, height: 10, borderRadius: 5 },
  routeDash: { flex: 1, height: 3, backgroundColor: Colors.info, borderRadius: 1.5 },
  playBtn: {
    position: 'absolute',
    bottom: Spacing.m,
    alignSelf: 'center',
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  mapStats: {
    position: 'absolute',
    bottom: Spacing.m,
    right: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.overlay,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
  },
  mapStatText: { ...Typography.caption2, color: Colors.white, fontWeight: '500' },

  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, marginBottom: Spacing.ms },

  routeCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  routeTimeline: { alignItems: 'center', marginRight: Spacing.ms },
  routeDot2: { width: 8, height: 8, borderRadius: 4 },
  routeTimelineLine: { width: 1.5, height: 24, backgroundColor: Colors.border, marginVertical: 3 },
  routeTextCol: { flex: 1 },
  routeLabel: { ...Typography.caption2, color: Colors.textTertiary },
  routePoint: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '500', marginTop: 2 },

  fareCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  fareRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.s },
  fareLabel: { ...Typography.subhead, color: Colors.textSecondary },
  fareValue: { ...Typography.subhead, fontWeight: '500', color: Colors.textPrimary },
  fareDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginBottom: Spacing.s,
  },
  fareTotalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fareTotalLabel: { ...Typography.headline },
  fareTotalRight: { alignItems: 'flex-end' },
  fareTotalValue: { ...Typography.priceLarge, color: Colors.primary },
  fareTotalZig: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },

  timelineCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  timelineItem: { flexDirection: 'row' },
  timelineItemActive: { paddingBottom: Spacing.m },
  timelineLeft: { alignItems: 'center', marginRight: Spacing.ms, width: 14 },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDotDefault: { backgroundColor: Colors.border },
  timelineDotCompleted: { backgroundColor: Colors.success, width: 14, height: 14, borderRadius: 7 },
  timelineLine: { width: 1.5, flex: 1, backgroundColor: Colors.border, marginTop: 4 },
  timelineContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineEvent: { ...Typography.subhead, color: Colors.textPrimary },
  timelineEventCompleted: { fontWeight: '600', color: Colors.success },
  timelineTime: { ...Typography.caption1, color: Colors.textTertiary },

  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    gap: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  driverAvatar: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverInitials: { ...Typography.title3, color: Colors.white },
  driverInfo: { flex: 1 },
  driverName: { ...Typography.headline, fontSize: 16 },
  driverVehicle: { ...Typography.caption1, color: Colors.textSecondary, marginTop: 2 },
  driverRating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  driverRatingText: { ...Typography.caption1, fontWeight: '500', color: Colors.textPrimary },
  driverActions: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.s },
  driverActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  driverActionIconCircle: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverActionText: { ...Typography.caption1, fontWeight: '500', color: Colors.info },

  actionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadow.xs,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.m,
    gap: Spacing.ms,
  },
  actionIconCircle: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionSeparator: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginLeft: 60,
  },
  actionText: { ...Typography.subhead, flex: 1, color: Colors.textPrimary },
});

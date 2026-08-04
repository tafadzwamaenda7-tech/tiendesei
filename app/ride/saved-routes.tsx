import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { useApp, RidePreferences } from '../../src/store/AppContext';

const VEHICLE_LABELS: Record<string, string> = {
  sedan: 'Sedan',
  xl: 'XL',
  bike: 'Bike',
  kombi: 'Kombi',
  bus: 'Bus',
  truck: 'Truck',
};

function PreferenceBadges({ preferences }: { preferences: RidePreferences }) {
  const badges: { label: string; icon: string }[] = [];
  if (preferences.wheelchair) badges.push({ label: 'Wheelchair', icon: 'accessibility' });
  if (preferences.childSeat) badges.push({ label: 'Child Seat', icon: 'baby' });
  if (preferences.quietRide) badges.push({ label: 'Quiet Ride', icon: 'volume-mute' });

  if (badges.length === 0) return null;

  return (
    <View style={s.prefBadges}>
      {badges.map((b) => (
        <View key={b.label} style={s.prefBadge}>
          <Icon name={b.icon} size={11} color={Colors.textSecondary} />
          <Text style={s.prefBadgeText}>{b.label}</Text>
        </View>
      ))}
    </View>
  );
}

export default function SavedRoutesScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { savedRoutes, removeSavedRoute } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleDelete = (id: string, label: string) => {
    Alert.alert('Delete Route', `Remove "${label}" from saved routes?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeSavedRoute(id) },
    ]);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 44 }} />
        </View>
        <View style={s.scrollContent}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
        <View style={s.bottomBar}>
          <SkeletonLoader height={52} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Saved Routes</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {savedRoutes.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon name="map" size={32} color={Colors.textTertiary} />
            </View>
            <Text style={s.emptyTitle}>No saved routes yet</Text>
            <Text style={s.emptySubtitle}>Save a route from the booking screen</Text>
          </View>
        ) : (
          savedRoutes.map((route) => (
            <TouchableOpacity
              key={route.id}
              style={s.card}
              activeOpacity={0.7}
              onLongPress={() => handleDelete(route.id, route.label)}
              delayLongPress={400}
            >
              <View style={s.cardTop}>
                <Text style={s.cardLabel}>{route.label}</Text>
                <Text style={s.useCount}>Used {route.useCount} times</Text>
              </View>

              <View style={s.routeRow}>
                <View style={s.routeDots}>
                  <View style={[s.dot, { backgroundColor: Colors.success }]} />
                  <View style={s.routeLine} />
                  <View style={[s.dot, { backgroundColor: Colors.error }]} />
                </View>
                <View style={s.routeAddresses}>
                  <View style={s.routeAddressRow}>
                    <Icon name="location" size={13} color={Colors.success} />
                    <Text style={s.routeAddress} numberOfLines={1}>
                      {route.pickup}
                    </Text>
                  </View>
                  <View style={s.routeAddressRow}>
                    <Icon name="location" size={13} color={Colors.error} />
                    <Text style={s.routeAddress} numberOfLines={1}>
                      {route.dropoff}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={s.cardBottom}>
                <View style={s.badges}>
                  <View style={s.vehicleBadge}>
                    <Icon
                      name={
                        route.vehicleId === 'bike'
                          ? 'bicycle'
                          : route.vehicleId === 'bus'
                            ? 'bus'
                            : 'car'
                      }
                      size={12}
                      color={Colors.info}
                    />
                    <Text style={s.vehicleBadgeText}>
                      {VEHICLE_LABELS[route.vehicleId] || route.vehicleId}
                    </Text>
                  </View>
                  <PreferenceBadges preferences={route.preferences} />
                </View>

                <TouchableOpacity
                  style={s.bookBtn}
                  activeOpacity={0.8}
                  onPress={() => router.push('/ride')}
                >
                  <Text style={s.bookBtnText}>Book</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>

      <View style={s.bottomBar}>
        <TouchableOpacity style={s.addBtn} activeOpacity={0.8} onPress={() => safeBack()}>
          <Icon name="add" size={18} color={Colors.white} />
          <Text style={s.addBtnText}>Add Route</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  headerTitle: { flex: 1, textAlign: 'center', ...Typography.largeTitle, fontSize: 20 },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingTop: Spacing.ms },

  /* Empty State */
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxxl,
    gap: Spacing.s,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  emptyTitle: { ...Typography.headline, color: Colors.textSecondary },
  emptySubtitle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },

  /* Card */
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  cardLabel: { ...Typography.headline, fontSize: 16 },
  useCount: { ...Typography.caption2, color: Colors.textTertiary },

  /* Route */
  routeRow: {
    flexDirection: 'row',
    marginBottom: Spacing.m,
  },
  routeDots: {
    alignItems: 'center',
    marginRight: Spacing.s,
    paddingTop: 4,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  routeLine: {
    width: 1.5,
    height: 24,
    backgroundColor: Colors.border,
    marginVertical: 3,
  },
  routeAddresses: { flex: 1, gap: 6 },
  routeAddressRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  routeAddress: { ...Typography.subhead, color: Colors.textSecondary, flex: 1 },

  /* Bottom Row */
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  vehicleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxxs,
    gap: Spacing.xxxs,
  },
  vehicleBadgeText: { ...Typography.caption1, fontWeight: '600', color: Colors.info, fontSize: 11 },

  prefBadges: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  prefBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    gap: Spacing.xxxs,
  },
  prefBadgeText: { ...Typography.caption1, color: Colors.textSecondary, fontSize: 10 },

  bookBtn: {
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    marginLeft: Spacing.s,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnText: { ...Typography.caption1, fontWeight: '600', color: Colors.white },

  /* Bottom Bar */
  bottomBar: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.m,
    height: 52,
    gap: Spacing.xs,
  },
  addBtnText: { ...Typography.buttonPrimary },
});

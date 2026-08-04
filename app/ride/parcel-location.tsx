import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { InteractiveMap } from '../../src/components/InteractiveMap';
import { MOCK_COURIER } from '../../src/data/parcelMock';

export default function ParcelLocation() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const courier = MOCK_COURIER;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.iconBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Live Tracking</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn}>
          <Icon name="ellipsis-vertical" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={styles.mapContainer}>
        <InteractiveMap
          height={420}
          showGrid
          showCenterPin={false}
          title={courier.route.split(' → ')[1] ?? 'Borrowdale Village'}
          subtitle={`ETA ${Math.ceil(courier.etaKm * 3)} min`}
          pins={[
            {
              id: 'courier',
              x: 30,
              y: 45,
              color: Colors.success,
              icon: 'motorbike',
              iconFamily: 'material-community',
              label: courier.name.split(' ')[0],
              pulsing: true,
            },
            {
              id: 'pickup',
              x: 55,
              y: 30,
              color: Colors.warning,
              icon: 'package-variant',
              iconFamily: 'material-community',
              label: 'Pickup',
            },
            {
              id: 'dest',
              x: 75,
              y: 62,
              color: Colors.error,
              icon: 'location',
              label: 'Dropoff',
            },
          ]}
        />
        <View style={styles.mapOverlayTop}>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>
        <View style={[styles.etaCard, Shadow.md]}>
          <View style={styles.etaRow}>
            <Icon name="time" size={18} color={Colors.primary} />
            <View style={{ marginLeft: Spacing.s, flex: 1 }}>
              <Text style={styles.etaLabel}>Estimated arrival</Text>
              <Text style={styles.etaValue}>{Math.ceil(courier.etaKm * 3)} min</Text>
            </View>
            <Text style={styles.distance}>{courier.etaKm.toFixed(1)} km away</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.statusCard, Shadow.sm]}>
          <View style={styles.statusIconWrap}>
            <Icon name="motorbike" size={22} color="#FFFFFF" family="material-community" />
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>Courier is on the move</Text>
            <Text style={styles.statusSubtitle}>
              {courier.name} has picked up your package and is heading to the dropoff.
            </Text>
          </View>
        </View>

        <View style={[styles.courierCard, Shadow.sm]}>
          <View style={styles.courierAvatar}>
            <Text style={styles.courierInitial}>{courier.name.charAt(0)}</Text>
          </View>
          <View style={styles.courierInfo}>
            <Text style={styles.courierName}>{courier.name}</Text>
            <View style={styles.courierMeta}>
              <Icon name="star" size={12} color="#F59E0B" />
              <Text style={styles.courierRating}>{courier.rating}</Text>
              <View style={styles.dot} />
              <Text style={styles.courierMetaText}>{courier.rides} rides</Text>
            </View>
          </View>
          <View style={styles.contactBtns}>
            <TouchableOpacity style={styles.contactBtn}>
              <Icon name="call" size={18} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.contactBtn, styles.contactBtnSolid]}
              onPress={() => router.push('/ride/parcel-chat')}
            >
              <Icon name="chatbubbles" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.helpBtn}>
          <Icon name="shield-checkmark" size={18} color={Colors.primary} />
          <Text style={styles.helpText}>Get Help</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: '#FFFFFF',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  mapContainer: { position: 'relative', paddingHorizontal: Spacing.m },
  mapOverlayTop: { position: 'absolute', top: Spacing.m, left: Spacing.m + Spacing.m },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    ...Shadow.xs,
  },
  liveDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.error },
  liveText: { ...Typography.caption2, color: Colors.textPrimary, fontWeight: '800' },
  etaCard: {
    position: 'absolute',
    left: Spacing.m + Spacing.m,
    right: Spacing.m + Spacing.m,
    bottom: Spacing.m,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
  },
  etaRow: { flexDirection: 'row', alignItems: 'center' },
  etaLabel: { ...Typography.caption2, color: Colors.textTertiary },
  etaValue: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  distance: { ...Typography.caption1, color: Colors.primary, fontWeight: '700' },
  content: { padding: Spacing.m, paddingBottom: Spacing.xxxl },
  statusCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  statusIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusInfo: { flex: 1, marginLeft: Spacing.m },
  statusTitle: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
  statusSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: 2,
    lineHeight: 17,
  },
  courierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  courierAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  courierInitial: { ...Typography.title3, color: '#B45309', fontWeight: '800' },
  courierInfo: { flex: 1, marginLeft: Spacing.m },
  courierName: { ...Typography.headline, color: Colors.textPrimary },
  courierMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  courierRating: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '700' },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textTertiary,
    marginHorizontal: 4,
  },
  courierMetaText: { ...Typography.caption1, color: Colors.textTertiary },
  contactBtns: { flexDirection: 'row', gap: Spacing.s },
  contactBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
  },
  contactBtnSolid: { backgroundColor: Colors.primary },
  helpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    marginTop: Spacing.l,
    paddingVertical: Spacing.s,
  },
  helpText: { ...Typography.subheadline, color: Colors.primary, fontWeight: '600' },
});

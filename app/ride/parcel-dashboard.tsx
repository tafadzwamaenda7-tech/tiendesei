import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Image,
  ImageBackground,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import {
  PARCEL_SERVICES,
  MOCK_COURIER,
  STATUS_META,
  QUICK_ACTIONS,
  type ShipmentStatus,
  type Shipment,
} from '../../src/data/parcelMock';

type Tab = 'all' | ShipmentStatus;

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'booking', label: 'Booking' },
  { key: 'transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
];

const LIVE_STEPS = ['Ordered', 'Picked up', 'In transit', 'Delivering'];

export default function ParcelDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { parcelShipments } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('all');

  const liveShipment = parcelShipments.find((s) => s.status === 'transit') ?? parcelShipments[0];

  const shipments = parcelShipments.filter((s) => activeTab === 'all' || s.status === activeTab);

  const openDetail = (shipment: Shipment) =>
    router.push({ pathname: '/ride/parcel-track', params: { id: shipment.id } });

  const handleQuickAction = (action: (typeof QUICK_ACTIONS)[number]) => {
    if (action.route) {
      router.push(action.route as never);
      return;
    }
    openDetail(liveShipment);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.iconBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Parcel</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn} onPress={() => openDetail(liveShipment)}>
          <Icon name="notifications" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.heroCard, Shadow.md]}
          onPress={() => router.push('/ride/parcel')}
          activeOpacity={0.92}
        >
          <ImageBackground
            source={require('../../assets/images/hero_shop.jpg')}
            style={styles.heroImage}
            imageStyle={styles.heroImageStyle}
          >
            <View style={styles.heroOverlay} />
            <View style={styles.heroContent}>
              <View style={styles.heroPill}>
                <Icon name="flash" size={12} color="#FFFFFF" />
                <Text style={styles.heroPillText}>Same-hour delivery</Text>
              </View>
              <Text style={styles.heroTitle}>Ship anything, anywhere</Text>
              <Text style={styles.heroSubtitle}>
                Moto bikes to 30-tonne trucks. Door-to-door with live tracking.
              </Text>
              <View style={styles.heroCta}>
                <Text style={styles.heroCtaText}>Get a Quote</Text>
                <Icon name="arrow-forward" size={16} color="#212121" />
              </View>
            </View>
          </ImageBackground>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Delivery options</Text>
          <TouchableOpacity onPress={() => router.push('/ride/parcel')}>
            <Text style={styles.seeAll}>Get quote</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.servicesRow}
        >
          {PARCEL_SERVICES.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={[styles.serviceCard, Shadow.xs]}
              onPress={() => router.push('/ride/parcel')}
            >
              <View style={[styles.serviceIcon, { backgroundColor: service.bg }]}>
                <Icon
                  name={service.icon}
                  size={22}
                  color={service.color}
                  family="material-community"
                />
              </View>
              <Text style={styles.serviceName}>{service.label}</Text>
              <Text style={styles.serviceWeight}>{service.weight}</Text>
              <Text style={[styles.servicePrice, { color: service.color }]}>
                ${service.priceUsd.toFixed(2)}
              </Text>
              <Text style={styles.serviceEta}>in {service.eta}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.quickRow}>
          {QUICK_ACTIONS.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.quickItem}
              onPress={() => handleQuickAction(action)}
            >
              <IconCircle
                iconName={action.icon}
                size={46}
                backgroundColor={action.color}
                iconSize={20}
              />
              <Text style={styles.quickLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.liveCard, Shadow.sm]}>
          <View style={styles.liveTop}>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveBadgeText}>Live courier</Text>
            </View>
            <Text style={styles.liveId}>#{liveShipment.id}</Text>
          </View>
          <Text style={styles.liveItem}>{liveShipment.item}</Text>
          <View style={styles.liveRoute}>
            <View style={styles.routePoint}>
              <Icon name="ellipse" size={8} color={Colors.success} />
              <Text style={styles.routeText} numberOfLines={1}>
                {liveShipment.from}
              </Text>
            </View>
            <View style={styles.routeLine} />
            <View style={styles.routePoint}>
              <Icon name="location" size={14} color={Colors.primary} />
              <Text style={styles.routeText} numberOfLines={1}>
                {liveShipment.to}
              </Text>
            </View>
          </View>

          <View style={styles.progressRow}>
            {LIVE_STEPS.map((label, i) => (
              <React.Fragment key={label}>
                <View style={styles.progressItem}>
                  <View style={[styles.progressDot, i <= 2 && styles.progressDotActive]}>
                    {i < 2 && <Icon name="checkmark" size={10} color="#FFFFFF" />}
                  </View>
                  <Text style={[styles.progressLabel, i <= 2 && styles.progressLabelActive]}>
                    {label}
                  </Text>
                </View>
                {i < LIVE_STEPS.length - 1 && (
                  <View style={[styles.progressLine, i < 2 && styles.progressLineActive]} />
                )}
              </React.Fragment>
            ))}
          </View>

          <View style={styles.courierRow}>
            <Image
              source={require('../../assets/images/driver_avatar.jpg')}
              style={styles.courierPhoto}
            />
            <View style={styles.courierInfo}>
              <Text style={styles.courierName}>{MOCK_COURIER.name}</Text>
              <Text style={styles.courierMeta}>
                {MOCK_COURIER.route} · {MOCK_COURIER.etaKm} km away
              </Text>
            </View>
            <View style={styles.courierRating}>
              <Icon name="star" size={12} color={Colors.star} />
              <Text style={styles.courierRatingText}>{MOCK_COURIER.rating}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.trackBtn} onPress={() => openDetail(liveShipment)}>
            <Icon name="navigate" size={16} color="#FFFFFF" />
            <Text style={styles.trackBtnText}>Track in real time</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Shipments</Text>
          <TouchableOpacity>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabs}>
          {TABS.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, active && styles.tabActive]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {shipments.length === 0 ? (
          <View style={styles.empty}>
            <Icon name="cube-outline" size={40} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>No shipments in this tab yet</Text>
          </View>
        ) : (
          shipments.map((shipment) => {
            const meta = STATUS_META[shipment.status];
            return (
              <TouchableOpacity
                key={shipment.id}
                style={[styles.shipmentCard, Shadow.sm]}
                onPress={() => openDetail(shipment)}
              >
                <View style={styles.shipmentTop}>
                  <View style={styles.shipmentIdRow}>
                    <Text style={styles.shipmentId}>#{shipment.id}</Text>
                    <View style={[styles.statusPill, { backgroundColor: meta.bg }]}>
                      <Text style={[styles.statusText, { color: meta.color }]}>{meta.label}</Text>
                    </View>
                  </View>
                  <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
                </View>
                <Text style={styles.shipmentItem}>{shipment.item}</Text>
                <View style={styles.routeRow}>
                  <View style={styles.routePoint}>
                    <Icon name="ellipse" size={8} color={Colors.success} />
                    <Text style={styles.routeText} numberOfLines={1}>
                      {shipment.from}
                    </Text>
                  </View>
                  <View style={styles.routeLine} />
                  <View style={styles.routePoint}>
                    <Icon name="location" size={14} color={Colors.primary} />
                    <Text style={styles.routeText} numberOfLines={1}>
                      {shipment.to}
                    </Text>
                  </View>
                </View>
                <View style={styles.shipmentMeta}>
                  <View style={styles.metaItem}>
                    <Icon name="cube-outline" size={14} color={Colors.textTertiary} />
                    <Text style={styles.metaText}>{shipment.weightKg} kg</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Icon name="time" size={14} color={Colors.textTertiary} />
                    <Text style={styles.metaText}>By {shipment.estimatedDate}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Icon name="cash" size={14} color={Colors.textTertiary} />
                    <Text style={styles.metaText}>${shipment.orderCostUsd.toFixed(2)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        <TouchableOpacity
          style={[styles.newDelivery, Shadow.md]}
          onPress={() => router.push('/ride/parcel')}
        >
          <IconCircle iconName="add" size={26} iconSize={18} backgroundColor={Colors.primary} />
          <Text style={styles.newDeliveryText}>Book a Parcel</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>Door-to-door delivery with live tracking</Text>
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
  content: { paddingHorizontal: Spacing.m, paddingBottom: Spacing.xxxl },
  heroCard: {
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    marginTop: Spacing.xs,
  },
  heroImage: { height: 190, justifyContent: 'flex-end' },
  heroImageStyle: { resizeMode: 'cover' },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15,23,42,0.55)',
  },
  heroContent: { padding: Spacing.ml },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: 'rgba(234,88,12,0.9)',
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  heroPillText: { ...Typography.caption2, color: '#FFFFFF', fontWeight: '700' },
  heroTitle: {
    ...Typography.title1,
    color: '#FFFFFF',
    fontWeight: '800',
    marginTop: Spacing.s,
  },
  heroSubtitle: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 4,
    lineHeight: 17,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.xs,
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    marginTop: Spacing.m,
  },
  heroCtaText: { ...Typography.subheadline, color: '#212121', fontWeight: '700' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  sectionTitle: { ...Typography.title3, color: Colors.textPrimary },
  seeAll: { ...Typography.subheadline, color: Colors.primary },
  servicesRow: { gap: Spacing.s, marginTop: Spacing.m },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    width: 132,
  },
  serviceIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: {
    ...Typography.subheadline,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginTop: Spacing.s,
  },
  serviceWeight: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  servicePrice: { ...Typography.headline, fontWeight: '800', marginTop: Spacing.s },
  serviceEta: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.xl },
  quickItem: { alignItems: 'center', gap: Spacing.xs },
  quickLabel: { ...Typography.caption1, color: Colors.textSecondary, marginTop: Spacing.xxs },
  liveCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  liveTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.success,
  },
  liveBadgeText: { ...Typography.subheadline, color: Colors.success, fontWeight: '700' },
  liveId: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '600' },
  liveItem: { ...Typography.headline, color: Colors.textPrimary, marginTop: Spacing.xs },
  liveRoute: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.s },
  routePoint: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
  routeLine: { flex: 1, height: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.xxs },
  routeText: { ...Typography.caption1, color: Colors.textSecondary, flexShrink: 1 },
  progressRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: Spacing.l },
  progressItem: { alignItems: 'center', width: 60 },
  progressDot: {
    width: 18,
    height: 18,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressDotActive: { backgroundColor: Colors.success },
  progressLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 4,
  },
  progressLabelActive: { color: Colors.textSecondary, fontWeight: '600' },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.border,
    marginTop: 8,
    marginHorizontal: 4,
  },
  progressLineActive: { backgroundColor: Colors.success },
  courierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  courierPhoto: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  courierInfo: { flex: 1, marginLeft: Spacing.s },
  courierName: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
  courierMeta: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  courierRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  courierRatingText: { ...Typography.caption2, color: Colors.textPrimary, fontWeight: '700' },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    marginTop: Spacing.m,
  },
  trackBtnText: { ...Typography.subheadline, color: '#FFFFFF', fontWeight: '700' },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
    marginTop: Spacing.m,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.s,
  },
  tabActive: { backgroundColor: '#FFFFFF', ...Shadow.xs },
  tabText: { ...Typography.subheadline, color: Colors.textTertiary },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyText: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.s },
  shipmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  shipmentTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shipmentIdRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  shipmentId: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '600' },
  statusPill: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusText: { ...Typography.caption2, fontWeight: '700' },
  shipmentItem: { ...Typography.headline, color: Colors.textPrimary, marginTop: Spacing.s },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: Spacing.s },
  shipmentMeta: {
    flexDirection: 'row',
    gap: Spacing.m,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { ...Typography.caption2, color: Colors.textTertiary },
  newDelivery: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.m,
    marginTop: Spacing.xl,
  },
  newDeliveryText: { ...Typography.headline, color: '#FFFFFF', fontWeight: '700' },
  footer: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.m,
  },
});

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { InteractiveMap } from '../../src/components/InteractiveMap';
import { haptics } from '../../src/utils/haptics';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;
const PIN_SIZE = 36;

interface ProviderPin {
  id: string;
  name: string;
  mode: 'ride' | 'shop' | 'eat' | 'errands' | 'business';
  rating: number;
  distance: string;
  action: string;
  top: number;
  left: number;
}

interface ActiveSession {
  active: boolean;
  mode: string;
  description: string;
  provider: string;
  eta: string;
}

const SAVED_PLACES = [
  {
    id: '1',
    label: 'Home',
    address: '7 Samora Machel Ave, Harare',
    icon: 'home',
    color: Colors.primary,
    bg: Colors.primarySurface,
  },
  {
    id: '2',
    label: 'Work',
    address: 'Eastgate Centre, Harare',
    icon: 'briefcase',
    color: Colors.info,
    bg: Colors.infoLight,
  },
];

const NEARBY_PINS: ProviderPin[] = [
  {
    id: 'shop_123',
    name: 'OK Zimbabwe',
    mode: 'shop',
    rating: 4.7,
    distance: '1.2 km',
    action: 'View Store',
    top: 30,
    left: 55,
  },
  {
    id: 'rest_123',
    name: 'Chicken Inn',
    mode: 'eat',
    rating: 4.6,
    distance: '0.8 km',
    action: 'Order',
    top: 60,
    left: 25,
  },
  {
    id: 'drv_001',
    name: 'Tinashe M.',
    mode: 'ride',
    rating: 4.8,
    distance: '0.4 km',
    action: 'Book Ride',
    top: 45,
    left: 70,
  },
  {
    id: 'tsk_001',
    name: 'Sarah T.',
    mode: 'errands',
    rating: 4.9,
    distance: '1.5 km',
    action: 'Hire',
    top: 75,
    left: 40,
  },
];

const PIN_COLORS: Record<string, string> = {
  ride: SemanticColors.ride,
  shop: SemanticColors.shop,
  eat: SemanticColors.eat,
  errands: SemanticColors.errands,
  business: '#2E7D32',
};

const ACTIVE_SESSION: ActiveSession = {
  active: true,
  mode: 'ride',
  description: 'Home → CBD',
  provider: 'Tinashe M.',
  eta: '5 mins',
};

function MapPin({
  pin,
  isSelected,
  onPress,
}: {
  pin: ProviderPin;
  isSelected: boolean;
  onPress: () => void;
}) {
  const color = PIN_COLORS[pin.mode] || Colors.textSecondary;
  return (
    <TouchableOpacity
      style={[s.pinWrap, { top: `${pin.top}%`, left: `${pin.left}%` }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[s.pin, { backgroundColor: color }, isSelected && s.pinSelected]}>
        <Icon
          name={
            pin.mode === 'ride'
              ? 'car'
              : pin.mode === 'shop'
                ? 'bag-handle'
                : pin.mode === 'eat'
                  ? 'restaurant'
                  : pin.mode === 'errands'
                    ? 'clipboard-list'
                    : 'briefcase'
          }
          size={16}
          color={Colors.white}
        />
      </View>
      <Text style={s.pinLabel}>{pin.name}</Text>
      {isSelected && (
        <View style={[s.pinTooltip, { borderColor: color }]}>
          <View style={s.pinTooltipRow}>
            <Icon name="star" size={10} color="#F59E0B" />
            <Text style={s.pinTooltipRating}>{pin.rating}</Text>
            <Text style={s.pinTooltipDist}>{pin.distance}</Text>
          </View>
          <Text style={s.pinTooltipAction}>{pin.action}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function MapScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPin, setSelectedPin] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safeArea}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={60} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <SkeletonLoader style={{ flex: 1 }} borderRadius={0} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safeArea}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.push('/')} style={s.circleBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Map</Text>
        <TouchableOpacity
          style={s.circleBtn}
          activeOpacity={0.7}
          onPress={() => router.push('/notifications')}
        >
          <Icon name="notifications" size={20} color={Colors.textPrimary} />
          <View style={s.notifDot} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Search overlay */}
        <View style={s.searchRow}>
          <TouchableOpacity
            style={s.searchBar}
            activeOpacity={0.8}
            onPress={() => router.push('/search')}
          >
            <Icon name="search" size={18} color={Colors.textTertiary} />
            <Text style={s.searchPlaceholder}>Search for places, shops, restaurants...</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.micBtn}
            activeOpacity={0.7}
            onPress={() => router.push('/search')}
          >
            <Icon name="mic" size={18} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Map area */}
        <View style={s.mapCard}>
          <InteractiveMap
            height={300}
            title="Harare, Zimbabwe"
            subtitle="Real-time tracking available"
          />
          {/* Pin overlays */}
          {NEARBY_PINS.map((pin) => (
            <MapPin
              key={pin.id}
              pin={pin}
              isSelected={selectedPin === pin.id}
              onPress={() => setSelectedPin(selectedPin === pin.id ? null : pin.id)}
            />
          ))}
          {/* Center dot */}
          <View style={s.centerDot}>
            <View style={s.centerDotInner} />
          </View>
        </View>

        {/* Quick mode actions */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.quickRow}
        >
          {[
            { icon: 'car', label: 'Ride', color: SemanticColors.ride },
            { icon: 'restaurant', label: 'Food', color: SemanticColors.eat },
            { icon: 'bag-handle', label: 'Shop', color: SemanticColors.shop },
            { icon: 'clipboard-list', label: 'Tasks', color: SemanticColors.errands },
          ].map((q, i) => (
            <TouchableOpacity key={i} style={s.quickChip} activeOpacity={0.75}>
              <Icon name={q.icon} size={16} color={q.color} />
              <Text style={[s.quickLabel, { color: q.color }]}>{q.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Active session bottom sheet */}
        {ACTIVE_SESSION.active && (
          <View style={s.activeSheet}>
            <View style={s.activeSheetTop}>
              <View style={s.activeIconWrap}>
                <Icon name="car" size={20} color={SemanticColors.ride} />
              </View>
              <View style={s.activeInfo}>
                <Text style={s.activeTitle}>{ACTIVE_SESSION.description}</Text>
                <Text style={s.activeProvider}>
                  {ACTIVE_SESSION.provider} • ETA: {ACTIVE_SESSION.eta}
                </Text>
              </View>
            </View>
            <View style={s.activeActions}>
              <TouchableOpacity style={s.activeActionBtn} activeOpacity={0.8}>
                <Icon name="navigate" size={16} color={Colors.white} />
                <Text style={s.activeActionText}>Track</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.activeActionBtn, s.activeActionBtnSecondary]}
                activeOpacity={0.8}
              >
                <Icon name="chatbubble" size={16} color={SemanticColors.ride} />
                <Text style={[s.activeActionText, { color: SemanticColors.ride }]}>Chat</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Saved places */}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Saved Places</Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={s.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {SAVED_PLACES.map((place) => (
          <TouchableOpacity key={place.id} style={s.placeRow} activeOpacity={0.75}>
            <View style={[s.placeIconWrap, { backgroundColor: place.bg }]}>
              <Icon name={place.icon} size={18} color={place.color} />
            </View>
            <View style={s.placeInfo}>
              <Text style={s.placeLabel}>{place.label}</Text>
              <Text style={s.placeAddr} numberOfLines={1}>
                {place.address}
              </Text>
            </View>
            <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
          </TouchableOpacity>
        ))}

        <View style={{ height: insets.bottom + 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: PAD, paddingTop: Spacing.s },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.m },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.m,
    height: 46,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...Shadow.sm,
  },
  searchPlaceholder: { flex: 1, fontSize: 14, fontWeight: '500', color: Colors.textTertiary },
  micBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  mapCard: {
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.sm,
    position: 'relative',
    height: 300,
    marginBottom: Spacing.m,
  },
  centerDot: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -14,
    marginTop: -14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(37,99,235,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerDotInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00695C',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  pinWrap: { position: 'absolute', alignItems: 'center', zIndex: 10 },
  pin: {
    width: PIN_SIZE,
    height: PIN_SIZE,
    borderRadius: PIN_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  pinSelected: { width: 42, height: 42, borderRadius: 21 },
  pinLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: 2,
    maxWidth: 60,
    textAlign: 'center',
  },
  pinTooltip: {
    position: 'absolute',
    top: -60,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: 8,
    borderWidth: 1,
    minWidth: 120,
    ...Shadow.md,
  },
  pinTooltipRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pinTooltipRating: { fontSize: 11, fontWeight: '700', color: Colors.textPrimary },
  pinTooltipDist: { fontSize: 10, color: Colors.textTertiary },
  pinTooltipAction: { fontSize: 11, fontWeight: '600', color: Colors.primary, marginTop: 2 },
  quickRow: { flexDirection: 'row', gap: 6, paddingBottom: Spacing.s },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  quickLabel: { fontSize: 12, fontWeight: '600' },
  activeSheet: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.md,
    marginBottom: Spacing.m,
  },
  activeSheetTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  activeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SemanticColors.rideLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeInfo: { flex: 1 },
  activeTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  activeProvider: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  activeActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  activeActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.ride,
  },
  activeActionBtnSecondary: { backgroundColor: SemanticColors.rideLight },
  activeActionText: { fontSize: 13, fontWeight: '700', color: Colors.white },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  seeAll: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 6,
  },
  placeIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeInfo: { flex: 1 },
  placeLabel: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  placeAddr: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
});

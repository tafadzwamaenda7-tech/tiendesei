import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  ImageSourcePropType,
  ScrollView,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../theme/spacing';
import { Icon } from '../Icon';

export interface RideVehicle {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  iconFamily?: 'ionicons' | 'material' | 'material-community';
  fare: string;
  eta: string;
  capacity: string;
  color: string;
  badge?: string;
}
export function VehicleSelector({
  vehicles,
  selected,
  onSelect,
  style,
}: {
  vehicles: RideVehicle[];
  selected: string;
  onSelect: (id: string) => void;
  style?: ViewStyle;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.vehicleRow, style]}
    >
      {vehicles.map((v) => {
        const active = selected === v.id;
        return (
          <TouchableOpacity
            key={v.id}
            style={[styles.vehicleCard, active && { backgroundColor: v.color }]}
            activeOpacity={0.85}
            onPress={() => onSelect(v.id)}
            accessibilityRole="button"
            accessibilityLabel={v.name}
            accessibilityState={{ selected: active }}
          >
            {v.badge && (
              <View
                style={[
                  styles.vehicleBadge,
                  { backgroundColor: active ? 'rgba(255,255,255,0.25)' : v.color },
                ]}
              >
                <Text
                  style={[styles.vehicleBadgeText, { color: active ? Colors.white : Colors.white }]}
                >
                  {v.badge}
                </Text>
              </View>
            )}
            <View style={[styles.vehicleIconWrap, active && styles.vehicleIconWrapActive]}>
              <Icon
                name={v.icon}
                size={22}
                color={active ? v.color : v.color}
                family={v.iconFamily}
              />
            </View>
            <Text style={[styles.vehicleName, active && { color: Colors.white }]}>{v.name}</Text>
            <Text style={[styles.vehicleMeta, active && { color: 'rgba(255,255,255,0.85)' }]}>
              {v.capacity}
            </Text>
            <Text style={[styles.vehiclePrice, active && { color: Colors.white }]}>{v.fare}</Text>
            <Text style={[styles.vehicleEta, active && { color: 'rgba(255,255,255,0.75)' }]}>
              {v.eta}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

export function BottomSheet({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.sheet, style]}>
      <View style={styles.sheetHandle} />
      {children}
    </View>
  );
}

export function StickyBottomBar({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return <View style={[styles.stickyBar, style]}>{children}</View>;
}

export function SectionTitle({
  title,
  subtitle,
  right,
  style,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={styles.sectionHeaderLeft}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function RoutePoints({
  pickup,
  dropoff,
  pickupLabel = 'Pickup',
  dropoffLabel = 'Drop-off',
  style,
}: {
  pickup: string;
  dropoff: string;
  pickupLabel?: string;
  dropoffLabel?: string;
  style?: ViewStyle;
}) {
  return (
    <View style={[styles.routeCard, style]}>
      <View style={styles.routeTimeline}>
        <View style={[styles.routeDot, { backgroundColor: Colors.success }]} />
        <View style={styles.routeLine} />
        <View style={[styles.routeDot, { backgroundColor: Colors.error }]} />
      </View>
      <View style={styles.routeTextCol}>
        <Text style={styles.routeLabel}>{pickupLabel}</Text>
        <Text style={styles.routePoint} numberOfLines={1}>
          {pickup}
        </Text>
        <View style={{ height: Spacing.ms }} />
        <Text style={styles.routeLabel}>{dropoffLabel}</Text>
        <Text style={styles.routePoint} numberOfLines={1}>
          {dropoff}
        </Text>
      </View>
    </View>
  );
}

export function DriverCard({
  name,
  rating,
  vehicle,
  plate,
  rides,
  photo,
  meta,
  onPress,
  verified = true,
  style,
}: {
  name: string;
  rating: number;
  vehicle: string;
  plate: string;
  rides?: number;
  photo?: ImageSourcePropType;
  meta?: React.ReactNode;
  onPress?: () => void;
  verified?: boolean;
  style?: ViewStyle;
}) {
  const content = (
    <>
      <View style={styles.driverAvatarWrap}>
        {photo ? (
          <View style={styles.driverAvatarImageWrap}>
            <Text style={styles.driverAvatarImageFallback}>{name.charAt(0)}</Text>
          </View>
        ) : (
          <View style={styles.driverAvatar}>
            <Text style={styles.driverInitials}>{name.charAt(0)}</Text>
          </View>
        )}
        {verified && (
          <View style={styles.verifiedBadge}>
            <Icon name="shield-checkmark" size={10} color={Colors.white} />
          </View>
        )}
      </View>
      <View style={styles.driverInfo}>
        <View style={styles.driverNameRow}>
          <Text style={styles.driverName}>{name}</Text>
          <View style={styles.ratingRow}>
            <Icon name="star" size={12} color={Colors.star} />
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
          </View>
        </View>
        <Text style={styles.driverVehicle} numberOfLines={1}>
          {vehicle}
        </Text>
        <View style={styles.plateRow}>
          <View style={styles.plateBadge}>
            <Text style={styles.plateText}>{plate}</Text>
          </View>
          {typeof rides === 'number' && <Text style={styles.ridesText}>{rides} rides</Text>}
        </View>
        {meta}
      </View>
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity style={[styles.driverCard, style]} activeOpacity={0.8} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.driverCard, style]}>{content}</View>;
}

const styles = StyleSheet.create({
  vehicleRow: { flexDirection: 'row', gap: Spacing.s, paddingHorizontal: Spacing.l },
  vehicleCard: {
    width: 112,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    alignItems: 'center',
    gap: 3,
    ...Shadow.xs,
  },
  vehicleBadge: {
    position: 'absolute',
    top: Spacing.s,
    right: Spacing.s,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  vehicleBadgeText: { fontSize: 9, fontWeight: '800' },
  vehicleIconWrap: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
    marginBottom: Spacing.xs,
  },
  vehicleIconWrapActive: { backgroundColor: 'rgba(255,255,255,0.2)' },
  vehicleName: { ...Typography.footnote, color: Colors.textPrimary, fontWeight: '700' },
  vehicleMeta: { ...Typography.caption2, color: Colors.textTertiary },
  vehiclePrice: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '800',
    marginTop: 2,
  },
  vehicleEta: { ...Typography.caption2, color: Colors.textTertiary },

  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingTop: Spacing.s,
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.l,
    ...Shadow.xl,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.m,
  },

  stickyBar: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.m,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    ...Shadow.xl,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    marginBottom: Spacing.m,
  },
  sectionHeaderLeft: { flex: 1 },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary },
  sectionSubtitle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },

  routeCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  routeTimeline: { alignItems: 'center', paddingVertical: Spacing.xs, marginRight: Spacing.m },
  routeDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2.5, borderColor: Colors.white },
  routeLine: { width: 2, flex: 1, backgroundColor: Colors.border, marginVertical: 4 },
  routeTextCol: { flex: 1 },
  routeLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  routePoint: { ...Typography.subhead, color: Colors.textPrimary, marginTop: 2 },

  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  driverAvatarWrap: { position: 'relative' },
  driverAvatar: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarImageWrap: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  driverAvatarImageFallback: {
    ...Typography.title3,
    color: Colors.textSecondary,
    fontWeight: '700',
  },
  driverInitials: { ...Typography.title3, color: Colors.primary, fontWeight: '700' },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  driverInfo: { flex: 1 },
  driverNameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  driverName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  driverVehicle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  plateRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginTop: Spacing.xs },
  plateBadge: {
    backgroundColor: Colors.textPrimary,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  plateText: { ...Typography.caption2, color: Colors.white, fontWeight: '700', letterSpacing: 0.5 },
  ridesText: { ...Typography.caption2, color: Colors.textTertiary },
});

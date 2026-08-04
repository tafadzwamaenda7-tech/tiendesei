import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Colors, SemanticColors } from '../theme/colors';
import { Typography } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { Icon } from './Icon';

interface MapPin {
  id: string;
  x: number;
  y: number;
  color: string;
  icon: string;
  iconFamily?: 'ionicons' | 'material' | 'material-community';
  label?: string;
  pulsing?: boolean;
}

interface InteractiveMapProps {
  pins?: MapPin[];
  height?: number;
  showGrid?: boolean;
  showCenterPin?: boolean;
  title?: string;
  subtitle?: string;
}

const DEFAULT_PINS: MapPin[] = [
  { id: 'r1', x: 25, y: 30, color: Colors.success, icon: 'bicycle', label: 'Rider', pulsing: true },
  { id: 'r2', x: 65, y: 45, color: Colors.success, icon: 'bicycle', label: 'Rider', pulsing: true },
  { id: 'r3', x: 40, y: 70, color: Colors.warning, icon: 'storefront', label: 'Restaurant' },
  { id: 'r4', x: 80, y: 25, color: Colors.info, icon: 'location', label: 'Pickup' },
  { id: 'r5', x: 15, y: 60, color: SemanticColors.eat, icon: 'restaurant', label: 'Food' },
  { id: 'r6', x: 55, y: 15, color: SemanticColors.shop, icon: 'bag-handle', label: 'Shop' },
  {
    id: 'r7',
    x: 70,
    y: 75,
    color: Colors.error,
    icon: 'alert-circle',
    label: 'High Demand',
    pulsing: true,
  },
];

export function InteractiveMap({
  pins = DEFAULT_PINS,
  height = 280,
  showGrid = true,
  showCenterPin = true,
  title,
  subtitle,
}: InteractiveMapProps) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  return (
    <View style={[mapStyles.container, { height }]}>
      {showGrid && (
        <View style={mapStyles.gridOverlay}>
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={`h${i}`} style={[mapStyles.gridLineH, { top: `${15 + i * 14}%` }]} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={`v${i}`} style={[mapStyles.gridLineV, { left: `${12 + i * 16}%` }]} />
          ))}
        </View>
      )}

      <Animated.View
        style={[
          mapStyles.demandZone,
          { left: '60%', top: '65%', transform: [{ scale: pulseAnim }] },
        ]}
      />
      <Animated.View
        style={[
          mapStyles.demandZoneSmall,
          { left: '20%', top: '25%', transform: [{ scale: pulseAnim }] },
        ]}
      />

      {pins.map((pin) => (
        <View key={pin.id} style={[mapStyles.pin, { left: `${pin.x}%`, top: `${pin.y}%` }]}>
          {pin.pulsing && (
            <Animated.View
              style={[
                mapStyles.pulseRing,
                { backgroundColor: pin.color + '30', transform: [{ scale: pulseAnim }] },
              ]}
            />
          )}
          <View style={[mapStyles.pinDot, { backgroundColor: pin.color }]}>
            <Icon name={pin.icon as any} size={14} color="#FFFFFF" family={pin.iconFamily} />
          </View>
          {pin.label && <Text style={[mapStyles.pinLabel, { color: pin.color }]}>{pin.label}</Text>}
        </View>
      ))}

      {showCenterPin && (
        <View style={mapStyles.centerPin}>
          <View style={mapStyles.centerDot}>
            <View style={mapStyles.centerInner} />
          </View>
          <View style={mapStyles.centerShadow} />
        </View>
      )}

      {title && (
        <View style={mapStyles.titleOverlay}>
          <Icon name="location" size={14} color={Colors.textPrimary} />
          <Text style={mapStyles.title}>{title}</Text>
        </View>
      )}
      {subtitle && <Text style={mapStyles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

export function OrderMap({
  riderX = 30,
  riderY = 40,
  destinationX = 70,
  destinationY = 60,
}: {
  riderX?: number;
  riderY?: number;
  destinationX?: number;
  destinationY?: number;
}) {
  return (
    <InteractiveMap
      height={200}
      showGrid={false}
      showCenterPin={false}
      pins={[
        {
          id: 'rider',
          x: riderX,
          y: riderY,
          color: Colors.success,
          icon: 'bicycle',
          label: 'Rider',
          pulsing: true,
        },
        {
          id: 'dest',
          x: destinationX,
          y: destinationY,
          color: Colors.error,
          icon: 'location',
          label: 'You',
        },
      ]}
    />
  );
}

const mapStyles = StyleSheet.create({
  container: {
    backgroundColor: '#EEEEEE',
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    position: 'relative',
  },
  gridOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  gridLineH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
  demandZone: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.error + '15',
    borderWidth: 1,
    borderColor: Colors.error + '30',
  },
  demandZoneSmall: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.warning + '15',
    borderWidth: 1,
    borderColor: Colors.warning + '30',
  },
  pin: { position: 'absolute', alignItems: 'center', zIndex: 2 },
  pulseRing: { position: 'absolute', width: 40, height: 40, borderRadius: 20, top: -10, left: -10 },
  pinDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    ...Shadow.sm,
  },
  pinLabel: { ...Typography.caption1, fontWeight: '600', marginTop: 2 },
  centerPin: {
    position: 'absolute',
    alignSelf: 'center',
    top: '45%',
    zIndex: 10,
    alignItems: 'center',
  },
  centerDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Shadow.md,
  },
  centerInner: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  centerShadow: {
    position: 'absolute',
    bottom: -4,
    width: 12,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  titleOverlay: {
    position: 'absolute',
    bottom: Spacing.m,
    left: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.s,
  },
  title: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  subtitle: {
    position: 'absolute',
    bottom: Spacing.s,
    right: Spacing.m,
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
});

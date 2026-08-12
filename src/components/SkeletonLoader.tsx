import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { BorderRadius } from '../theme/spacing';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export function SkeletonLoader({
  width = '100%',
  height = 20,
  borderRadius = BorderRadius.s,
  style,
}: SkeletonProps) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.7,
          duration: 800,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width, height, borderRadius, backgroundColor: Colors.skeleton, opacity }, style]}
    />
  );
}

export function SkeletonCard() {
  return (
    <View style={skelStyles.card}>
      <SkeletonLoader height={160} borderRadius={12} />
      <View style={skelStyles.cardContent}>
        <SkeletonLoader width="70%" height={16} />
        <SkeletonLoader width="40%" height={12} style={{ marginTop: 8 }} />
        <View style={skelStyles.cardRow}>
          <SkeletonLoader width={60} height={12} />
          <SkeletonLoader width={40} height={12} />
        </View>
      </View>
    </View>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}

const skelStyles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 12, marginBottom: 12, overflow: 'hidden' },
  cardContent: { padding: 12 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});

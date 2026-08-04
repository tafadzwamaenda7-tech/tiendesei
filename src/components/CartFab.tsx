import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '../store/AppContext';
import { Icon } from './Icon';
import { Colors } from '../theme/colors';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';

interface CartFabProps {
  bottomOffset?: number;
}

export function CartFab({ bottomOffset = 24 }: CartFabProps) {
  const router = useRouter();
  const { cartCount } = useApp();

  if (cartCount <= 0) return null;

  return (
    <TouchableOpacity
      style={[s.fab, { bottom: bottomOffset }]}
      onPress={() => router.push('/cart')}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel="Open cart"
    >
      <Icon name="cart" size={24} color={Colors.white} />
      <View style={s.badge}>
        <Text style={s.badgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: Spacing.l,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});

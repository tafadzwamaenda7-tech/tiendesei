import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { BorderRadius } from '../theme/spacing';
import { Typography } from '../theme/typography';

interface BadgeProps {
  count: number;
  size?: 'small' | 'medium' | 'large';
  variant?: 'error' | 'primary' | 'success';
}

export function Badge({ count, size = 'small', variant = 'error' }: BadgeProps) {
  if (count <= 0) return null;

  const sizeStyles = {
    small: { minWidth: 18, height: 18, paddingHorizontal: 5, fontSize: 11 },
    medium: { minWidth: 22, height: 22, paddingHorizontal: 6, fontSize: 12 },
    large: { minWidth: 28, height: 28, paddingHorizontal: 8, fontSize: 14 },
  };

  const variantColors = {
    error: Colors.error,
    primary: Colors.primary,
    success: Colors.success,
  };

  const s = sizeStyles[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantColors[variant],
          minWidth: s.minWidth,
          height: s.height,
          paddingHorizontal: s.paddingHorizontal,
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: s.fontSize }]}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

interface StatusBadgeProps {
  status: string;
  size?: 'small' | 'medium';
}

export function StatusBadge({ status, size = 'small' }: StatusBadgeProps) {
  const getStatusStyle = (): { bg: string; text: string } => {
    const s = status.toLowerCase().replace(/_/g, ' ');
    if (['completed', 'delivered', 'paid', 'active', 'approved', 'success'].includes(s)) {
      return { bg: Colors.successLight, text: Colors.success };
    }
    if (
      [
        'pending',
        'processing',
        'in transit',
        'en route',
        'preparing',
        'posted',
        'out for delivery',
      ].includes(s)
    ) {
      return { bg: Colors.warningLight, text: Colors.warning };
    }
    if (['cancelled', 'canceled', 'overdue', 'failed', 'rejected', 'disputed'].includes(s)) {
      return { bg: Colors.errorLight, text: Colors.error };
    }
    if (['ready', 'confirmed', 'accepted'].includes(s)) {
      return { bg: Colors.infoLight, text: Colors.info };
    }
    return { bg: Colors.surfaceSecondary, text: Colors.textTertiary };
  };

  const colors = getStatusStyle();
  const sizeStyle =
    size === 'small'
      ? { paddingVertical: 3, paddingHorizontal: 8 }
      : { paddingVertical: 5, paddingHorizontal: 12 };
  const textStyle = size === 'small' ? Typography.caption1 : Typography.footnote;

  return (
    <View style={[styles.statusBadge, { backgroundColor: colors.bg }, sizeStyle]}>
      <Text style={[styles.statusText, { color: colors.text }, textStyle]}>
        {status.replace(/_/g, ' ')}
      </Text>
    </View>
  );
}

interface TagProps {
  label: string;
  color?: string;
  icon?: React.ReactNode;
}

export function Tag({ label, color = Colors.primary, icon }: TagProps) {
  return (
    <View style={[styles.tag, { backgroundColor: `${color}12` }]}>
      {icon}
      <Text style={[styles.tagText, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: Colors.white,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  statusBadge: {
    borderRadius: BorderRadius.xl,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.s,
    gap: 4,
  },
  tagText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
});

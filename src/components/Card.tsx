import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';
import { BorderRadius, Spacing, Shadow, Layout } from '../theme/spacing';
import { Typography } from '../theme/typography';
import { Icon } from './Icon';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  marginBottom?: number;
  variant?: 'default' | 'elevated' | 'outlined' | 'flat';
  onPress?: () => void;
  activeOpacity?: number;
}

export function Card({
  children,
  style,
  padding = Layout.cardPadding,
  marginBottom = 0,
  variant = 'default',
  onPress,
  activeOpacity = 0.7,
}: CardProps) {
  const getVariantStyles = (): ViewStyle => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: Colors.surface,
          ...Shadow.sm,
        };
      case 'outlined':
        return {
          backgroundColor: Colors.surface,
        };
      case 'flat':
        return {
          backgroundColor: Colors.surfaceSecondary,
        };
      default:
        return {
          backgroundColor: Colors.surface,
          ...Shadow.xs,
        };
    }
  };

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={activeOpacity}
        onPress={onPress}
        style={[styles.card, { padding, marginBottom }, getVariantStyles(), style]}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, { padding, marginBottom }, getVariantStyles(), style]}>
      {children}
    </View>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
  iconFamily?: 'ionicons' | 'material' | 'material-community';
  iconColor?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  subtitle?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

export function StatCard({
  label,
  value,
  icon,
  iconFamily = 'ionicons',
  iconColor = Colors.primary,
  trend,
  trendValue,
  subtitle,
  onPress,
  style,
}: StatCardProps) {
  const content = (
    <View style={styles.statInner}>
      <View style={styles.statHeaderRow}>
        <View style={[styles.statIconContainer, { backgroundColor: `${iconColor}15` }]}>
          {icon ? <Icon name={icon} size={20} color={iconColor} family={iconFamily} /> : null}
        </View>

        {trend && (
          <View
            style={[
              styles.trendBadge,
              {
                backgroundColor:
                  trend === 'up'
                    ? Colors.successLight
                    : trend === 'down'
                      ? Colors.errorLight
                      : Colors.surfaceSecondary,
              },
            ]}
          >
            <Icon
              name={
                trend === 'up' ? 'arrow-up-right' : trend === 'down' ? 'arrow-down-right' : 'minus'
              }
              size={12}
              color={
                trend === 'up'
                  ? Colors.success
                  : trend === 'down'
                    ? Colors.error
                    : Colors.textTertiary
              }
              family="material-community"
            />
            <Text
              style={[
                styles.trendText,
                {
                  color:
                    trend === 'up'
                      ? Colors.success
                      : trend === 'down'
                        ? Colors.error
                        : Colors.textTertiary,
                },
              ]}
            >
              {trendValue || (trend === 'up' ? '+12%' : trend === 'down' ? '-5%' : '0%')}
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {subtitle ? <Text style={styles.statSubtitle}>{subtitle}</Text> : null}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={[styles.statCardContainer, style]}
      >
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={[styles.statCardContainer, style]}>{content}</View>;
}

interface EmptyStateProps {
  icon?: string;
  iconFamily?: 'ionicons' | 'material' | 'material-community';
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  style?: ViewStyle;
}

export function EmptyState({
  icon = 'folder-open-outline',
  iconFamily = 'ionicons',
  title,
  subtitle,
  action,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.emptyContainer, style]}>
      <View style={styles.emptyIconCircle}>
        <Icon name={icon} size={32} color={Colors.textTertiary} family={iconFamily} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySubtitle}>{subtitle}</Text> : null}
      {action ? <View style={styles.emptyAction}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
  },
  statCardContainer: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    flex: 1,
    minWidth: '45%',
    ...Shadow.xs,
  },
  statInner: {
    flexDirection: 'column',
  },
  statHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.s,
  },
  statIconContainer: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    gap: 2,
  },
  trendText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  statSubtitle: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xxs,
  },
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.m,
  },
  emptyAction: {
    marginTop: Spacing.xs,
    width: '100%',
    maxWidth: 240,
  },
});

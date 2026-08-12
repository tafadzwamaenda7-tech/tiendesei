import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useApp } from '../../src/store/AppContext';
import { UserRole } from '../../src/types';

interface ApplyRoleCard {
  id: UserRole;
  label: string;
  icon: string;
  color: string;
  description: string;
  family?: 'ionicons' | 'material-community';
}

const APPLY_ROLES: ApplyRoleCard[] = [
  {
    id: 'shop',
    label: 'Shop',
    icon: 'store',
    color: SemanticColors.shop,
    description: 'Sell products & manage store',
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    icon: 'restaurant',
    color: SemanticColors.eat,
    description: 'Accept orders & manage menu',
  },
  {
    id: 'driver',
    label: 'Driver',
    icon: 'car',
    color: SemanticColors.ride,
    description: 'Deliver rides, food & parcels',
  },
  {
    id: 'vendor',
    label: 'Vendor',
    icon: 'truck-delivery',
    color: '#D97706',
    description: 'Supply goods to businesses',
    family: 'material-community',
  },
  {
    id: 'tasker',
    label: 'Tasker',
    icon: 'construct',
    color: SemanticColors.errands,
    description: 'Complete errands for customers',
  },
  {
    id: 'worker',
    label: 'Worker',
    icon: 'hardware-chip',
    color: '#2E7D32',
    description: 'Find local work & gigs',
    family: 'material-community',
  },
];

const RESTRICTED_ROLES: ApplyRoleCard[] = [
  {
    id: 'admin',
    label: 'Admin',
    icon: 'shield-checkmark',
    color: Colors.error,
    description: 'System administration',
  },
  {
    id: 'support',
    label: 'Support',
    icon: 'headset',
    color: Colors.info,
    description: 'Customer support',
  },
];

const ROLE_ROUTES: Record<UserRole, string> = {
  client: '/(tabs)',
  driver: '/provider/driver-dashboard',
  restaurant: '/provider/restaurant-dashboard',
  shop: '/provider/shop-dashboard',
  tasker: '/provider/tasker-dashboard',
  vendor: '/provider/vendor-dashboard',
  worker: '/provider/worker-dashboard',
  admin: '/admin',
  support: '/support',
};

export default function RoleApplyScreen() {
  const { user, switchRole } = useApp();
  const router = useRouter();

  const handleApply = (roleId: UserRole) => {
    if (roleId === user.role) return;
    switchRole(roleId);
    setTimeout(() => {
      router.replace(ROLE_ROUTES[roleId] as never);
    }, 100);
  };

  const renderRoleCard = (role: ApplyRoleCard, restricted = false) => {
    const isActive = role.id === user.role;
    return (
      <TouchableOpacity
        key={role.id}
        style={[
          styles.roleCard,
          isActive && { backgroundColor: role.color + '10', borderColor: role.color },
        ]}
        onPress={() => !restricted && handleApply(role.id)}
        activeOpacity={0.7}
        disabled={isActive || restricted}
      >
        <View style={styles.roleCardTop}>
          <View
            style={[
              styles.roleIcon,
              { backgroundColor: isActive ? role.color + '20' : Colors.surfaceSecondary },
            ]}
          >
            <Icon
              name={role.icon}
              size={22}
              color={
                isActive ? role.color : restricted ? Colors.textTertiary : Colors.textSecondary
              }
              family={role.family ?? 'ionicons'}
            />
          </View>
          {isActive ? (
            <View style={[styles.badge, { backgroundColor: role.color }]}>
              <Text style={styles.badgeText}>Active</Text>
            </View>
          ) : restricted ? (
            <Icon name="lock-closed" size={16} color={Colors.textTertiary} />
          ) : (
            <Icon name="add-circle" size={18} color={Colors.textTertiary} />
          )}
        </View>
        <Text style={[styles.roleLabel, isActive && { color: role.color }]}>{role.label}</Text>
        <Text style={styles.roleDesc} numberOfLines={2}>
          {role.description}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Role</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>
          Pick a role to start earning or selling on Tiendesei. Your current role is{' '}
          <Text style={{ fontWeight: '800' }}>{user.role}</Text>.
        </Text>

        <View style={styles.grid}>{APPLY_ROLES.map((role) => renderRoleCard(role))}</View>

        <Text style={styles.sectionTitle}>Restricted</Text>
        <View style={styles.grid}>
          {RESTRICTED_ROLES.map((role) => renderRoleCard(role, true))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.title3,
    fontWeight: '800',
  },
  headerSpacer: { width: 44 },
  container: {
    padding: Spacing.ml,
    paddingBottom: Spacing.xxl,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.l,
  },
  sectionTitle: {
    ...Typography.title3,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: Spacing.xl,
    marginBottom: Spacing.m,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.m,
  },
  roleCard: {
    width: '47.5%',
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 6,
    ...Shadow.xs,
  },
  roleCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  roleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.white,
  },
  roleLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  roleDesc: {
    fontSize: 11,
    color: Colors.textTertiary,
    lineHeight: 14,
  },
});

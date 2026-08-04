import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../theme/colors';
import { BorderRadius, Spacing, Shadow } from '../theme/spacing';
import { Typography } from '../theme/typography';
import { UserRole } from '../types';
import { Icon } from './Icon';
import { useApp } from '../store/AppContext';

interface RoleEntry {
  id: UserRole;
  label: string;
  description: string;
  icon: string;
  color: string;
  metricLabel: string;
  metricValue: string;
  badge?: number;
}

type RoleStatus = 'active' | 'available' | 'pending' | 'disabled';

const ALL_ROLES: RoleEntry[] = [
  {
    id: 'client',
    label: 'Customer',
    description: 'Order rides, food, shops, errands & more',
    icon: 'person',
    color: Colors.primary,
    metricLabel: 'Orders',
    metricValue: '12',
    badge: 3,
  },
  {
    id: 'shop',
    label: 'Shop',
    description: 'Sell products and manage your store',
    icon: 'store',
    color: SemanticColors.shop,
    metricLabel: 'Products',
    metricValue: '48',
    badge: 1,
  },
  {
    id: 'vendor',
    label: 'Vendor',
    description: 'Supply goods to shops & businesses',
    icon: 'truck-delivery',
    color: '#D97706',
    metricLabel: 'Supplies',
    metricValue: '156',
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    description: 'Accept orders & manage your menu',
    icon: 'restaurant',
    color: SemanticColors.eat,
    metricLabel: 'Orders',
    metricValue: '89',
    badge: 2,
  },
  {
    id: 'driver',
    label: 'Driver',
    description: 'Deliver rides, food & parcels',
    icon: 'car',
    color: SemanticColors.ride,
    metricLabel: 'Trips',
    metricValue: '234',
    badge: 1,
  },
  {
    id: 'tasker',
    label: 'Tasker',
    description: 'Complete errands for customers',
    icon: 'construct',
    color: SemanticColors.errands,
    metricLabel: 'Tasks',
    metricValue: '67',
  },
  {
    id: 'business_provider',
    label: 'Business Provider',
    description: 'List services for businesses',
    icon: 'briefcase',
    color: '#004D40',
    metricLabel: 'Clients',
    metricValue: '14',
    badge: 1,
  },
  {
    id: 'worker',
    label: 'Worker',
    description: 'Find local work & gigs',
    icon: 'hardware-chip',
    color: '#2E7D32',
    metricLabel: 'Jobs',
    metricValue: '23',
  },
  {
    id: 'admin',
    label: 'Admin',
    description: 'System administration',
    icon: 'shield-checkmark',
    color: Colors.error,
    metricLabel: 'Alerts',
    metricValue: '3',
  },
  {
    id: 'support',
    label: 'Support',
    description: 'Customer support',
    icon: 'headset',
    color: Colors.info,
    metricLabel: 'Tickets',
    metricValue: '7',
  },
];

const VISIBLE_ROLES = ALL_ROLES.filter((r) => r.id !== 'admin' && r.id !== 'support');

const ROLE_STATUS: Record<UserRole, RoleStatus> = {
  client: 'active',
  shop: 'active',
  vendor: 'available',
  restaurant: 'active',
  driver: 'active',
  tasker: 'available',
  business_provider: 'available',
  worker: 'available',
  admin: 'disabled',
  support: 'disabled',
};

const ROLE_ROUTES: Record<UserRole, string> = {
  client: '/(tabs)',
  driver: '/provider/driver-dashboard',
  restaurant: '/provider/restaurant-dashboard',
  shop: '/provider/shop-dashboard',
  tasker: '/provider/tasker-dashboard',
  vendor: '/provider/vendor-dashboard',
  business_provider: '/provider/business-provider-dashboard',
  worker: '/provider/worker-dashboard',
  admin: '/admin',
  support: '/support',
};

export function RoleSwitcher() {
  const { user, switchRole } = useApp();
  const router = useRouter();
  const [visible, setVisible] = useState(false);

  const currentRole = ALL_ROLES.find((r) => r.id === user.role) ?? ALL_ROLES[0];

  const handleSelect = (roleId: UserRole) => {
    const status = statusForRole(roleId);
    if (status === 'disabled' || status === 'pending') return;

    setVisible(false);
    switchRole(roleId);
    setTimeout(() => {
      router.replace(ROLE_ROUTES[roleId] as any);
    }, 100);
  };

  const handleAddRole = () => {
    setVisible(false);
    setTimeout(() => {
      router.push('/role-apply' as any);
    }, 100);
  };

  const statusForRole = (roleId: UserRole): RoleStatus => {
    if (roleId === user.role) return 'active';
    const status = ROLE_STATUS[roleId];
    return status === 'active' ? 'available' : status;
  };

  const getUserRoles: UserRole[] = ['client', 'shop', 'restaurant', 'driver'];

  return (
    <>
      <TouchableOpacity
        style={[styles.trigger, { borderColor: currentRole.color }]}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
        accessibilityLabel={`Current role: ${currentRole.label}. Tap to switch.`}
      >
        <Icon
          name={currentRole.icon}
          size={16}
          color={currentRole.color}
          family={
            currentRole.id === 'vendor' ||
            currentRole.id === 'business_provider' ||
            currentRole.id === 'worker'
              ? 'material-community'
              : 'ionicons'
          }
        />
        <Text style={[styles.triggerText, { color: currentRole.color }]}>{currentRole.label}</Text>
        <Icon name="chevron-down" size={14} color={currentRole.color} />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setVisible(false)} />
          <View style={styles.sheet}>
            <View style={styles.handle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Switch Role</Text>
              <Text style={styles.sheetSubtitle}>Tap a role to switch your view</Text>
            </View>

            <ScrollView
              style={styles.roleScroll}
              contentContainerStyle={styles.roleGrid}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              {VISIBLE_ROLES.map((role) => {
                const status = statusForRole(role.id);
                const isActive = status === 'active';
                const isDisabled = status === 'disabled';
                const isPending = status === 'pending';

                return (
                  <TouchableOpacity
                    key={role.id}
                    style={[
                      styles.roleCard,
                      isActive && { backgroundColor: role.color + '10', borderColor: role.color },
                      isDisabled && styles.roleCardInactive,
                    ]}
                    onPress={() => handleSelect(role.id)}
                    activeOpacity={0.7}
                    disabled={isActive}
                  >
                    <View style={styles.roleCardTop}>
                      <View
                        style={[
                          styles.roleIcon,
                          {
                            backgroundColor: isActive ? role.color + '20' : Colors.surfaceSecondary,
                          },
                        ]}
                      >
                        <Icon
                          name={role.icon}
                          size={22}
                          color={isActive ? role.color : Colors.textSecondary}
                          family={
                            role.id === 'vendor' ||
                            role.id === 'business_provider' ||
                            role.id === 'worker'
                              ? 'material-community'
                              : 'ionicons'
                          }
                        />
                      </View>
                      {isActive && (
                        <View style={[styles.activeBadge, { backgroundColor: role.color }]}>
                          <Text style={styles.activeBadgeText}>Active</Text>
                        </View>
                      )}
                      {role.badge && !isActive && (
                        <View style={[styles.notifBadge, { backgroundColor: Colors.error }]}>
                          <Text style={styles.notifBadgeText}>{role.badge}</Text>
                        </View>
                      )}
                      {isPending && (
                        <View style={[styles.pendingBadge, { backgroundColor: Colors.warning }]}>
                          <Text style={styles.pendingBadgeText}>Pending</Text>
                        </View>
                      )}
                    </View>

                    <Text style={[styles.roleLabel, isActive && { color: role.color }]}>
                      {role.label}
                    </Text>
                    <Text style={styles.roleDesc} numberOfLines={2}>
                      {role.description}
                    </Text>

                    <View style={styles.roleMetric}>
                      <Text style={styles.metricValue}>{role.metricValue}</Text>
                      <Text style={styles.metricLabel}>{role.metricLabel}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity style={styles.addRoleBtn} onPress={handleAddRole} activeOpacity={0.7}>
              <Icon name="add-circle" size={20} color={Colors.primary} />
              <Text style={styles.addRoleText}>Add New Role</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 10;
const CARD_W = (SCREEN_WIDTH - Spacing.l * 2 - CARD_GAP - 24) / 2;

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    backgroundColor: Colors.surface,
  },
  triggerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xxl,
    maxHeight: '85%',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: Spacing.m,
  },
  sheetHeader: {
    marginBottom: Spacing.m,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  sheetSubtitle: {
    fontSize: 13,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 4,
  },
  roleScroll: {
    maxHeight: 420,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
    paddingBottom: Spacing.m,
  },
  roleCard: {
    width: CARD_W,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 6,
    ...Shadow.xs,
  },
  roleCardInactive: {
    opacity: 0.6,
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
  activeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  activeBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.white,
  },
  lockedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  notifBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.white,
  },
  pendingBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  pendingBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.white,
  },
  roleLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  roleDesc: {
    fontSize: 11,
    color: Colors.textTertiary,
    lineHeight: 14,
  },
  roleMetric: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginTop: 2,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  metricLabel: {
    fontSize: 11,
    color: Colors.textTertiary,
  },
  addRoleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    paddingVertical: 14,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    marginTop: Spacing.s,
  },
  addRoleText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primary,
  },
});

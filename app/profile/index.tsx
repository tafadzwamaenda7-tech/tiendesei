import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Pressable,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { UserRole } from '../../src/types';

interface RoleCard {
  id: UserRole;
  label: string;
  icon: string;
  color: string;
  description: string;
  metricValue: string;
  metricLabel: string;
}

const ALL_ROLE_CARDS: RoleCard[] = [
  {
    id: 'client',
    label: 'Customer',
    icon: 'person',
    color: Colors.primary,
    description: 'Order rides, food, shops & errands',
    metricValue: '12',
    metricLabel: 'Orders',
  },
  {
    id: 'shop',
    label: 'Shop',
    icon: 'store',
    color: SemanticColors.shop,
    description: 'Sell products & manage store',
    metricValue: '48',
    metricLabel: 'Products',
  },
  {
    id: 'vendor',
    label: 'Vendor',
    icon: 'truck-delivery',
    color: '#D97706',
    description: 'Supply goods to businesses',
    metricValue: '156',
    metricLabel: 'Supplies',
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    icon: 'restaurant',
    color: SemanticColors.eat,
    description: 'Accept orders & manage menu',
    metricValue: '89',
    metricLabel: 'Orders',
  },
  {
    id: 'driver',
    label: 'Driver',
    icon: 'car',
    color: SemanticColors.ride,
    description: 'Deliver rides, food & parcels',
    metricValue: '234',
    metricLabel: 'Trips',
  },
  {
    id: 'tasker',
    label: 'Tasker',
    icon: 'construct',
    color: SemanticColors.errands,
    description: 'Complete errands for customers',
    metricValue: '67',
    metricLabel: 'Tasks',
  },
  {
    id: 'business_provider',
    label: 'Business Provider',
    icon: 'briefcase',
    color: '#004D40',
    description: 'List services for businesses',
    metricValue: '14',
    metricLabel: 'Clients',
  },
  {
    id: 'worker',
    label: 'Worker',
    icon: 'hardware-chip',
    color: '#2E7D32',
    description: 'Find local work & gigs',
    metricValue: '23',
    metricLabel: 'Jobs',
  },
];

const USER_ROLES: UserRole[] = ['client', 'shop', 'restaurant', 'driver'];

const PENDING_ROLES: UserRole[] = [];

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

const SETTINGS_SECTIONS = [
  {
    title: 'Account',
    items: [
      { id: 'edit-profile', icon: 'person', label: 'Edit Profile', route: '/profile' },
      { id: 'password', icon: 'lock-closed', label: 'Change Password', route: '/profile' },
      {
        id: '2fa',
        icon: 'shield-checkmark',
        label: 'Two-Factor Authentication',
        route: '/profile',
      },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { id: 'language', icon: 'globe', label: 'Language', route: '/profile' },
      {
        id: 'notifications',
        icon: 'notifications',
        label: 'Notifications',
        route: '/notifications',
      },
    ],
  },
  {
    title: 'Legal',
    items: [
      { id: 'tos', icon: 'document-text', label: 'Terms of Service', route: '/profile' },
      { id: 'privacy', icon: 'eye-off', label: 'Privacy Policy', route: '/profile' },
    ],
  },
];

const SETTINGS_STYLES: Record<string, { bg: string; color: string }> = {
  person: { bg: Colors.primarySurface, color: Colors.primary },
  'lock-closed': { bg: Colors.errorLight, color: Colors.error },
  'shield-checkmark': { bg: Colors.successLight, color: Colors.success },
  globe: { bg: Colors.infoLight, color: Colors.info },
  notifications: { bg: Colors.warningLight, color: Colors.warning },
  'document-text': { bg: Colors.surfaceSecondary, color: Colors.textSecondary },
  'eye-off': { bg: Colors.surfaceSecondary, color: Colors.textTertiary },
};

const SAFETY_OPTIONS = [
  {
    key: 'sos',
    label: 'SOS Emergency',
    icon: 'alert-circle',
    color: Colors.error,
    desc: 'Call emergency services immediately',
  },
  {
    key: 'share',
    label: 'Share Location',
    icon: 'location',
    color: Colors.info,
    desc: 'Send live location to emergency contact',
  },
  {
    key: 'alert',
    label: 'Alert Contact',
    icon: 'people',
    color: SemanticColors.eat,
    desc: 'Notify your emergency contact',
  },
  {
    key: 'tips',
    label: 'Safety Tips',
    icon: 'shield-checkmark',
    color: Colors.success,
    desc: 'View personal safety guidelines',
  },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 10;
const CARD_W = (SCREEN_WIDTH - Spacing.m * 2 - CARD_GAP) / 2;

export default function ProfileScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user, switchRole } = useApp();
  const [loading, setLoading] = useState(true);
  const [showSafetyModal, setShowSafetyModal] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  function handleSafetyAction(key: string) {
    setShowSafetyModal(false);
  }

  const initials = (user.name || 'JD')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const kycTier = user.kycTier ?? 1;
  const trustScore = user.trustScore ?? 85;

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={44} height={44} borderRadius={22} />
            <SkeletonLoader width={120} height={20} />
            <SkeletonLoader width={44} height={44} borderRadius={22} />
          </View>
          <ScrollView
            contentContainerStyle={{ padding: Spacing.m }}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ alignItems: 'center', marginBottom: Spacing.xl }}>
              <SkeletonLoader
                width={96}
                height={96}
                borderRadius={48}
                style={{ marginBottom: Spacing.m }}
              />
              <SkeletonLoader width={140} height={22} style={{ marginBottom: 4 }} />
              <SkeletonLoader width={180} height={14} style={{ marginBottom: 2 }} />
              <SkeletonLoader width={130} height={14} />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: Spacing.xl }}>
              {[1, 2, 3].map((i) => (
                <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
              ))}
            </View>
            <SkeletonLoader height={52} borderRadius={12} style={{ marginBottom: Spacing.m }} />
            <SkeletonLoader height={160} borderRadius={12} style={{ marginBottom: Spacing.m }} />
            <SkeletonLoader height={52} borderRadius={12} style={{ marginBottom: Spacing.m }} />
            <SkeletonLoader height={150} borderRadius={12} />
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Profile</Text>
          <TouchableOpacity style={s.settingsBtn} onPress={() => router.push('/settings' as any)}>
            <Icon name="settings-outline" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.avatarSection}>
            <View style={s.avatarContainer}>
              <View style={s.avatarLarge}>
                <Text style={s.avatarInitials}>{initials}</Text>
              </View>
              <TouchableOpacity style={s.editOverlay} activeOpacity={0.7}>
                <Icon name="camera" size={16} color={Colors.white} />
              </TouchableOpacity>
            </View>
            <Text style={s.userName}>{user.name || 'James Doe'}</Text>
            <Text style={s.userEmail}>{user.email || 'james@tiendesei.com'}</Text>
            <Text style={s.userPhone}>{user.phone || '+263 77 123 4567'}</Text>

            <TouchableOpacity style={s.editProfileBtn} activeOpacity={0.7}>
              <Icon name="create-outline" size={14} color={Colors.primary} />
              <Text style={s.editProfileText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          <View style={s.kycTrustRow}>
            <View style={s.kycBox}>
              <Icon name="shield-checkmark" size={18} color={Colors.primary} />
              <View>
                <Text style={s.kycLabel}>KYC Tier {kycTier}</Text>
                <Text style={s.kycDesc}>
                  {kycTier === 1 ? 'Basic' : kycTier === 2 ? 'Verified' : 'Premium'}
                </Text>
              </View>
            </View>
            <View style={s.trustBox}>
              <Icon name="ribbon" size={18} color={Colors.success} />
              <View>
                <Text style={s.trustLabel}>Trust Score</Text>
                <Text style={s.trustValue}>{trustScore}%</Text>
              </View>
            </View>
          </View>

          <View style={s.statsRow}>
            <View style={s.statItem}>
              <View style={[s.statIconBg, { backgroundColor: Colors.primarySurface }]}>
                <Icon name="cube" size={18} color={Colors.primary} />
              </View>
              <Text style={s.statValue}>12</Text>
              <Text style={s.statLabel}>Total Orders</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statItem}>
              <View style={[s.statIconBg, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statValue}>$847</Text>
              <Text style={s.statLabel}>Total Spent</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statItem}>
              <View style={[s.statIconBg, { backgroundColor: Colors.infoLight }]}>
                <Icon name="trending-up" size={18} color={Colors.info} />
              </View>
              <Text style={s.statValue}>$1,420</Text>
              <Text style={s.statLabel}>Total Earned</Text>
            </View>
          </View>

          <View style={s.rolesSection}>
            <View style={s.rolesSectionHeader}>
              <Text style={s.rolesSectionTitle}>Your Roles</Text>
              <TouchableOpacity
                onPress={() => router.push('/role-apply' as any)}
                activeOpacity={0.7}
              >
                <Text style={s.addRoleLink}>+ Add New</Text>
              </TouchableOpacity>
            </View>
            <View style={s.rolesGrid}>
              {ALL_ROLE_CARDS.map((role) => {
                const isActive = role.id === user.role;
                const hasRole = USER_ROLES.includes(role.id);
                const isPending = PENDING_ROLES.includes(role.id);

                return (
                  <TouchableOpacity
                    key={role.id}
                    style={[
                      s.roleCard,
                      isActive && { backgroundColor: role.color + '10', borderColor: role.color },
                      !hasRole && !isActive && s.roleCardInactive,
                    ]}
                    onPress={() => {
                      if (!isActive) {
                        switchRole(role.id);
                        router.replace(ROLE_ROUTES[role.id] as any);
                      }
                    }}
                    activeOpacity={0.7}
                    disabled={isActive}
                  >
                    <View style={s.roleCardTop}>
                      <View
                        style={[
                          s.roleIcon,
                          {
                            backgroundColor: isActive ? role.color + '20' : Colors.surfaceSecondary,
                          },
                        ]}
                      >
                        <Icon
                          name={role.icon}
                          size={20}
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
                        <View style={[s.activeBadge, { backgroundColor: role.color }]}>
                          <Text style={s.activeBadgeText}>Active</Text>
                        </View>
                      )}
                      {isPending && (
                        <View style={[s.activeBadge, { backgroundColor: Colors.warning }]}>
                          <Text style={s.activeBadgeText}>Pending</Text>
                        </View>
                      )}
                      {!hasRole && !isActive && !isPending && (
                        <Icon name="add-circle" size={18} color={Colors.textTertiary} />
                      )}
                    </View>
                    <Text style={[s.roleCardLabel, isActive && { color: role.color }]}>
                      {role.label}
                    </Text>
                    <Text style={s.roleCardDesc} numberOfLines={2}>
                      {role.description}
                    </Text>
                    <View style={s.roleCardMetric}>
                      <Text style={s.roleMetricVal}>{role.metricValue}</Text>
                      <Text style={s.roleMetricLabel}>{role.metricLabel}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {SETTINGS_SECTIONS.map((section) => (
            <View key={section.title} style={s.section}>
              <Text style={s.sectionTitle}>{section.title}</Text>
              <View style={s.sectionCard}>
                {section.items.map((item, i) => {
                  const style = SETTINGS_STYLES[item.icon] || {
                    bg: Colors.surfaceSecondary,
                    color: Colors.textSecondary,
                  };
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[s.settingsItem, i < section.items.length - 1 && s.settingsDivider]}
                      activeOpacity={0.6}
                      onPress={() => router.push(item.route as any)}
                    >
                      <View style={[s.settingsIconWrap, { backgroundColor: style.bg }]}>
                        <Icon name={item.icon} size={18} color={style.color} />
                      </View>
                      <Text style={s.settingsLabel}>{item.label}</Text>
                      <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          <TouchableOpacity
            style={s.safetyCard}
            onPress={() => setShowSafetyModal(true)}
            activeOpacity={0.85}
          >
            <View style={s.safetyCardTop}>
              <View style={s.safetyCardIcon}>
                <Icon name="shield-checkmark" size={24} color={Colors.error} />
              </View>
              <View style={s.safetyCardText}>
                <Text style={s.safetyCardTitle}>Safety Hub</Text>
                <Text style={s.safetyCardDesc}>Emergency contacts, location sharing & more</Text>
              </View>
              <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={s.logoutBtn} activeOpacity={0.7}>
            <View style={[s.logoutIconBg, { backgroundColor: Colors.errorLight }]}>
              <Icon name="log-out-outline" size={18} color={Colors.error} />
            </View>
            <Text style={s.logoutText}>Sign Out</Text>
          </TouchableOpacity>

          <Text style={s.version}>Tiendesei v1.0.0</Text>
          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>

      <Modal
        visible={showSafetyModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSafetyModal(false)}
      >
        <Pressable style={s.safetyOverlay} onPress={() => setShowSafetyModal(false)}>
          <Pressable style={s.safetySheet} onPress={() => {}}>
            <View style={s.safetyHandle} />
            <Text style={s.safetyTitle}>Safety Hub</Text>
            <Text style={s.safetySubtitle}>Your personal safety is our priority</Text>

            <View style={s.safetyOptions}>
              {SAFETY_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={s.safetyOption}
                  activeOpacity={0.7}
                  onPress={() => handleSafetyAction(opt.key)}
                >
                  <View style={[s.safetyOptionIcon, { backgroundColor: `${opt.color}15` }]}>
                    <Icon name={opt.icon} size={24} color={opt.color} />
                  </View>
                  <View style={s.safetyOptionText}>
                    <Text style={s.safetyOptionLabel}>{opt.label}</Text>
                    <Text style={s.safetyOptionDesc}>{opt.desc}</Text>
                  </View>
                  <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={s.safetyCloseBtn}
              onPress={() => setShowSafetyModal(false)}
              activeOpacity={0.7}
            >
              <Text style={s.safetyCloseText}>Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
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
  headerTitle: { ...Typography.headline },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  avatarSection: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.l,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Spacing.m,
  },
  avatarLarge: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  editOverlay: {
    position: 'absolute',
    bottom: 0,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
    ...Shadow.sm,
  },
  avatarInitials: {
    fontSize: 34,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  userName: { ...Typography.title2, marginBottom: Spacing.xxs },
  userEmail: { ...Typography.subhead, color: Colors.textSecondary, marginBottom: Spacing.xxxs },
  userPhone: { ...Typography.subhead, color: Colors.textTertiary, marginBottom: Spacing.m },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
  },
  editProfileText: { ...Typography.subhead, color: Colors.primary, fontWeight: '600' },

  kycTrustRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginHorizontal: Spacing.m,
    marginBottom: Spacing.m,
  },
  kycBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  kycLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  kycDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1 },
  trustBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.successMuted,
  },
  trustLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  trustValue: { ...Typography.caption1, color: Colors.success, fontWeight: '700', marginTop: 1 },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.m,
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.l,
    marginBottom: Spacing.l,
    ...Shadow.sm,
  },
  statItem: { flex: 1, alignItems: 'center', gap: Spacing.xs },
  statIconBg: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxs,
  },
  statValue: { ...Typography.headline, fontSize: 20, letterSpacing: -0.3 },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary },
  statDivider: { width: 1, height: 40, backgroundColor: Colors.border },

  rolesSection: {
    marginHorizontal: Spacing.m,
    marginBottom: Spacing.l,
  },
  rolesSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  rolesSectionTitle: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addRoleLink: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },
  rolesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  roleCard: {
    width: CARD_W,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 4,
    ...Shadow.xs,
  },
  roleCardInactive: { opacity: 0.55 },
  roleCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  roleIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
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
  roleCardLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  roleCardDesc: {
    fontSize: 10,
    color: Colors.textTertiary,
    lineHeight: 13,
  },
  roleCardMetric: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
    marginTop: 2,
  },
  roleMetricVal: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  roleMetricLabel: {
    fontSize: 10,
    color: Colors.textTertiary,
  },

  section: { marginTop: Spacing.l, paddingHorizontal: Spacing.m },
  sectionTitle: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.s,
    marginLeft: Spacing.xxs,
  },
  sectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    ...Shadow.xs,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    gap: Spacing.ms,
    minHeight: 52,
  },
  settingsDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  settingsIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsLabel: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },

  safetyCard: {
    marginHorizontal: Spacing.m,
    marginTop: Spacing.l,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  safetyCardTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  safetyCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safetyCardText: { flex: 1 },
  safetyCardTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  safetyCardDesc: { ...Typography.caption1, color: Colors.textTertiary },

  safetyOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  safetySheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingBottom: 40,
  },
  safetyHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderLight,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  safetyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  safetySubtitle: {
    fontSize: 13,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  safetyOptions: { gap: 4, paddingHorizontal: Spacing.m },
  safetyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    gap: 12,
  },
  safetyOptionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safetyOptionText: { flex: 1 },
  safetyOptionLabel: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  safetyOptionDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  safetyCloseBtn: {
    marginHorizontal: Spacing.m,
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
  },
  safetyCloseText: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.xl,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  logoutIconBg: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { ...Typography.subhead, color: Colors.error, fontWeight: '600' },
  version: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.l,
  },
});

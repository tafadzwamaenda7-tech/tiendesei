import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

export default function SettingsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();

  const [pushEnabled, setPushEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(false);
  const [orderUpdatesEnabled, setOrderUpdatesEnabled] = useState(true);
  const [promotionsEnabled, setPromotionsEnabled] = useState(false);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader width="30%" height={24} style={{ marginLeft: 12 }} />
          </View>
          <View style={{ alignItems: 'center', marginTop: 24 }}>
            <SkeletonLoader width={72} height={72} borderRadius={36} />
            <SkeletonLoader width="40%" height={20} style={{ marginTop: 12 }} />
            <SkeletonLoader width="30%" height={16} style={{ marginTop: 4 }} />
          </View>
          {Array.from({ length: 4 }).map((_, i) => (
            <View key={i} style={{ marginTop: 20 }}>
              <SkeletonLoader width="30%" height={14} />
              <View style={{ marginTop: 8 }}>
                {Array.from({ length: 4 }).map((_, j) => (
                  <SkeletonLoader key={j} height={52} style={{ marginTop: 1, borderRadius: 0 }} />
                ))}
              </View>
            </View>
          ))}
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
          <Text style={s.headerTitle}>Settings</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.profileCard}>
            <View style={s.avatarWrap}>
              <View style={s.avatar}>
                <Text style={s.avatarInitials}>TM</Text>
              </View>
              <View style={s.onlineDot} />
            </View>
            <Text style={s.profileName}>Tinashe Moyo</Text>
            <Text style={s.profilePhone}>+263 77 123 4567</Text>
            <TouchableOpacity
              style={s.editBtn}
              activeOpacity={0.7}
              onPress={() => router.push('/profile' as any)}
            >
              <Icon name="create-outline" size={14} color={Colors.primary} />
              <Text style={s.editBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Account</Text>
            <View style={s.sectionCard}>
              <SettingsItem
                icon="person-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Personal Info"
                onPress={() => router.push('/profile' as any)}
              />
              <SettingsItem
                icon="location-outline"
                iconBg={Colors.infoLight}
                iconColor={Colors.info}
                label="Addresses"
                onPress={() => {}}
              />
              <SettingsItem
                icon="card-outline"
                iconBg={Colors.successLight}
                iconColor={Colors.success}
                label="Payment Methods"
                onPress={() => router.push('/wallet/cards' as any)}
              />
              <SettingsItem
                icon="link-outline"
                iconBg={Colors.warningLight}
                iconColor={Colors.warning}
                label="Sub-Accounts"
                onPress={() => router.push('/settings/subaccounts' as any)}
              />
              <SettingsItem
                icon="gift-outline"
                iconBg={Colors.errorLight}
                iconColor={Colors.error}
                label="Gift Cards"
                onPress={() => router.push('/wallet/gift-cards' as any)}
              />
              <SettingsItem
                icon="shield-checkmark-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Verify Identity (KYC)"
                onPress={() => router.push('/kyc' as any)}
                last
              />
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Notifications</Text>
            <View style={s.sectionCard}>
              <SettingsToggle
                icon="notifications-outline"
                iconBg={Colors.errorLight}
                iconColor={Colors.error}
                label="Push Notifications"
                value={pushEnabled}
                onValueChange={setPushEnabled}
              />
              <SettingsToggle
                icon="chatbubble-outline"
                iconBg={Colors.infoLight}
                iconColor={Colors.info}
                label="SMS Alerts"
                value={smsEnabled}
                onValueChange={setSmsEnabled}
              />
              <SettingsToggle
                icon="mail-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Email Updates"
                value={emailEnabled}
                onValueChange={setEmailEnabled}
              />
              <SettingsToggle
                icon="cube-outline"
                iconBg={Colors.successLight}
                iconColor={Colors.success}
                label="Order Updates"
                value={orderUpdatesEnabled}
                onValueChange={setOrderUpdatesEnabled}
              />
              <SettingsToggle
                icon="pricetag-outline"
                iconBg={Colors.warningLight}
                iconColor={Colors.warning}
                label="Promotions"
                value={promotionsEnabled}
                onValueChange={setPromotionsEnabled}
              />
              <SettingsItem
                icon="notifications-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Notification Preferences"
                onPress={() => router.push('/notifications' as any)}
                last
              />
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Appearance</Text>
            <View style={s.sectionCard}>
              <SettingsToggle
                icon="moon-outline"
                iconBg={Colors.surfaceSecondary}
                iconColor={Colors.textSecondary}
                label="Dark Mode"
                value={darkModeEnabled}
                onValueChange={setDarkModeEnabled}
              />
              <SettingsItem
                icon="globe-outline"
                iconBg={Colors.infoLight}
                iconColor={Colors.info}
                label="Language"
                value="English"
                onPress={() => router.push('/language-demo' as any)}
              />
              <SettingsItem
                icon="cash-outline"
                iconBg={Colors.successLight}
                iconColor={Colors.success}
                label="Currency"
                value="USD"
                onPress={() => {}}
              />
              <SettingsItem
                icon="color-palette-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Screen Vibes"
                onPress={() => router.push('/settings/screen-vibes' as any)}
              />
              <SettingsItem
                icon="volume-high-outline"
                iconBg={Colors.warningLight}
                iconColor={Colors.warning}
                label="Sound & Haptics"
                onPress={() => router.push('/settings/sound-haptics' as any)}
                last
              />
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Devices & Extras</Text>
            <View style={s.sectionCard}>
              <SettingsItem
                icon="grid-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Widgets"
                onPress={() => router.push('/widgets' as any)}
              />
              <SettingsItem
                icon="watch-outline"
                iconBg={Colors.successLight}
                iconColor={Colors.success}
                label="Wearable"
                onPress={() => router.push('/wearable' as any)}
                last
              />
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Privacy & Security</Text>
            <View style={s.sectionCard}>
              <SettingsItem
                icon="lock-closed-outline"
                iconBg={Colors.warningLight}
                iconColor={Colors.warning}
                label="Change Password"
                onPress={() => {}}
              />
              <SettingsToggle
                icon="finger-print-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Biometric Auth"
                value={biometricEnabled}
                onValueChange={setBiometricEnabled}
              />
              <SettingsItem
                icon="shield-checkmark-outline"
                iconBg={Colors.successLight}
                iconColor={Colors.success}
                label="Two-Factor Auth"
                onPress={() => {}}
              />
              <SettingsItem
                icon="document-text-outline"
                iconBg={Colors.infoLight}
                iconColor={Colors.info}
                label="Privacy Policy"
                onPress={() => {}}
              />
              <SettingsItem
                icon="documents-outline"
                iconBg={Colors.infoLight}
                iconColor={Colors.info}
                label="Terms of Service"
                onPress={() => {}}
                last
              />
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Business</Text>
            <View style={s.sectionCard}>
              <SettingsItem
                icon="color-palette-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="White-Label Config"
                onPress={() => router.push('/provider/white-label' as any)}
              />
              <SettingsItem
                icon="cube-outline"
                iconBg={Colors.infoLight}
                iconColor={Colors.info}
                label="API Integrations"
                onPress={() => {}}
              />
              <SettingsItem
                icon="apps-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Provider Hub"
                onPress={() => router.push('/provider' as any)}
              />
              <SettingsItem
                icon="analytics-outline"
                iconBg={Colors.successLight}
                iconColor={Colors.success}
                label="Business Analytics"
                onPress={() => router.push('/analytics' as any)}
                last
              />
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Support</Text>
            <View style={s.sectionCard}>
              <SettingsItem
                icon="help-circle-outline"
                iconBg={Colors.primarySurface}
                iconColor={Colors.primary}
                label="Help Center"
                onPress={() => router.push('/support' as any)}
              />
              <SettingsItem
                icon="call-outline"
                iconBg={Colors.successLight}
                iconColor={Colors.success}
                label="Contact Us"
                onPress={() => router.push('/support' as any)}
              />
              <SettingsItem
                icon="bug-outline"
                iconBg={Colors.errorLight}
                iconColor={Colors.error}
                label="Report a Bug"
                onPress={() => router.push('/support' as any)}
              />
              <SettingsItem
                icon="star-outline"
                iconBg={Colors.warningLight}
                iconColor={Colors.warning}
                label="Rate the App"
                onPress={() => {}}
                last
              />
            </View>
          </View>

          <View style={s.dangerSection}>
            <Text style={s.sectionTitle}>Danger Zone</Text>
            <View style={s.dangerCard}>
              <TouchableOpacity style={s.signOutBtn} activeOpacity={0.7}>
                <View style={[s.dangerIconBg, { backgroundColor: Colors.errorLight }]}>
                  <Icon name="log-out-outline" size={18} color={Colors.error} />
                </View>
                <Text style={s.signOutText}>Sign Out</Text>
              </TouchableOpacity>
              <View style={s.dangerDivider} />
              <TouchableOpacity
                style={s.deleteBtn}
                activeOpacity={0.7}
                onPress={() => router.push('/settings/account-deletion' as any)}
              >
                <View style={[s.dangerIconBg, { backgroundColor: Colors.errorLight }]}>
                  <Icon name="trash-outline" size={18} color={Colors.error} />
                </View>
                <Text style={s.deleteText}>Delete Account</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function SettingsItem({
  icon,
  iconBg,
  iconColor,
  label,
  value,
  onPress,
  last = false,
}: {
  icon: string;
  iconBg: string;
  iconColor: string;
  label: string;
  value?: string;
  onPress: () => void;
  last?: boolean;
}) {
  return (
    <TouchableOpacity
      style={[s.item, !last && s.itemDivider]}
      activeOpacity={0.6}
      onPress={onPress}
    >
      <View style={[s.itemIconWrap, { backgroundColor: iconBg }]}>
        <Icon name={icon} size={18} color={iconColor} />
      </View>
      <Text style={s.itemLabel}>{label}</Text>
      <View style={s.itemRight}>
        {value && <Text style={s.itemValue}>{value}</Text>}
        <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
      </View>
    </TouchableOpacity>
  );
}

function SettingsToggle({
  icon,
  iconBg,
  iconColor,
  label,
  value,
  onValueChange,
  last = false,
}: {
  icon: string;
  iconBg: string;
  iconColor: string;
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[s.item, !last && s.itemDivider]}>
      <View style={[s.itemIconWrap, { backgroundColor: iconBg }]}>
        <Icon name={icon} size={18} color={iconColor} />
      </View>
      <Text style={s.itemLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
        thumbColor={value ? Colors.primary : Colors.white}
      />
    </View>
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
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  profileCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.m,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    alignItems: 'center',
    ...Shadow.xs,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: Spacing.m,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  avatarInitials: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.white,
  },
  profileName: {
    ...Typography.headline,
    marginBottom: Spacing.xxs,
  },
  profilePhone: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
  },
  editBtnText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },

  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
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

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    gap: Spacing.ms,
    minHeight: 52,
  },
  itemDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  itemIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    flex: 1,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  itemValue: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },

  dangerSection: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
  dangerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
  },
  dangerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.m,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    padding: Spacing.m,
    minHeight: 52,
  },
  dangerIconBg: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: {
    ...Typography.subhead,
    color: Colors.error,
    fontWeight: '600',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    padding: Spacing.m,
    minHeight: 52,
  },
  deleteText: {
    ...Typography.subhead,
    color: Colors.error,
    fontWeight: '600',
  },
});

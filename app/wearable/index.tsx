import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { useSafeBack } from '../../src/utils/navigation';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const DEVICES = [
  {
    id: 'apple-watch',
    name: 'Apple Watch',
    icon: 'watch',
    iconFamily: 'ionicons' as const,
    status: 'Connected' as const,
    statusColor: Colors.success,
    statusBg: Colors.successLight,
  },
  {
    id: 'galaxy-watch',
    name: 'Samsung Galaxy Watch',
    icon: 'watch',
    iconFamily: 'ionicons' as const,
    status: 'Available' as const,
    statusColor: Colors.info,
    statusBg: Colors.infoLight,
  },
  {
    id: 'fitbit',
    name: 'Fitbit',
    icon: 'watch',
    iconFamily: 'ionicons' as const,
    status: 'Coming Soon' as const,
    statusColor: Colors.textTertiary,
    statusBg: Colors.surfaceSecondary,
  },
];

const QUICK_ACTIONS = [
  { id: 'book-ride', label: 'Book Ride', icon: 'car', iconFamily: 'ionicons' as const },
  { id: 'scan-qr', label: 'Scan QR', icon: 'qr-code', iconFamily: 'ionicons' as const },
  { id: 'view-orders', label: 'View Orders', icon: 'receipt', iconFamily: 'ionicons' as const },
];

type DeviceToggles = Record<
  string,
  { notifications: boolean; quickActions: boolean; complications: boolean }
>;

export default function WearableScreen() {
  const goBack = useSafeBack();
  const [selectedDevice, setSelectedDevice] = useState('apple-watch');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [toggles, setToggles] = useState<DeviceToggles>({
    'apple-watch': { notifications: true, quickActions: true, complications: false },
    'galaxy-watch': { notifications: false, quickActions: false, complications: false },
    fitbit: { notifications: false, quickActions: false, complications: false },
  });

  const updateToggle = (deviceId: string, key: keyof DeviceToggles[string]) => {
    setToggles((prev) => ({
      ...prev,
      [deviceId]: { ...prev[deviceId], [key]: !prev[deviceId][key] },
    }));
  };

  const selectedDeviceData = DEVICES.find((d) => d.id === selectedDevice);
  const currentToggles = toggles[selectedDevice];

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader height={30} width="40%" style={{ marginBottom: 16 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => goBack()} style={styles.backButton} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wearables</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Supported Devices</Text>
          <View style={styles.devicesList}>
            {DEVICES.map((device) => (
              <TouchableOpacity
                key={device.id}
                style={[
                  styles.deviceCard,
                  selectedDevice === device.id && styles.deviceCardSelected,
                ]}
                onPress={() => setSelectedDevice(device.id)}
                activeOpacity={0.7}
              >
                <View style={styles.deviceCardRow}>
                  <View style={styles.deviceCardLeft}>
                    <IconCircle
                      iconName={device.icon}
                      iconFamily={device.iconFamily}
                      backgroundColor={Colors.primarySurface}
                      iconColor={Colors.primary}
                      size={44}
                    />
                    <View style={styles.deviceInfo}>
                      <Text style={styles.deviceName}>{device.name}</Text>
                      <View style={[styles.statusBadge, { backgroundColor: device.statusBg }]}>
                        <Icon
                          name={
                            device.status === 'Coming Soon' ? 'lock-closed' : 'checkmark-circle'
                          }
                          size={10}
                          color={device.statusColor}
                        />
                        <Text style={[styles.statusText, { color: device.statusColor }]}>
                          {device.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Icon
                    name={selectedDevice === device.id ? 'checkmark-circle' : 'chevron-forward'}
                    size={20}
                    color={selectedDevice === device.id ? Colors.primary : Colors.textTertiary}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {selectedDevice === 'apple-watch' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.quickActionsRow}>
              {QUICK_ACTIONS.map((action) => (
                <View key={action.id} style={styles.quickActionCard}>
                  <IconCircle
                    iconName={action.icon}
                    iconFamily={action.iconFamily}
                    backgroundColor={Colors.primarySurface}
                    iconColor={Colors.primary}
                    size={44}
                  />
                  <Text style={styles.quickActionLabel}>{action.label}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {selectedDeviceData && selectedDeviceData.status !== 'Coming Soon' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Settings</Text>
            <View style={styles.settingsCard}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleRowLeft}>
                  <Icon name="notifications" size={20} color={Colors.textSecondary} />
                  <View style={styles.toggleLabelWrap}>
                    <Text style={styles.toggleLabel}>Notifications</Text>
                    <Text style={styles.toggleDescription}>Show alerts on your wearable</Text>
                  </View>
                </View>
                <Switch
                  value={currentToggles.notifications}
                  onValueChange={() => updateToggle(selectedDevice, 'notifications')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={currentToggles.notifications ? Colors.primary : Colors.surface}
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.toggleRow}>
                <View style={styles.toggleRowLeft}>
                  <Icon name="flash" size={20} color={Colors.textSecondary} />
                  <View style={styles.toggleLabelWrap}>
                    <Text style={styles.toggleLabel}>Quick Actions</Text>
                    <Text style={styles.toggleDescription}>Show quick action shortcuts</Text>
                  </View>
                </View>
                <Switch
                  value={currentToggles.quickActions}
                  onValueChange={() => updateToggle(selectedDevice, 'quickActions')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={currentToggles.quickActions ? Colors.primary : Colors.surface}
                />
              </View>

              <View style={styles.divider} />

              <View style={styles.toggleRow}>
                <View style={styles.toggleRowLeft}>
                  <Icon name="grid" size={20} color={Colors.textSecondary} />
                  <View style={styles.toggleLabelWrap}>
                    <Text style={styles.toggleLabel}>Complications</Text>
                    <Text style={styles.toggleDescription}>Display data on watch face</Text>
                  </View>
                </View>
                <Switch
                  value={currentToggles.complications}
                  onValueChange={() => updateToggle(selectedDevice, 'complications')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={currentToggles.complications ? Colors.primary : Colors.surface}
                />
              </View>
            </View>
          </View>
        )}

        {selectedDeviceData && selectedDeviceData.status === 'Coming Soon' && (
          <View style={styles.section}>
            <View style={styles.comingSoonCard}>
              <View style={styles.lockIconWrap}>
                <Icon name="lock-closed" size={28} color={Colors.textTertiary} />
              </View>
              <Text style={styles.comingSoonTitle}>Coming Soon</Text>
              <Text style={styles.comingSoonText}>
                Fitbit support is in development. Stay tuned for updates.
              </Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <TouchableOpacity style={styles.primaryButton} activeOpacity={0.85}>
            <Icon name="add" size={20} color={Colors.white} />
            <Text style={styles.primaryButtonText}>Pair New Device</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <View style={styles.infoCard}>
            <Icon name="information-circle" size={20} color={Colors.info} />
            <Text style={styles.infoText}>
              Wearable features allow quick access to your most-used actions
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.screenPaddingHorizontal,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
  },
  content: {
    padding: Layout.screenPaddingHorizontal,
    paddingBottom: Spacing.xxxl,
  },
  section: {
    marginBottom: Layout.sectionSpacing,
  },
  sectionTitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.m,
  },
  devicesList: {
    gap: Spacing.s,
  },
  deviceCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  deviceCardSelected: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  deviceCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deviceCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  deviceInfo: {
    gap: Spacing.xxs,
  },
  deviceName: {
    ...Typography.label,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  statusText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
    alignItems: 'center',
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  quickActionLabel: {
    ...Typography.caption1,
    fontWeight: '500',
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  settingsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
    minHeight: 56,
  },
  toggleRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    flex: 1,
  },
  toggleLabelWrap: {
    flex: 1,
    gap: Spacing.xxxs,
  },
  toggleLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  toggleDescription: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  comingSoonCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
    alignItems: 'center',
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    opacity: 0.7,
  },
  lockIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  comingSoonTitle: {
    ...Typography.headline,
  },
  comingSoonText: {
    ...Typography.footnote,
    textAlign: 'center',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: Layout.buttonHeight,
    gap: Spacing.s,
    ...Shadow.sm,
  },
  primaryButtonText: {
    ...Typography.buttonPrimary,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
    gap: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.infoMuted,
  },
  infoText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
});

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '../../src/components/Icon';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { useSafeBack } from '../../src/utils/navigation';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const CATEGORIES = [
  {
    id: 'order-updates',
    label: 'Order Updates',
    description: 'Track your orders in real time',
    icon: 'receipt',
  },
  {
    id: 'delivery-status',
    label: 'Delivery Status',
    description: 'Get notified when items arrive',
    icon: 'truck-delivery',
  },
  {
    id: 'price-alerts',
    label: 'Price Alerts',
    description: 'Know when prices drop',
    icon: 'trending-down',
  },
  {
    id: 'ride-updates',
    label: 'Ride Updates',
    description: 'Driver arrival and trip status',
    icon: 'car',
  },
  {
    id: 'food-promotions',
    label: 'Food Promotions',
    description: 'Deals from your favorite restaurants',
    icon: 'restaurant',
  },
  {
    id: 'wallet-activity',
    label: 'Wallet Activity',
    description: 'Payments and balance updates',
    icon: 'wallet',
  },
  {
    id: 'security-alerts',
    label: 'Security Alerts',
    description: 'Suspicious activity detection',
    icon: 'shield-checkmark',
  },
  {
    id: 'promotions-offers',
    label: 'Promotions & Offers',
    description: 'Special deals and discounts',
    icon: 'gift',
  },
] as const;

type CategoryToggles = Record<string, boolean>;

export default function PushNotificationsScreen() {
  const goBack = useSafeBack();
  const [masterToggle, setMasterToggle] = useState(true);
  const [categoryToggles, setCategoryToggles] = useState<CategoryToggles>({
    'order-updates': true,
    'delivery-status': true,
    'price-alerts': false,
    'ride-updates': true,
    'food-promotions': false,
    'wallet-activity': true,
    'security-alerts': true,
    'promotions-offers': false,
  });
  const [quietHoursStart, setQuietHoursStart] = useState('22:00');
  const [quietHoursEnd, setQuietHoursEnd] = useState('07:00');
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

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

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  };

  const toggleCategory = (id: string) => {
    setCategoryToggles((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {toast && (
        <View style={styles.toast}>
          <Icon name="checkmark-circle" size={18} color={Colors.white} />
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}

      <View style={styles.header}>
        <TouchableOpacity onPress={() => goBack()} style={styles.backButton}>
          <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={[styles.masterCard, Shadow.xs]}>
            <View style={styles.masterRow}>
              <View style={styles.masterLeft}>
                <Icon name="notifications" size={22} color={Colors.primary} />
                <View style={styles.masterLabelWrap}>
                  <Text style={styles.masterLabel}>Enable Push Notifications</Text>
                  <Text style={styles.masterDescription}>Receive alerts on this device</Text>
                </View>
              </View>
              <Switch
                value={masterToggle}
                onValueChange={setMasterToggle}
                trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                thumbColor={masterToggle ? Colors.primary : Colors.surface}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notification Categories</Text>
          <View style={[styles.categoriesCard, Shadow.xs]}>
            {CATEGORIES.map((category, index) => (
              <View key={category.id}>
                {index > 0 && <View style={styles.divider} />}
                <View style={styles.categoryRow}>
                  <View style={styles.categoryLeft}>
                    <Icon name={category.icon} size={20} color={Colors.textSecondary} />
                    <View style={styles.categoryLabelWrap}>
                      <Text style={styles.categoryLabel}>{category.label}</Text>
                      <Text style={styles.categoryDescription}>{category.description}</Text>
                    </View>
                  </View>
                  <Switch
                    value={categoryToggles[category.id]}
                    onValueChange={() => toggleCategory(category.id)}
                    disabled={!masterToggle}
                    trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                    thumbColor={categoryToggles[category.id] ? Colors.primary : Colors.surface}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quiet Hours</Text>
          <View style={[styles.quietCard, Shadow.xs]}>
            <Text style={styles.quietDescription}>
              Notifications will be silenced during quiet hours
            </Text>
            <View style={styles.timeRow}>
              <View style={styles.timeBlock}>
                <Text style={styles.timeLabel}>Start</Text>
                <TouchableOpacity
                  style={[styles.timeButton, Shadow.xs]}
                  onPress={() => showToast(`Start time: ${quietHoursStart}`)}
                >
                  <Icon name="time" size={18} color={Colors.primary} />
                  <Text style={styles.timeValue}>{quietHoursStart}</Text>
                </TouchableOpacity>
              </View>
              <Icon name="arrow-forward" size={18} color={Colors.textTertiary} />
              <View style={styles.timeBlock}>
                <Text style={styles.timeLabel}>End</Text>
                <TouchableOpacity
                  style={[styles.timeButton, Shadow.xs]}
                  onPress={() => showToast(`End time: ${quietHoursEnd}`)}
                >
                  <Icon name="time" size={18} color={Colors.primary} />
                  <Text style={styles.timeValue}>{quietHoursEnd}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <TouchableOpacity
            style={[styles.testButton, Shadow.xs]}
            onPress={() => showToast('Test notification sent')}
          >
            <Icon name="send" size={18} color={Colors.white} />
            <Text style={styles.testButtonText}>Test Notification</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={[styles.historyButton, Shadow.xs]}>
            <Icon name="time" size={20} color={Colors.primary} />
            <Text style={styles.historyButtonText}>Notification History</Text>
            <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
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
  toast: {
    position: 'absolute',
    top: Spacing.xl,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.textPrimary,
    paddingHorizontal: Layout.cardPadding,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    gap: Spacing.s,
    zIndex: 999,
  },
  toastText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.screenPaddingHorizontal,
    height: Layout.headerHeight,
  },
  backButton: {
    width: 40,
    height: 40,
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
  masterCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
  },
  masterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  masterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    flex: 1,
  },
  masterLabelWrap: {
    gap: Spacing.xxxs,
  },
  masterLabel: {
    ...Typography.label,
  },
  masterDescription: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  categoriesCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    flex: 1,
  },
  categoryLabelWrap: {
    flex: 1,
    gap: Spacing.xxxs,
  },
  categoryLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  categoryDescription: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  quietCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
  },
  quietDescription: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.ml,
  },
  timeBlock: {
    alignItems: 'center',
    gap: Spacing.s,
  },
  timeLabel: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textTertiary,
    textTransform: 'uppercase',
  },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    gap: Spacing.s,
  },
  timeValue: {
    ...Typography.headline,
    color: Colors.primary,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: Layout.buttonHeight,
    gap: Spacing.s,
  },
  testButtonText: {
    ...Typography.buttonPrimary,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Layout.cardPadding,
    gap: Spacing.m,
  },
  historyButtonText: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
  },
});

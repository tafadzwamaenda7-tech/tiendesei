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
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

export default function WidgetsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [widgets, setWidgets] = useState<Record<string, boolean>>({
    balance: true,
    recentOrders: true,
    priceAlerts: true,
    ride: false,
    quickActions: true,
    deliveryTracker: false,
  });

  const toggleWidget = (key: string) => {
    setWidgets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const recentOrders = [
    { id: '1', name: 'Grocery Delivery', status: 'Delivered', statusColor: Colors.success },
    { id: '2', name: 'Ride to CBD', status: 'Completed', statusColor: Colors.success },
    { id: '3', name: 'Phone Cover', status: 'In Transit', statusColor: Colors.warning },
  ];

  const quickActions = [
    { label: 'Shop', icon: 'bag-handle', color: SemanticColors.shop, bg: SemanticColors.shopLight },
    { label: 'Ride', icon: 'car', color: SemanticColors.ride, bg: SemanticColors.rideLight },
    { label: 'Eat', icon: 'restaurant', color: SemanticColors.eat, bg: SemanticColors.eatLight },
    {
      label: 'Bills',
      icon: 'document-text',
      color: SemanticColors.bills,
      bg: SemanticColors.billsLight,
    },
  ];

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
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Widgets</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.infoBanner}>
            <Icon name="information-circle" size={18} color={Colors.info} />
            <Text style={s.infoBannerText}>Add widgets to your home screen for quick access</Text>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>AVAILABLE WIDGETS</Text>

            <View style={s.widgetCard}>
              <View style={s.widgetHeader}>
                <View style={[s.widgetIconWrap, { backgroundColor: Colors.primarySurface }]}>
                  <Icon name="wallet" size={20} color={Colors.primary} />
                </View>
                <View style={s.widgetHeaderText}>
                  <Text style={s.widgetName}>Balance Widget</Text>
                  <Text style={s.widgetDesc}>View your wallet balance</Text>
                </View>
                <Switch
                  value={widgets.balance}
                  onValueChange={() => toggleWidget('balance')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={widgets.balance ? Colors.primary : Colors.white}
                />
              </View>
              <View style={s.previewSection}>
                <View style={s.previewCard}>
                  <View style={s.previewRow}>
                    <View style={s.previewIconSmall}>
                      <Icon name="wallet" size={14} color={Colors.primary} />
                    </View>
                    <View>
                      <Text style={s.previewLabel}>Wallet Balance</Text>
                      <Text style={s.previewValue}>$245.00</Text>
                    </View>
                  </View>
                  <View style={s.previewBtn}>
                    <Text style={s.previewBtnText}>Top Up</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={s.addBtn} activeOpacity={0.7}>
                <Icon name="add" size={16} color={Colors.white} />
                <Text style={s.addBtnText}>Add to Home Screen</Text>
              </TouchableOpacity>
            </View>

            <View style={s.widgetCard}>
              <View style={s.widgetHeader}>
                <View style={[s.widgetIconWrap, { backgroundColor: Colors.infoLight }]}>
                  <Icon name="receipt" size={20} color={Colors.info} family="material-community" />
                </View>
                <View style={s.widgetHeaderText}>
                  <Text style={s.widgetName}>Recent Orders Widget</Text>
                  <Text style={s.widgetDesc}>Last 3 orders with status</Text>
                </View>
                <Switch
                  value={widgets.recentOrders}
                  onValueChange={() => toggleWidget('recentOrders')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={widgets.recentOrders ? Colors.primary : Colors.white}
                />
              </View>
              <View style={s.previewSection}>
                <View style={s.previewCard}>
                  {recentOrders.map((order, index) => (
                    <View key={order.id}>
                      <View style={s.orderRow}>
                        <View style={s.orderIcon}>
                          <Icon name="cart" size={12} color={Colors.info} />
                        </View>
                        <Text style={s.orderName} numberOfLines={1}>
                          {order.name}
                        </Text>
                        <Text style={[s.orderStatus, { color: order.statusColor }]}>
                          {order.status}
                        </Text>
                      </View>
                      {index < recentOrders.length - 1 && <View style={s.orderDivider} />}
                    </View>
                  ))}
                </View>
              </View>
              <TouchableOpacity style={s.addBtn} activeOpacity={0.7}>
                <Icon name="add" size={16} color={Colors.white} />
                <Text style={s.addBtnText}>Add to Home Screen</Text>
              </TouchableOpacity>
            </View>

            <View style={s.widgetCard}>
              <View style={s.widgetHeader}>
                <View style={[s.widgetIconWrap, { backgroundColor: Colors.warningLight }]}>
                  <Icon name="pricetag" size={20} color={Colors.warning} />
                </View>
                <View style={s.widgetHeaderText}>
                  <Text style={s.widgetName}>Price Alert Widget</Text>
                  <Text style={s.widgetDesc}>Monitor active price alerts</Text>
                </View>
                <Switch
                  value={widgets.priceAlerts}
                  onValueChange={() => toggleWidget('priceAlerts')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={widgets.priceAlerts ? Colors.primary : Colors.white}
                />
              </View>
              <View style={s.previewSection}>
                <View style={s.previewCard}>
                  <View style={s.previewRow}>
                    <View style={[s.previewIconSmall, { backgroundColor: Colors.warningLight }]}>
                      <Icon name="alert-circle" size={14} color={Colors.warning} />
                    </View>
                    <View>
                      <Text style={s.previewLabel}>Active Alerts</Text>
                      <Text style={s.previewValue}>3 alerts</Text>
                    </View>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={s.addBtn} activeOpacity={0.7}>
                <Icon name="add" size={16} color={Colors.white} />
                <Text style={s.addBtnText}>Add to Home Screen</Text>
              </TouchableOpacity>
            </View>

            <View style={s.widgetCard}>
              <View style={s.widgetHeader}>
                <View style={[s.widgetIconWrap, { backgroundColor: SemanticColors.rideLight }]}>
                  <Icon name="car" size={20} color={SemanticColors.ride} />
                </View>
                <View style={s.widgetHeaderText}>
                  <Text style={s.widgetName}>Ride Widget</Text>
                  <Text style={s.widgetDesc}>Quick ride booking access</Text>
                </View>
                <Switch
                  value={widgets.ride}
                  onValueChange={() => toggleWidget('ride')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={widgets.ride ? Colors.primary : Colors.white}
                />
              </View>
              <View style={s.previewSection}>
                <View style={s.previewCard}>
                  <View style={s.ridePreview}>
                    <Icon name="car" size={22} color={SemanticColors.ride} />
                    <Text style={s.ridePreviewText}>Book a Ride</Text>
                    <Icon name="chevron-forward" size={14} color={Colors.textTertiary} />
                  </View>
                </View>
              </View>
              <TouchableOpacity style={s.addBtn} activeOpacity={0.7}>
                <Icon name="add" size={16} color={Colors.white} />
                <Text style={s.addBtnText}>Add to Home Screen</Text>
              </TouchableOpacity>
            </View>

            <View style={s.widgetCard}>
              <View style={s.widgetHeader}>
                <View style={[s.widgetIconWrap, { backgroundColor: Colors.primarySurface }]}>
                  <Icon name="grid" size={20} color={Colors.primary} />
                </View>
                <View style={s.widgetHeaderText}>
                  <Text style={s.widgetName}>Quick Actions Widget</Text>
                  <Text style={s.widgetDesc}>Grid of mode shortcuts</Text>
                </View>
                <Switch
                  value={widgets.quickActions}
                  onValueChange={() => toggleWidget('quickActions')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={widgets.quickActions ? Colors.primary : Colors.white}
                />
              </View>
              <View style={s.previewSection}>
                <View style={s.previewCard}>
                  <View style={s.actionsGrid}>
                    {quickActions.map((action) => (
                      <View key={action.label} style={s.actionItem}>
                        <View style={[s.actionIconWrap, { backgroundColor: action.bg }]}>
                          <Icon name={action.icon} size={14} color={action.color} />
                        </View>
                        <Text style={s.actionLabel}>{action.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
              <TouchableOpacity style={s.addBtn} activeOpacity={0.7}>
                <Icon name="add" size={16} color={Colors.white} />
                <Text style={s.addBtnText}>Add to Home Screen</Text>
              </TouchableOpacity>
            </View>

            <View style={s.widgetCard}>
              <View style={s.widgetHeader}>
                <View style={[s.widgetIconWrap, { backgroundColor: Colors.successLight }]}>
                  <Icon
                    name="truck-delivery"
                    size={20}
                    color={Colors.success}
                    family="material-community"
                  />
                </View>
                <View style={s.widgetHeaderText}>
                  <Text style={s.widgetName}>Delivery Tracker Widget</Text>
                  <Text style={s.widgetDesc}>Track active deliveries</Text>
                </View>
                <Switch
                  value={widgets.deliveryTracker}
                  onValueChange={() => toggleWidget('deliveryTracker')}
                  trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
                  thumbColor={widgets.deliveryTracker ? Colors.primary : Colors.white}
                />
              </View>
              <View style={s.previewSection}>
                <View style={s.previewCard}>
                  <View style={s.deliveryRow}>
                    <View style={s.deliveryLeft}>
                      <View style={[s.previewIconSmall, { backgroundColor: Colors.successLight }]}>
                        <Icon
                          name="truck-delivery"
                          size={14}
                          color={Colors.success}
                          family="material-community"
                        />
                      </View>
                      <View>
                        <Text style={s.previewLabel}>Active Delivery</Text>
                        <Text style={s.previewSubtext}>Order #8472</Text>
                      </View>
                    </View>
                    <View style={s.etaBadge}>
                      <Text style={s.etaText}>ETA 15 min</Text>
                    </View>
                  </View>
                </View>
              </View>
              <TouchableOpacity style={s.addBtn} activeOpacity={0.7}>
                <Icon name="add" size={16} color={Colors.white} />
                <Text style={s.addBtnText}>Add to Home Screen</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>MANAGE WIDGETS</Text>
            <View style={s.manageCard}>
              <View style={s.manageHeader}>
                <Icon name="information-circle" size={20} color={Colors.textSecondary} />
                <Text style={s.manageTitle}>Home Screen Widgets</Text>
              </View>
              <Text style={s.manageText}>
                Enabled widgets appear on your home screen for quick access. Long press on your home
                screen to rearrange or remove widgets. You can also add widgets from the widget
                gallery.
              </Text>
              <View style={s.manageStats}>
                <View style={s.manageStatItem}>
                  <Text style={s.manageStatValue}>
                    {Object.values(widgets).filter(Boolean).length}
                  </Text>
                  <Text style={s.manageStatLabel}>Active</Text>
                </View>
                <View style={s.manageStatDivider} />
                <View style={s.manageStatItem}>
                  <Text style={s.manageStatValue}>
                    {Object.keys(widgets).length - Object.values(widgets).filter(Boolean).length}
                  </Text>
                  <Text style={s.manageStatLabel}>Hidden</Text>
                </View>
                <View style={s.manageStatDivider} />
                <View style={s.manageStatItem}>
                  <Text style={s.manageStatValue}>{Object.keys(widgets).length}</Text>
                  <Text style={s.manageStatLabel}>Total</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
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
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.infoLight,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.infoMuted,
  },
  infoBannerText: {
    ...Typography.subhead,
    color: Colors.info,
    flex: 1,
  },

  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.l,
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

  widgetCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  widgetIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetHeaderText: {
    flex: 1,
  },
  widgetName: {
    ...Typography.label,
    fontSize: 15,
  },
  widgetDesc: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },

  previewSection: {
    marginTop: Spacing.m,
    padding: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
  },
  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    ...Shadow.xs,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  previewIconSmall: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewLabel: {
    ...Typography.caption1,
    fontSize: 10,
    color: Colors.textTertiary,
  },
  previewValue: {
    ...Typography.headline,
    fontSize: 15,
    marginTop: Spacing.xxxs,
  },
  previewSubtext: {
    ...Typography.caption1,
    fontSize: 10,
    marginTop: Spacing.xxxs,
  },
  previewBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.s,
    alignSelf: 'flex-start',
    marginTop: Spacing.s,
  },
  previewBtnText: {
    ...Typography.caption1,
    fontSize: 10,
    fontWeight: '600',
    color: Colors.white,
  },

  orderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  orderIcon: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderName: {
    ...Typography.caption1,
    fontSize: 11,
    color: Colors.textPrimary,
    flex: 1,
  },
  orderStatus: {
    ...Typography.caption1,
    fontSize: 10,
    fontWeight: '600',
  },
  orderDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },

  ridePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  ridePreviewText: {
    ...Typography.label,
    fontSize: 13,
    flex: 1,
  },

  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  actionItem: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surfaceSecondary,
    padding: Spacing.s,
    borderRadius: BorderRadius.s,
  },
  actionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    ...Typography.caption1,
    fontSize: 11,
    fontWeight: '500',
    color: Colors.textPrimary,
  },

  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deliveryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    flex: 1,
  },
  etaBadge: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
  },
  etaText: {
    ...Typography.caption1,
    fontSize: 10,
    fontWeight: '600',
    color: Colors.success,
  },

  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.m,
    gap: Spacing.xs,
    minHeight: 44,
  },
  addBtnText: {
    ...Typography.subhead,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },

  manageCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  manageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  manageTitle: {
    ...Typography.label,
    fontSize: 15,
  },
  manageText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.m,
  },
  manageStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
  },
  manageStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  manageStatValue: {
    ...Typography.headline,
    fontSize: 20,
  },
  manageStatLabel: {
    ...Typography.caption1,
    fontSize: 11,
    marginTop: Spacing.xxxs,
  },
  manageStatDivider: {
    width: StyleSheet.hairlineWidth,
    height: 32,
    backgroundColor: Colors.border,
  },
});

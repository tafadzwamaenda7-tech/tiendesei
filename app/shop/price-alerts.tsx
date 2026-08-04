import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { Toast } from '../../src/components/Toast';
import { useSafeBack } from '../../src/utils/navigation';
import { haptics } from '../../src/utils/haptics';

type TabType = 'active' | 'triggered' | 'history';

const ACTIVE_ALERTS = [
  {
    id: 'a1',
    name: 'iPhone 15 Pro',
    currentPrice: 899,
    targetPrice: 800,
    shop: 'OK Zimbabwe',
    image: null,
    createdAt: '3 days ago',
    priceHistory: [899, 920, 899, 880, 899],
    autoBuy: false,
  },
  {
    id: 'a2',
    name: 'Samsung Galaxy S24',
    currentPrice: 650,
    targetPrice: 600,
    shop: 'Electrosales',
    image: null,
    createdAt: '1 week ago',
    priceHistory: [700, 680, 650, 650, 650],
    autoBuy: true,
  },
  {
    id: 'a3',
    name: 'Sony WH-1000XM5',
    currentPrice: 350,
    targetPrice: 280,
    shop: 'OK Zimbabwe',
    image: null,
    createdAt: '2 weeks ago',
    priceHistory: [380, 360, 350, 350, 350],
    autoBuy: false,
  },
];

const TRIGGERED_ALERTS = [
  {
    id: 't1',
    name: 'Nike Air Max 90',
    currentPrice: 120,
    targetPrice: 150,
    shop: 'P2P Seller John',
    triggeredAt: '2 hours ago',
    savedAmount: 30,
  },
];

const ALERT_HISTORY = [
  {
    id: 'h1',
    name: 'MacBook Air M3',
    finalPrice: 1100,
    targetPrice: 1000,
    shop: 'OK Zimbabwe',
    completedAt: '1 month ago',
    status: 'expired',
  },
  {
    id: 'h2',
    name: 'iPad Pro 12.9"',
    finalPrice: 900,
    targetPrice: 850,
    shop: 'Electrosales',
    completedAt: '2 weeks ago',
    status: 'purchased',
  },
];

function MiniChart({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <View style={miniChartStyles.container}>
      <View style={miniChartStyles.chart}>
        {data.map((value, index) => {
          const normalizedY = (value - min) / range;
          const height = normalizedY * 24 + 4;
          return (
            <View key={index} style={miniChartStyles.barWrapper}>
              <View
                style={[
                  miniChartStyles.bar,
                  {
                    backgroundColor: color,
                    height,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const miniChartStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 32,
    gap: 3,
  },
  barWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 32,
  },
  bar: {
    width: 6,
    borderRadius: 3,
  },
});

function SummaryCard() {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryColumn}>
        <Text style={styles.summaryLabel}>Active Alerts</Text>
        <Text style={styles.summaryValue}>{ACTIVE_ALERTS.length}</Text>
      </View>
      <View style={styles.summaryDivider} />
      <View style={styles.summaryColumn}>
        <Text style={styles.summaryLabel}>Potential Savings</Text>
        <Text style={[styles.summaryValue, { color: Colors.success }]}>$150</Text>
      </View>
    </View>
  );
}

function TabBar({
  activeTab,
  onTabChange,
}: {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}) {
  const tabs: { key: TabType; label: string }[] = [
    { key: 'active', label: 'Active' },
    { key: 'triggered', label: 'Triggered' },
    { key: 'history', label: 'History' },
  ];

  return (
    <View style={styles.tabBar}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tabItem, isActive && styles.tabItemActive]}
            onPress={() => onTabChange(tab.key)}
          >
            <Text
              style={[styles.tabText, isActive ? styles.tabTextActive : styles.tabTextInactive]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function ActiveAlertCard({
  alert,
  onToggleAutoBuy,
  onDelete,
}: {
  alert: (typeof ACTIVE_ALERTS)[0];
  onToggleAutoBuy: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const isTargetReached = alert.currentPrice <= alert.targetPrice;
  const progress = Math.min(alert.targetPrice / alert.currentPrice, 1);
  const chartColor = isTargetReached
    ? Colors.success
    : alert.currentPrice < alert.priceHistory[0]
      ? Colors.success
      : Colors.error;

  return (
    <View style={styles.alertCard}>
      <View style={styles.alertCardHeader}>
        <View style={styles.alertCardLeft}>
          <Text style={styles.alertName}>{alert.name}</Text>
          <Text style={styles.alertShop}>{alert.shop}</Text>
          <Text style={styles.alertDate}>{alert.createdAt}</Text>
        </View>
        <View style={styles.alertCardRight}>
          <Text style={styles.alertCurrentPrice}>${alert.currentPrice}</Text>
          <Text
            style={[
              styles.alertTargetPrice,
              { color: isTargetReached ? Colors.success : Colors.textTertiary },
            ]}
          >
            Target: ${alert.targetPrice}
          </Text>
          <MiniChart data={alert.priceHistory} color={chartColor} />
        </View>
      </View>

      <View style={styles.progressBarTrack}>
        <View
          style={[
            styles.progressBarFill,
            {
              width: `${progress * 100}%`,
              backgroundColor: isTargetReached ? Colors.success : Colors.primary,
            },
          ]}
        />
      </View>

      {isTargetReached && (
        <View style={styles.targetReachedBanner}>
          <View style={styles.targetReachedLeft}>
            <Icon name="checkmark-circle" size={16} color={Colors.success} />
            <Text style={styles.targetReachedText}>Target reached!</Text>
          </View>
          <TouchableOpacity style={styles.buyNowButton}>
            <Text style={styles.buyNowText}>Buy Now</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.alertCardFooter}>
        <View style={styles.autoBuyRow}>
          <Text style={styles.autoBuyLabel}>Auto-Buy</Text>
          <Switch
            value={alert.autoBuy}
            onValueChange={() => onToggleAutoBuy(alert.id)}
            trackColor={{ false: Colors.border, true: Colors.successMuted }}
            thumbColor={alert.autoBuy ? Colors.success : Colors.textTertiary}
          />
        </View>
        <View style={styles.footerActions}>
          <TouchableOpacity style={styles.footerButton}>
            <Icon name="create" size={14} color={Colors.textSecondary} />
            <Text style={styles.footerButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.footerButton} onPress={() => onDelete(alert.id)}>
            <Icon name="trash" size={14} color={Colors.error} />
            <Text style={[styles.footerButtonText, { color: Colors.error }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function TriggeredAlertCard({ alert }: { alert: (typeof TRIGGERED_ALERTS)[0] }) {
  return (
    <View style={styles.triggeredCard}>
      <View style={styles.triggeredLeftBorder} />
      <View style={styles.triggeredCardContent}>
        <Text style={styles.alertName}>{alert.name}</Text>
        <Text style={styles.triggeredPrice}>Price dropped to ${alert.currentPrice}</Text>
        <View style={styles.saveBadge}>
          <Text style={styles.saveBadgeText}>You save ${alert.savedAmount}</Text>
        </View>
        <Text style={styles.triggeredMeta}>
          {alert.shop} · {alert.triggeredAt}
        </Text>
        <View style={styles.triggeredActions}>
          <TouchableOpacity style={styles.buyNowButton}>
            <Text style={styles.buyNowText}>Buy Now</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.setNewAlertButton}>
            <Text style={styles.setNewAlertText}>Set New Alert</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function HistoryCard({ alert }: { alert: (typeof ALERT_HISTORY)[0] }) {
  return (
    <View style={styles.historyCard}>
      <View style={styles.historyCardContent}>
        <View style={styles.historyCardLeft}>
          <Text style={styles.alertName}>{alert.name}</Text>
          <Text style={styles.alertShop}>{alert.shop}</Text>
          <Text style={styles.alertDate}>{alert.completedAt}</Text>
        </View>
        <View style={styles.historyCardRight}>
          <Text style={styles.historyPrice}>${alert.finalPrice}</Text>
          <View
            style={[
              styles.statusBadge,
              alert.status === 'purchased' ? styles.statusPurchased : styles.statusExpired,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: alert.status === 'purchased' ? Colors.success : Colors.textTertiary },
              ]}
            >
              {alert.status === 'purchased' ? 'Purchased' : 'Expired'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export default function PriceAlertsScreen() {
  const [loading, setLoading] = useState(true);
  const goBack = useSafeBack();
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [alerts, setAlerts] = useState(ACTIVE_ALERTS);

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
  };

  const handleToggleAutoBuy = (id: string) => {
    setAlerts((prev) =>
      prev.map((alert) => (alert.id === id ? { ...alert, autoBuy: !alert.autoBuy } : alert))
    );
    const alert = alerts.find((a) => a.id === id);
    showToast(alert?.autoBuy ? 'Auto-buy disabled' : 'Auto-buy enabled');
  };

  const handleDelete = (id: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
    showToast('Alert deleted');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'active':
        return (
          <View>
            {alerts.map((alert) => (
              <ActiveAlertCard
                key={alert.id}
                alert={alert}
                onToggleAutoBuy={handleToggleAutoBuy}
                onDelete={handleDelete}
              />
            ))}
          </View>
        );
      case 'triggered':
        return (
          <View>
            {TRIGGERED_ALERTS.map((alert) => (
              <TriggeredAlertCard key={alert.id} alert={alert} />
            ))}
          </View>
        );
      case 'history':
        return (
          <View>
            {ALERT_HISTORY.map((alert) => (
              <HistoryCard key={alert.id} alert={alert} />
            ))}
          </View>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <SkeletonLoader width={44} height={44} borderRadius={12} />
          <SkeletonLoader width={120} height={22} />
          <View style={styles.headerPlaceholder} />
        </View>
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.scrollContent}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryColumn}>
                <SkeletonLoader width={60} height={14} />
                <SkeletonLoader width={30} height={28} style={{ marginTop: 4 }} />
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryColumn}>
                <SkeletonLoader width={80} height={14} />
                <SkeletonLoader width={50} height={28} style={{ marginTop: 4 }} />
              </View>
            </View>
            <View style={styles.tabBar}>
              {[1, 2, 3].map((i) => (
                <View key={i} style={[styles.tabItem, i === 1 && styles.tabItemActive]}>
                  <SkeletonLoader width={50} height={16} />
                </View>
              ))}
            </View>
            {[1, 2, 3].map((i) => (
              <View key={i} style={styles.alertCard}>
                <View style={styles.alertCardHeader}>
                  <View style={{ flex: 1, gap: 4 }}>
                    <SkeletonLoader width="60%" height={16} />
                    <SkeletonLoader width="40%" height={12} />
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <SkeletonLoader width={60} height={18} />
                    <SkeletonLoader width={50} height={12} />
                  </View>
                </View>
                <SkeletonLoader
                  width="100%"
                  height={4}
                  borderRadius={2}
                  style={{ marginTop: 12 }}
                />
                <View style={styles.alertCardFooter}>
                  <SkeletonLoader width={80} height={16} />
                  <View style={{ flexDirection: 'row', gap: 16 }}>
                    <SkeletonLoader width={40} height={14} />
                    <SkeletonLoader width={40} height={14} />
                  </View>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
        <SkeletonLoader
          width={56}
          height={56}
          borderRadius={28}
          style={{ position: 'absolute', bottom: 24, right: 24 }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => goBack('/shop')}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Price Alerts</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.scrollContent}>
          <SummaryCard />
          <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
          {renderContent()}
          <View style={{ height: 80 }} />
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          haptics.notification('success');
          showToast('Price alert created successfully');
        }}
      >
        <Icon name="add" size={28} color={Colors.white} />
      </TouchableOpacity>

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type="success"
      />
    </View>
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
    paddingHorizontal: Spacing.l,
    paddingTop: 56,
    paddingBottom: Spacing.m,
    backgroundColor: Colors.surface,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
  },
  headerPlaceholder: {
    width: 44,
    height: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  summaryColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xxs,
  },
  summaryLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxs,
  },
  summaryValue: {
    ...Typography.title1,
    color: Colors.primary,
  },
  tabBar: {
    flexDirection: 'row',
    marginBottom: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.m,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    ...Typography.subhead,
  },
  tabTextActive: {
    fontWeight: '700',
    color: Colors.primary,
  },
  tabTextInactive: {
    color: Colors.textTertiary,
  },
  alertCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  alertCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alertCardLeft: {
    flex: 1,
    marginRight: Spacing.m,
  },
  alertCardRight: {
    alignItems: 'flex-end',
  },
  alertName: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  alertShop: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  alertDate: {
    ...Typography.caption2,
    marginTop: Spacing.xxxs,
  },
  alertCurrentPrice: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  alertTargetPrice: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 2,
    marginTop: Spacing.m,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  targetReachedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.s,
    padding: Spacing.s,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.successMuted,
  },
  targetReachedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  targetReachedText: {
    ...Typography.subhead,
    color: Colors.success,
    fontWeight: '600',
  },
  buyNowButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
  },
  buyNowText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '600',
  },
  alertCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  autoBuyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  autoBuyLabel: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  footerActions: {
    flexDirection: 'row',
    gap: Spacing.m,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  footerButtonText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  triggeredCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  triggeredLeftBorder: {
    width: 4,
    backgroundColor: Colors.success,
  },
  triggeredCardContent: {
    flex: 1,
    padding: Spacing.l,
  },
  triggeredPrice: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.success,
    marginTop: Spacing.xs,
  },
  saveBadge: {
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    alignSelf: 'flex-start',
    marginTop: Spacing.s,
  },
  saveBadgeText: {
    ...Typography.caption1,
    color: Colors.white,
    fontWeight: '600',
  },
  triggeredMeta: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
  triggeredActions: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  setNewAlertButton: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  setNewAlertText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  historyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    opacity: 0.7,
  },
  historyCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  historyCardLeft: {
    flex: 1,
    marginRight: Spacing.m,
  },
  historyCardRight: {
    alignItems: 'flex-end',
  },
  historyPrice: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  statusBadge: {
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    marginTop: Spacing.xs,
  },
  statusPurchased: {
    backgroundColor: Colors.successLight,
  },
  statusExpired: {
    backgroundColor: Colors.surfaceSecondary,
  },
  statusText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },
});

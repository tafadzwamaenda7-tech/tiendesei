import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Spacing } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { Toast } from '../../../src/components/Toast';
import { useApp } from '../../../src/store/AppContext';
import {
  OwnerHeader,
  MODE_COLOR,
  RIDE_STATUS_LABEL,
  parseAmount,
  formatRelative,
  localDateKey,
  s,
} from './_shared';

interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: string;
  color: string;
  ts: number;
}

export default function OwnerOverviewScreen() {
  const router = useRouter();
  const {
    orderHistory,
    errandsTasks,
    activeRide,
    attendance,
    shifts,
    ownerWallet,
    syncQueue,
    flushSyncTier,
  } = useApp();
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const openOrders = orderHistory.filter(
    (o) => o.status === 'pending' || o.status === 'processing'
  ).length;
  const liveRides =
    activeRide && activeRide.status !== 'completed' && activeRide.status !== 'canceled' ? 1 : 0;
  const postedErrands = errandsTasks.filter((t) => t.status === 'posted').length;
  const activeErrands = errandsTasks.filter(
    (t) => t.status !== 'posted' && t.status !== 'completed' && t.status !== 'cancelled'
  ).length;
  const todayKey = localDateKey(new Date());
  const clockedInWorkers = new Set(
    attendance.filter((a) => a.date === todayKey && !a.clockOutAt).map((a) => a.workerId)
  ).size;
  const completedRevenue = orderHistory
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + parseAmount(o.amount), 0);

  const rideStatusLabel = activeRide
    ? RIDE_STATUS_LABEL[activeRide.status] || activeRide.status
    : 'No active ride';

  const activity: ActivityItem[] = [
    ...orderHistory.map((o) => ({
      id: `ord-${o.id}`,
      title: o.title,
      subtitle: `${o.mode === 'eat' ? 'Food' : o.mode === 'ride' ? 'Ride' : o.mode === 'shop' ? 'Shop' : 'Errand'} order · ${o.status}`,
      time: formatRelative(o.placedAt),
      icon:
        o.mode === 'eat'
          ? 'restaurant'
          : o.mode === 'ride'
            ? 'car'
            : o.mode === 'shop'
              ? 'bag-handle'
              : 'construct',
      color: MODE_COLOR[o.mode],
      ts: new Date(o.placedAt).getTime(),
    })),
    ...errandsTasks.map((t) => ({
      id: `task-${t.id}`,
      title: t.title,
      subtitle: `Errand · ${t.status}`,
      time: formatRelative(t.updatedAt),
      icon: 'construct',
      color: SemanticColors.errands,
      ts: new Date(t.updatedAt).getTime(),
    })),
    ...attendance.map((a) => ({
      id: `atn-${a.id}`,
      title: a.workerName,
      subtitle: a.clockOutAt ? 'Clocked out' : 'Clocked in',
      time: formatRelative(a.clockOutAt ?? a.clockInAt),
      icon: a.clockOutAt ? 'log-out' : 'log-in',
      color: Colors.info,
      ts: new Date(a.clockOutAt ?? a.clockInAt).getTime(),
    })),
  ].sort((a, b) => b.ts - a.ts);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={120} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonLoader height={120} borderRadius={16} style={{ marginBottom: Spacing.m }} />
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.m }}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
          {[1, 2, 3].map((i) => (
            <SkeletonLoader
              key={i}
              height={64}
              borderRadius={12}
              style={{ marginBottom: Spacing.s }}
            />
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const stats = [
    {
      label: 'Open Orders',
      value: String(openOrders),
      icon: 'receipt-outline',
      color: SemanticColors.eat,
    },
    { label: 'Live Rides', value: String(liveRides), icon: 'car', color: SemanticColors.ride },
    {
      label: 'Errands Active',
      value: String(activeErrands + postedErrands),
      icon: 'construct',
      color: SemanticColors.errands,
    },
    { label: 'Workers In', value: String(clockedInWorkers), icon: 'people', color: Colors.info },
  ];

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <OwnerHeader title="Owner Dashboard" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.liveCard}>
          <View style={s.liveTop}>
            <View style={s.liveBadge}>
              <View style={s.liveDot} />
              <Text style={s.liveBadgeText}>Live Operations</Text>
            </View>
            <Icon name="analytics" size={20} color={Colors.primary} />
          </View>
          <View style={s.liveRow}>
            <View style={s.liveIconWrap}>
              <Icon name="car" size={22} color={SemanticColors.ride} />
            </View>
            <View style={s.liveInfo}>
              <Text style={s.liveLabel}>Ride</Text>
              <Text style={s.liveValue}>{rideStatusLabel}</Text>
            </View>
            {activeRide && (
              <Text style={s.liveMeta}>
                {activeRide.pickup} → {activeRide.dropoff}
              </Text>
            )}
          </View>
          <View style={s.liveRow}>
            <View style={s.liveIconWrap}>
              <Icon name="people" size={22} color={Colors.info} />
            </View>
            <View style={s.liveInfo}>
              <Text style={s.liveLabel}>Workers</Text>
              <Text style={s.liveValue}>
                {clockedInWorkers} clocked in ·{' '}
                {shifts.filter((sh) => sh.status === 'confirmed').length} confirmed shifts
              </Text>
            </View>
          </View>
          <View style={s.liveRow}>
            <View style={s.liveIconWrap}>
              <Icon name="sync" size={22} color={Colors.primary} />
            </View>
            <View style={s.liveInfo}>
              <Text style={s.liveLabel}>Sync Engine</Text>
              <Text style={s.liveValue}>
                {syncQueue.filter((e) => !e.synced).length} pending · critical real-time / batch 15s
                / queued 30s
              </Text>
            </View>
            {syncQueue.some((e) => !e.synced) && (
              <TouchableOpacity
                style={s.syncFlush}
                onPress={() => {
                  flushSyncTier('batch');
                  showToast('Batch events flushed', 'info');
                }}
              >
                <Text style={s.syncFlushText}>Flush</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={s.statsRow}>
          {stats.map((st) => (
            <View key={st.label} style={s.statCard}>
              <View style={[s.statIconWrap, { backgroundColor: st.color + '18' }]}>
                <Icon name={st.icon} size={18} color={st.color} />
              </View>
              <Text style={s.statVal}>{st.value}</Text>
              <Text style={s.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>

        <View style={s.revenueCard}>
          <View>
            <Text style={s.revenueLabel}>Completed Orders Value</Text>
            <Text style={s.revenueVal}>${completedRevenue.toFixed(2)}</Text>
          </View>
          <View style={s.revenueRight}>
            <Text style={s.revenueCount}>
              {orderHistory.filter((o) => o.status === 'completed').length} completed
            </Text>
            <TouchableOpacity
              style={s.manageBtn}
              onPress={() => router.push('/provider')}
              activeOpacity={0.7}
            >
              <Text style={s.manageText}>Open Dashboards</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.walletCard}>
          <View style={s.walletHeader}>
            <View>
              <Text style={s.revenueLabel}>Business Wallet</Text>
              <Text style={s.revenueVal}>${ownerWallet.usd.toFixed(2)}</Text>
            </View>
            <View style={s.walletIconWrap}>
              <Icon name="wallet" size={20} color={Colors.success} />
            </View>
          </View>
          <Text style={s.walletSubtext}>
            Released escrow settles here before worker payouts. You control disbursement.
          </Text>
        </View>

        <Text style={s.sectionTitle}>Recent Activity</Text>
        {activity.length === 0 ? (
          <View style={s.emptyState}>
            <Icon name="time-outline" size={40} color={Colors.textTertiary} />
            <Text style={s.emptyText}>No activity yet</Text>
          </View>
        ) : (
          activity.slice(0, 10).map((item) => (
            <View key={item.id} style={s.activityCard}>
              <View style={[s.activityIcon, { backgroundColor: item.color + '18' }]}>
                <Icon name={item.icon} size={18} color={item.color} />
              </View>
              <View style={s.activityInfo}>
                <Text style={s.activityTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={s.activitySubtitle} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </View>
              <Text style={s.activityTime}>{item.time}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

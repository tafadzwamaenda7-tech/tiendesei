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
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const CACHED_ITEMS = [
  { key: 'products', label: 'Products', lastSync: '2 min ago', icon: 'cube-outline' },
  { key: 'cart', label: 'Cart', lastSync: '5 min ago', icon: 'cart-outline' },
  { key: 'orders', label: 'Orders', lastSync: '1 hr ago', icon: 'receipt-outline' },
];

const PENDING_ACTIONS = [
  { id: '1', label: 'Add Chicken Wings to cart', time: '30s ago' },
  { id: '2', label: 'Update quantity: Chips x2', time: '1 min ago' },
];

export default function OfflineDemoScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [simulateOffline, setSimulateOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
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

  const isOnline = !simulateOffline;

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Offline Mode</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={[s.statusBanner, isOnline ? s.statusOnline : s.statusOffline]}>
          <Icon name={isOnline ? 'wifi' : 'wifi-outline'} size={20} color={Colors.white} />
          <Text style={s.statusText}>{isOnline ? 'You are online' : 'You are offline'}</Text>
        </View>

        <View style={s.card}>
          <View style={s.cardHeader}>
            <Text style={s.cardTitle}>Simulate Offline</Text>
            <Switch
              value={simulateOffline}
              onValueChange={setSimulateOffline}
              trackColor={{ false: Colors.border, true: Colors.primary + '50' }}
              thumbColor={simulateOffline ? Colors.primary : Colors.textTertiary}
            />
          </View>
          <Text style={s.cardDesc}>Toggle to see how the app behaves without internet</Text>
        </View>

        <Text style={s.sectionTitle}>Cached Data</Text>
        {CACHED_ITEMS.map((item) => (
          <View key={item.key} style={s.cacheItem}>
            <View style={s.cacheIcon}>
              <Icon name={item.icon} size={18} color={Colors.primary} />
            </View>
            <View style={s.cacheInfo}>
              <Text style={s.cacheLabel}>{item.label}</Text>
              <Text style={s.cacheSync}>Last synced: {item.lastSync}</Text>
            </View>
            <View style={[s.cacheDot, isOnline ? s.dotGreen : s.dotRed]} />
          </View>
        ))}

        <TouchableOpacity
          style={[s.syncBtn, syncing && s.syncBtnDisabled]}
          onPress={handleSync}
          disabled={syncing || !isOnline}
          activeOpacity={0.85}
        >
          <Icon
            name={syncing ? 'sync-outline' : 'cloud-upload-outline'}
            size={18}
            color={Colors.white}
          />
          <Text style={s.syncBtnText}>{syncing ? 'Syncing...' : 'Sync Now'}</Text>
        </TouchableOpacity>

        <Text style={s.sectionTitle}>Pending Actions ({PENDING_ACTIONS.length})</Text>
        {PENDING_ACTIONS.map((action) => (
          <View key={action.id} style={s.pendingItem}>
            <View style={s.pendingDot} />
            <View style={s.pendingInfo}>
              <Text style={s.pendingLabel}>{action.label}</Text>
              <Text style={s.pendingTime}>{action.time}</Text>
            </View>
          </View>
        ))}

        <View style={s.infoCard}>
          <Icon name="information-circle-outline" size={20} color={Colors.info} />
          <View style={{ flex: 1, marginLeft: Spacing.s }}>
            <Text style={s.infoTitle}>Offline Capabilities</Text>
            <Text style={s.infoText}>
              Browse cached products, manage your cart, and view order history. Changes will sync
              automatically when you reconnect.
            </Text>
          </View>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  headerTitle: { ...Typography.headline },
  scroll: { flex: 1, paddingHorizontal: Spacing.m },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    gap: Spacing.s,
  },
  statusOnline: { backgroundColor: Colors.success },
  statusOffline: { backgroundColor: Colors.error },
  statusText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadow.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  cardTitle: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  cardDesc: { ...Typography.caption1, color: Colors.textTertiary },
  sectionTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
    marginTop: Spacing.s,
  },
  cacheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  cacheIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  cacheInfo: { flex: 1 },
  cacheLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  cacheSync: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  cacheDot: { width: 8, height: 8, borderRadius: 4 },
  dotGreen: { backgroundColor: Colors.success },
  dotRed: { backgroundColor: Colors.error },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.s,
    paddingVertical: Spacing.m,
    marginBottom: Spacing.m,
    gap: Spacing.s,
  },
  syncBtnDisabled: { opacity: 0.6 },
  syncBtnText: { ...Typography.buttonPrimary },
  pendingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  pendingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.warning,
    marginRight: Spacing.ms,
  },
  pendingInfo: { flex: 1 },
  pendingLabel: { ...Typography.subhead, color: Colors.textPrimary },
  pendingTime: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.info + '10',
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    marginTop: Spacing.s,
    borderLeftWidth: 3,
    borderLeftColor: Colors.info,
  },
  infoTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  infoText: { ...Typography.caption1, color: Colors.textSecondary, lineHeight: 18 },
});

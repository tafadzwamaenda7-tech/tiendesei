import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const NOTIFICATION_ICON_MAP: Record<string, { icon: string; color: string }> = {
  ride: { icon: 'car', color: SemanticColors.ride },
  shop: { icon: 'bag-handle', color: SemanticColors.shop },
  bill: { icon: 'receipt', color: Colors.warning },
  wallet: { icon: 'wallet', color: Colors.primary },
  food: { icon: 'restaurant', color: SemanticColors.eat },
  default: { icon: 'notifications', color: Colors.textTertiary },
};

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  timestamp: string;
  group: 'Today' | 'Yesterday' | 'Older';
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Ride Confirmed',
    body: 'Tinashe M. is on his way to pick you up.',
    type: 'ride',
    read: false,
    timestamp: '2 min ago',
    group: 'Today',
  },
  {
    id: 'n2',
    title: 'Order Shipped',
    body: 'Your iPhone 15 Pro has been shipped.',
    type: 'shop',
    read: false,
    timestamp: '15 min ago',
    group: 'Today',
  },
  {
    id: 'n3',
    title: 'Bill Reminder',
    body: 'ZESA bill of $20.00 is due in 2 days.',
    type: 'bill',
    read: false,
    timestamp: '1 hr ago',
    group: 'Today',
  },
  {
    id: 'n4',
    title: 'Payment Received',
    body: 'You received $58.00 from Tinashe (UK).',
    type: 'wallet',
    read: true,
    timestamp: '3 hrs ago',
    group: 'Yesterday',
  },
  {
    id: 'n5',
    title: 'New Promotion',
    body: '20% off your next ride. Use code SAVE20.',
    type: 'ride',
    read: true,
    timestamp: 'Yesterday',
    group: 'Yesterday',
  },
  {
    id: 'n6',
    title: 'Wallet Top-Up',
    body: 'Your EcoCash top-up of $25.00 was successful.',
    type: 'wallet',
    read: true,
    timestamp: '2 days ago',
    group: 'Older',
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const groups = ['Today', 'Yesterday', 'Older'] as const;

  const grouped = groups.reduce(
    (acc, group) => {
      const items = notifications.filter((n) => n.group === group);
      if (items.length > 0) acc.push({ group, items });
      return acc;
    },
    [] as { group: string; items: NotificationItem[] }[]
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader width="40%" height={24} />
            <SkeletonLoader width={80} height={24} borderRadius={4} />
          </View>
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonLoader key={i} height={72} style={{ marginTop: 8, borderRadius: 8 }} />
          ))}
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
          <Text style={s.headerTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <TouchableOpacity style={s.markReadBtn} onPress={handleMarkAllRead} activeOpacity={0.7}>
              <Text style={s.markReadText}>Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {notifications.length === 0 ? (
            <View style={s.emptyState}>
              <View style={s.emptyIconWrap}>
                <Icon name="notifications" size={44} color={Colors.textTertiary} />
              </View>
              <Text style={s.emptyTitle}>No notifications</Text>
              <Text style={s.emptySubtitle}>
                You are all caught up. New notifications will appear here.
              </Text>
            </View>
          ) : (
            grouped.map(({ group, items }) => (
              <View key={group} style={s.groupSection}>
                <Text style={s.groupLabel}>{group}</Text>
                {items.map((notification) => {
                  const cat =
                    NOTIFICATION_ICON_MAP[notification.type] || NOTIFICATION_ICON_MAP.default;
                  return (
                    <TouchableOpacity
                      key={notification.id}
                      style={[s.notificationCard, !notification.read && s.notificationUnread]}
                      onPress={() => {
                        setNotifications((prev) =>
                          prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
                        );
                      }}
                      activeOpacity={0.7}
                    >
                      {!notification.read && <View style={s.unreadBorder} />}
                      <View style={[s.notifIcon, { backgroundColor: cat.color + '15' }]}>
                        <Icon name={cat.icon} size={20} color={cat.color} />
                      </View>
                      <View style={s.notifContent}>
                        <View style={s.notifHeader}>
                          <Text
                            style={[s.notifTitle, !notification.read && s.notifTitleUnread]}
                            numberOfLines={1}
                          >
                            {notification.title}
                          </Text>
                          {!notification.read && <View style={s.unreadDot} />}
                        </View>
                        <Text style={s.notifBody} numberOfLines={2}>
                          {notification.body}
                        </Text>
                        <Text style={s.notifTime}>{notification.timestamp}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))
          )}

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  headerTitle: {
    ...Typography.headline,
    flex: 1,
  },
  markReadBtn: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  markReadText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxxl,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: {
    ...Typography.title3,
    marginBottom: Spacing.s,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
  },
  groupSection: {
    marginBottom: Spacing.l,
  },
  groupLabel: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.s,
    marginLeft: Spacing.xxs,
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    overflow: 'hidden',
    minHeight: 72,
  },
  notificationUnread: {
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primaryMuted,
  },
  unreadBorder: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: Colors.primary,
    borderTopLeftRadius: BorderRadius.m,
    borderBottomLeftRadius: BorderRadius.m,
  },
  notifIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  notifContent: {
    flex: 1,
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xxxs,
  },
  notifTitle: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    flex: 1,
  },
  notifTitleUnread: {
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginLeft: Spacing.s,
  },
  notifBody: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: Spacing.xxxs,
  },
  notifTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
});

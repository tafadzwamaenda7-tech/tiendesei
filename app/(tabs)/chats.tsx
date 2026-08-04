import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Card } from '../../src/components/Card';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { haptics } from '../../src/utils/haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';

const PAD = Spacing.ml;

interface ChatThread {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
}

const THREADS: ChatThread[] = [
  {
    id: '1',
    name: 'Tinashe M.',
    lastMessage: 'I am on my way to pick you up now',
    timestamp: '2m',
    unreadCount: 3,
  },
  {
    id: '2',
    name: 'OK Zimbabwe',
    lastMessage: 'Your order has been dispatched and is on its way',
    timestamp: '15m',
    unreadCount: 1,
  },
  {
    id: '3',
    name: 'Chicken Inn',
    lastMessage: 'Your food will arrive in 10 minutes',
    timestamp: '1h',
    unreadCount: 0,
  },
  {
    id: '4',
    name: 'Rudo K.',
    lastMessage: 'Thanks for the recommendation!',
    timestamp: '3h',
    unreadCount: 0,
  },
  {
    id: '5',
    name: 'TechZone',
    lastMessage: 'Your warranty claim has been approved',
    timestamp: 'Yesterday',
    unreadCount: 5,
  },
  {
    id: '6',
    name: 'Blessing N.',
    lastMessage: 'See you at the meeting point',
    timestamp: 'Yesterday',
    unreadCount: 0,
  },
  {
    id: '7',
    name: 'Game Store',
    lastMessage: 'Your item is ready for collection',
    timestamp: 'Jul 22',
    unreadCount: 0,
  },
  {
    id: '8',
    name: 'Pizza Inn',
    lastMessage: 'Order confirmed. Preparing now.',
    timestamp: 'Jul 21',
    unreadCount: 0,
  },
];

const AVATAR_COLORS: string[] = [
  Colors.primary,
  Colors.info,
  Colors.success,
  Colors.warning,
  Colors.error,
  '#004D40',
  '#00897B',
  '#DB2777',
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export default function ChatsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const totalUnread = THREADS.reduce((sum, t) => sum + t.unreadCount, 0);

  if (loading) {
    return (
      <SafeAreaView style={s.safeArea}>
        <View style={s.header}>
          <View style={s.headerLeft}>
            <SkeletonLoader width={44} height={44} borderRadius={22} />
          </View>
          <Text style={s.headerTitle}>Chats</Text>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
          {[1, 2, 3, 4, 5].map((i) => (
            <View
              key={i}
              style={{ flexDirection: 'row', gap: 12, padding: Spacing.m, alignItems: 'center' }}
            >
              <SkeletonLoader width={52} height={52} borderRadius={26} />
              <View style={{ flex: 1, gap: 4 }}>
                <SkeletonLoader width="50%" height={14} />
                <SkeletonLoader width="80%" height={12} />
              </View>
              <SkeletonLoader width={40} height={12} />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safeArea}>
      <View style={s.header}>
        <View style={s.headerLeft}>
          <TouchableOpacity
            onPress={() => router.push('/')}
            style={s.backButton}
            accessibilityLabel="Go back to home"
            accessibilityRole="button"
          >
            <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Messages</Text>
          {totalUnread > 0 && (
            <View style={s.countBadge}>
              <Text style={s.countBadgeText}>{totalUnread}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={s.searchWrap}>
        <UnifiedSearchBar placeholder="Search chats, contacts, messages..." />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      >
        {THREADS.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon name="chatbubbles-outline" size={40} color={Colors.textTertiary} />
            </View>
            <Text style={s.emptyTitle}>No conversations</Text>
            <Text style={s.emptySubtitle}>Your conversations will appear here</Text>
          </View>
        ) : (
          <Card
            variant="default"
            padding={0}
            style={{ borderWidth: 1, borderColor: Colors.borderLight }}
          >
            {THREADS.map((thread, idx) => {
              const unread = thread.unreadCount > 0;
              const isOnline = idx < 3;

              return (
                <TouchableOpacity
                  key={thread.id}
                  style={[s.threadItem, idx < THREADS.length - 1 && s.threadItemBorder]}
                  activeOpacity={0.7}
                  accessibilityLabel={`Chat with ${thread.name}. ${thread.lastMessage}. ${thread.unreadCount > 0 ? `${thread.unreadCount} unread messages` : 'No unread messages'}`}
                  accessibilityRole="button"
                >
                  <View style={s.avatarWrap}>
                    <View
                      style={[
                        s.avatar,
                        { backgroundColor: AVATAR_COLORS[idx % AVATAR_COLORS.length] },
                      ]}
                    >
                      <Text style={s.avatarText}>{getInitials(thread.name)}</Text>
                    </View>
                    {isOnline && <View style={s.onlineIndicator} />}
                  </View>

                  <View style={s.threadBody}>
                    <View style={s.threadTop}>
                      <Text style={[s.threadName, unread && s.threadNameBold]} numberOfLines={1}>
                        {thread.name}
                      </Text>
                      <Text style={s.threadTime}>{thread.timestamp}</Text>
                    </View>
                    <View style={s.threadBottom}>
                      <Text style={[s.threadMsg, unread && s.threadMsgBold]} numberOfLines={1}>
                        {thread.lastMessage}
                      </Text>
                      {unread && (
                        <View style={s.unreadBadge}>
                          <Text style={s.unreadBadgeText}>
                            {thread.unreadCount > 9 ? '9+' : thread.unreadCount}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </Card>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.s,
    backgroundColor: Colors.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  headerTitle: {
    ...Typography.largeTitle,
  },
  countBadge: {
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.s,
  },
  countBadgeText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  searchWrap: {
    paddingHorizontal: PAD,
    paddingTop: Spacing.s,
    paddingBottom: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: Layout.inputHeight,
    gap: Spacing.s,
  },
  searchInput: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: PAD,
    paddingTop: Spacing.m,
  },
  threadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    minHeight: 72,
  },
  threadItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  avatarWrap: {
    position: 'relative',
    marginRight: Spacing.ms,
  },
  avatar: {
    width: Layout.avatarSizeMedium,
    height: Layout.avatarSizeMedium,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.label,
    fontSize: 16,
    color: Colors.white,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.success,
    borderWidth: 2.5,
    borderColor: Colors.surface,
  },
  threadBody: {
    flex: 1,
  },
  threadTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxs,
  },
  threadName: {
    ...Typography.subhead,
    fontWeight: '400',
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.s,
  },
  threadNameBold: {
    fontWeight: '600',
  },
  threadTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  threadBottom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  threadMsg: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    flex: 1,
    marginRight: Spacing.s,
  },
  threadMsgBold: {
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  unreadBadgeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl * 2,
    paddingHorizontal: PAD,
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
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
});

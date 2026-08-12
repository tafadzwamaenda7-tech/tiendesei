import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
  TextInput,
  StyleSheet,
  SafeAreaView,
  RefreshControl,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { haptics } from '../../src/utils/haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';
import { useApp } from '../../src/store/AppContext';
import type { ChatThreadItem } from '../../src/store/AppContext';

const PAD = Spacing.ml;

const MODE_META: Record<ChatThreadItem['mode'], { icon: string; color: string; bg: string }> = {
  ride: { icon: 'car', color: SemanticColors.ride, bg: SemanticColors.rideLight },
  shop: { icon: 'bag-handle', color: SemanticColors.shop, bg: SemanticColors.shopLight },
  eat: { icon: 'restaurant', color: SemanticColors.eat, bg: SemanticColors.eatLight },
  errands: {
    icon: 'clipboard-list',
    color: SemanticColors.errands,
    bg: SemanticColors.errandsLight,
  },
  person: { icon: 'person', color: Colors.info, bg: Colors.infoLight },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function sortThreads(threads: ChatThreadItem[]): ChatThreadItem[] {
  return [...threads].sort((a, b) => {
    const aLive = a.live ? 1 : 0;
    const bLive = b.live ? 1 : 0;
    if (aLive !== bLive) return bLive - aLive;
    return (b.unreadCount ?? 0) - (a.unreadCount ?? 0);
  });
}

function PressableScale({
  onPress,
  children,
}: {
  onPress?: () => void;
  children: React.ReactNode;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: USE_NATIVE_DRIVER,
      friction: 6,
      tension: 120,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={() => {
          if (onPress) {
            haptics.impact('light');
            onPress();
          }
        }}
        onPressIn={() => animate(0.97)}
        onPressOut={() => animate(1)}
        style={({ pressed }) => [pressed && { opacity: 0.9 }]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

export default function ChatsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { chatThreads } = useApp();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ key: string; title: string; body: string } | null>(null);
  const prevMsgRef = useRef<Record<string, string>>({});
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    for (const t of chatThreads) {
      const prev = prevMsgRef.current[t.id];
      if (prev && prev !== t.lastMessage && (t.unreadCount ?? 0) > 0) {
        setBanner({
          key: `${t.id}-${t.lastMessage}-${Date.now()}`,
          title: `${t.name} sent a message`,
          body: t.lastMessage,
        });
        if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = setTimeout(() => setBanner(null), 3200);
      }
      prevMsgRef.current[t.id] = t.lastMessage;
    }
  }, [chatThreads]);

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    },
    []
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast('Chats synced');
    }, 1500);
  }, [showToast]);

  const sortedThreads = useMemo(() => sortThreads(chatThreads), [chatThreads]);

  const filteredThreads = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sortedThreads;
    return sortedThreads.filter(
      (t) => t.name.toLowerCase().includes(q) || t.lastMessage.toLowerCase().includes(q)
    );
  }, [sortedThreads, query]);

  const totalUnread = useMemo(
    () => sortedThreads.reduce((sum, t) => sum + (t.unreadCount ?? 0), 0),
    [sortedThreads]
  );

  const openThread = useCallback(
    (thread: ChatThreadItem) => {
      router.push(`/chat/${thread.id}` as any);
    },
    [router]
  );

  const startConversation = useCallback(() => {
    if (sortedThreads.length === 0) {
      showToast('No conversations yet');
      return;
    }
    router.push(`/chat/${sortedThreads[0].id}` as any);
  }, [sortedThreads, router, showToast]);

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
          <Text style={s.headerTitle}>Chats</Text>
          {totalUnread > 0 && (
            <View style={s.countBadge}>
              <Text style={s.countBadgeText}>{totalUnread}</Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          onPress={() => router.push('/profile')}
          style={s.headerAction}
          activeOpacity={0.7}
          accessibilityLabel="Open profile"
          accessibilityRole="button"
        >
          <Icon name="person-circle-outline" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={s.searchWrap}>
        <View style={s.searchBar}>
          <Icon name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search chats, contacts, messages..."
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity
              onPress={() => setQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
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
        {filteredThreads.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon
                name={query ? 'search-outline' : 'chatbubbles-outline'}
                size={40}
                color={Colors.textTertiary}
              />
            </View>
            <Text style={s.emptyTitle}>
              {query ? `No chats match "${query}"` : 'No conversations'}
            </Text>
            <Text style={s.emptySubtitle}>
              {query
                ? 'Try a different name or keyword'
                : 'Chat with drivers, shops, and service providers as you use Tiendesei'}
            </Text>
            {!query && (
              <TouchableOpacity
                style={s.emptyCta}
                activeOpacity={0.8}
                onPress={() => {
                  haptics.impact('light');
                  router.push('/');
                }}
              >
                <Icon name="add-circle" size={16} color={Colors.white} />
                <Text style={s.emptyCtaText}>Start an order or ride</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={s.threadGroup}>
            {filteredThreads.map((thread, idx) => {
              const unread = (thread.unreadCount ?? 0) > 0;
              const meta = MODE_META[thread.mode] || MODE_META.person;
              const isLive = thread.live === true;
              const isOnline = thread.mode === 'person' && isLive;
              return (
                <PressableScale key={thread.id} onPress={() => openThread(thread)}>
                  <View
                    style={[
                      s.threadItem,
                      idx < filteredThreads.length - 1 && s.threadItemBorder,
                      isLive && s.threadItemLive,
                    ]}
                  >
                    <View style={s.avatarWrap}>
                      <View style={[s.avatar, { backgroundColor: meta.color }]}>
                        <Text style={s.avatarText}>{getInitials(thread.name)}</Text>
                      </View>
                      {isOnline && <View style={s.onlineIndicator} />}
                    </View>

                    <View style={s.threadBody}>
                      <View style={s.threadTop}>
                        <Text style={[s.threadName, unread && s.threadNameBold]} numberOfLines={1}>
                          {thread.name}
                        </Text>
                        <Text style={[s.threadTime, unread && s.threadTimeUnread]}>
                          {thread.timestamp}
                        </Text>
                      </View>
                      <View style={s.threadBottom}>
                        <View style={[s.threadModeIcon, { backgroundColor: meta.bg }]}>
                          <Icon name={meta.icon} size={11} color={meta.color} />
                        </View>
                        <Text style={[s.threadMsg, unread && s.threadMsgBold]} numberOfLines={1}>
                          {thread.lastMessage}
                        </Text>
                        {isLive && (
                          <View style={s.liveChip}>
                            <View style={s.liveDot} />
                            <Text style={s.liveChipText}>Live</Text>
                          </View>
                        )}
                        {unread && (
                          <View style={s.unreadBadge}>
                            <Text style={s.unreadBadgeText}>
                              {thread.unreadCount! > 9 ? '9+' : thread.unreadCount}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </PressableScale>
              );
            })}
          </View>
        )}

        <View style={{ height: insets.bottom + 140 }} />
      </ScrollView>

      {banner && (
        <View style={[s.pushBanner, { top: insets.top + 98 }]} key={banner.key}>
          <View style={s.pushIconWrap}>
            <Icon name="chatbubble" size={18} color={Colors.primary} />
          </View>
          <View style={s.pushBody}>
            <Text style={s.pushTitle} numberOfLines={1}>
              {banner.title}
            </Text>
            <Text style={s.pushSub} numberOfLines={1}>
              {banner.body}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setBanner(null)}
            style={s.pushClose}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Icon name="close" size={16} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>
      )}

      {toast && (
        <View style={s.toast}>
          <Icon name="checkmark-circle" size={18} color={Colors.success} />
          <Text style={s.toastText}>{toast}</Text>
        </View>
      )}

      <View
        style={[
          s.stickyBar,
          { paddingBottom: insets.bottom > 0 ? insets.bottom + Spacing.s : Spacing.m },
        ]}
      >
        <PressableScale onPress={startConversation}>
          <View style={s.newChatBtn}>
            <Icon name="create-outline" size={20} color={Colors.white} />
            <Text style={s.newChatText}>New Message</Text>
          </View>
        </PressableScale>
      </View>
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
  headerAction: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  threadGroup: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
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
  threadItemLive: {
    backgroundColor: Colors.primarySurface,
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
  threadTimeUnread: {
    color: Colors.primary,
    fontWeight: '600',
  },
  threadBottom: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  threadModeIcon: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.xs,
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
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    height: 20,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.successLight,
    marginRight: Spacing.xs,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  liveChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.success,
    textTransform: 'uppercase',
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
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.m,
    paddingHorizontal: Spacing.l,
    height: 42,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
  },
  emptyCtaText: { color: Colors.white, fontSize: 14, fontWeight: '700' },
  pushBanner: {
    position: 'absolute',
    left: PAD,
    right: PAD,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...{ boxShadow: '0px 6px 18px 0px rgba(0,0,0,0.12)', elevation: 6 },
  },
  pushIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pushBody: { flex: 1 },
  pushTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  pushSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  pushClose: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toast: {
    position: 'absolute',
    bottom: 110,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    height: 42,
    borderWidth: 1,
    borderColor: Colors.border,
    ...{ boxShadow: '0px 4px 12px 0px rgba(0,0,0,0.15)', elevation: 5 },
  },
  toastText: { fontSize: 13, fontWeight: '600', color: Colors.textPrimary },
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingTop: Spacing.s,
    backgroundColor: 'transparent',
  },
  newChatBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.l,
    height: Layout.buttonHeight,
    minWidth: 200,
    ...{ boxShadow: '0px 4px 8px 0px rgba(0,105,92,0.35)', elevation: 4 },
  },
  newChatText: {
    ...Typography.buttonPrimary,
    fontSize: 15,
  },
});

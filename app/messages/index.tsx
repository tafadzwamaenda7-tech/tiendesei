import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Badge } from '../../src/components/Badge';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const AVATAR_COLORS = [Colors.primary, Colors.success, Colors.info, Colors.warning, '#004D40'];

const MOCK_CONVERSATIONS = [
  { id: 'c1', name: 'Tinashe M.', lastMessage: 'I am on my way!', timestamp: '2m', unread: 2 },
  {
    id: 'c2',
    name: 'OK Zimbabwe',
    lastMessage: 'Your order has been shipped.',
    timestamp: '15m',
    unread: 0,
  },
  {
    id: 'c3',
    name: 'Chicken Inn',
    lastMessage: 'Your order is ready for pickup!',
    timestamp: '1h',
    unread: 1,
  },
  {
    id: 'c4',
    name: 'Sarah T.',
    lastMessage: 'Task completed! Please confirm.',
    timestamp: '3h',
    unread: 0,
  },
  {
    id: 'c5',
    name: 'EcoCash Support',
    lastMessage: 'Your inquiry has been resolved.',
    timestamp: '1d',
    unread: 0,
  },
  {
    id: 'c6',
    name: 'Game Store',
    lastMessage: 'Your warranty claim is being processed.',
    timestamp: '2d',
    unread: 0,
  },
];

const getInitials = (name: string) => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export default function MessagesScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const filtered = MOCK_CONVERSATIONS.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader width="30%" height={24} />
            <SkeletonLoader width={40} height={40} borderRadius={20} />
          </View>
          <SkeletonLoader height={48} style={{ marginTop: 12, borderRadius: 8 }} />
          {Array.from({ length: 6 }).map((_, i) => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
              <SkeletonLoader width={48} height={48} borderRadius={24} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <SkeletonLoader width="60%" height={16} />
                <SkeletonLoader width="80%" height={14} style={{ marginTop: 4 }} />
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
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Messages</Text>
          <TouchableOpacity style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="create-outline" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={s.searchContainer}>
          <View style={s.searchBox}>
            <Icon name="search" size={18} color={Colors.textTertiary} />
            <TextInput
              style={s.searchInput}
              placeholder="Search conversations"
              placeholderTextColor={Colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
                <Icon name="close-circle" size={18} color={Colors.textTertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filtered.length === 0 ? (
            <View style={s.emptyState}>
              <View style={s.emptyIconWrap}>
                <Icon name="chatbubbles" size={44} color={Colors.textTertiary} />
              </View>
              <Text style={s.emptyTitle}>No conversations</Text>
              <Text style={s.emptySubtitle}>
                {searchQuery
                  ? 'No results found. Try a different search.'
                  : 'Start a conversation from a service provider.'}
              </Text>
            </View>
          ) : (
            <View style={s.conversationCard}>
              {filtered.map((conversation, index) => (
                <TouchableOpacity
                  key={conversation.id}
                  style={[s.threadRow, index < filtered.length - 1 && s.threadRowBorder]}
                  onPress={() => {}}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      s.avatar,
                      { backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] },
                    ]}
                  >
                    <Text style={s.avatarText}>{getInitials(conversation.name)}</Text>
                  </View>
                  <View style={s.threadInfo}>
                    <View style={s.threadTop}>
                      <Text style={s.threadName} numberOfLines={1}>
                        {conversation.name}
                      </Text>
                      <Text style={s.threadTime}>{conversation.timestamp}</Text>
                    </View>
                    <View style={s.threadBottom}>
                      <Text style={s.threadPreview} numberOfLines={1}>
                        {conversation.lastMessage}
                      </Text>
                      {conversation.unread > 0 && (
                        <Badge count={conversation.unread} size="small" />
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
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
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 48,
    gap: Spacing.s,
  },
  searchInput: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.s,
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
  conversationCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    minHeight: 72,
  },
  threadRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  avatarText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '700',
  },
  threadInfo: {
    flex: 1,
  },
  threadTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxxs,
  },
  threadName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
    flex: 1,
    marginRight: Spacing.s,
  },
  threadTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  threadBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  threadPreview: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    flex: 1,
    marginRight: Spacing.s,
  },
});

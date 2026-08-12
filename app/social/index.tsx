import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { Button } from '../../src/components/Button';

const FEED_POSTS = [
  {
    id: 'p1',
    type: 'help_offered',
    userName: 'Tafadzwa M.',
    userInitial: 'T',
    userColor: SemanticColors.ride,
    title: 'Free Rides to Mbare This Weekend',
    description:
      "I'm heading to Mbare Market Saturday morning. Have 3 seats available — happy to give fellow community members a lift. DM me to coordinate.",
    category: 'Transport',
    timestamp: '2h ago',
    responses: 5,
    likes: 12,
    comments: 3,
  },
  {
    id: 'p2',
    type: 'help_needed',
    userName: 'Rudo C.',
    userInitial: 'R',
    userColor: SemanticColors.eat,
    title: 'Need a Plumber — Borrowdale Area',
    description:
      'Burst pipe at my house in Borrowdale. Anyone know a reliable plumber who can come today? Willing to pay standard rates.',
    category: 'Home Services',
    timestamp: '5h ago',
    responses: 8,
    likes: 3,
    comments: 8,
  },
  {
    id: 'p3',
    type: 'help_offered',
    userName: 'Chiedza N.',
    userInitial: 'C',
    userColor: SemanticColors.shop,
    title: 'Free Math Tutoring — High School',
    description:
      "Offering free online math tutoring for Form 1-4 students every Sunday afternoon. I'm a qualified teacher. Let me know if interested.",
    category: 'Education',
    timestamp: '1d ago',
    responses: 15,
    likes: 24,
    comments: 6,
  },
  {
    id: 'p4',
    type: 'help_needed',
    userName: 'Baba Shingi',
    userInitial: 'B',
    userColor: SemanticColors.errands,
    title: 'Looking for a Used Laptop',
    description:
      "Looking for a decent used laptop for my son's university studies. Budget around $200-300. Anyone selling or knows someone who is?",
    category: 'Marketplace',
    timestamp: '2d ago',
    responses: 4,
    likes: 7,
    comments: 4,
  },
];

const FRIENDS_LIST = [
  { id: 'f1', name: 'Rudo C.', initial: 'R', color: SemanticColors.eat, mutual: 5, online: true },
  {
    id: 'f2',
    name: 'Tendai M.',
    initial: 'T',
    color: SemanticColors.ride,
    mutual: 3,
    online: true,
  },
  {
    id: 'f3',
    name: 'Chiedza N.',
    initial: 'C',
    color: SemanticColors.shop,
    mutual: 8,
    online: false,
  },
  {
    id: 'f4',
    name: 'Baba Shingi',
    initial: 'B',
    color: SemanticColors.errands,
    mutual: 2,
    online: false,
  },
  {
    id: 'f5',
    name: 'Mama Joy',
    initial: 'M',
    color: SemanticColors.bills,
    mutual: 6,
    online: true,
  },
  { id: 'f6', name: 'Tafadzwa K.', initial: 'T', color: Colors.info, mutual: 1, online: false },
];

const PENDING_REQUESTS = [
  { id: 'r1', name: 'Tanaka G.', initial: 'T', color: Colors.warning, mutual: 4 },
  { id: 'r2', name: 'Kudzai M.', initial: 'K', color: Colors.success, mutual: 2 },
];

const ACTIVITY_FEED = [
  {
    id: 'a1',
    friend: 'Rudo C.',
    action: 'ordered a ride to Avondale',
    time: '10 min ago',
    icon: 'car',
    color: SemanticColors.ride,
  },
  {
    id: 'a2',
    friend: 'Tendai M.',
    action: 'liked Chicken Inn — Lunch Special',
    time: '25 min ago',
    icon: 'heart',
    color: SemanticColors.eat,
  },
  {
    id: 'a3',
    friend: 'Chiedza N.',
    action: 'completed a task at OK Zimbabwe',
    time: '1h ago',
    icon: 'checkmark-circle',
    color: SemanticColors.errands,
  },
  {
    id: 'a4',
    friend: 'Baba Shingi',
    action: 'renewed his Digital License',
    time: '2h ago',
    icon: 'id-card',
    color: Colors.primary,
  },
];

const MY_STATS = [
  { label: 'Posts', value: 12 },
  { label: 'Helped', value: 8 },
  { label: 'Friends', value: 24 },
  { label: 'Rating', value: '4.9' },
];

export default function SocialScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [tab, setTab] = useState<'feed' | 'friends' | 'me'>('feed');
  const [friendSearch, setFriendSearch] = useState('');
  const [pendingRequests, setPendingRequests] = useState(PENDING_REQUESTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
          <SkeletonLoader width={140} height={20} />
          <SkeletonLoader width={40} height={40} borderRadius={20} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 8,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3].map((i) => (
            <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
          ))}
        </View>
        <ScrollView contentContainerStyle={{ padding: Spacing.m }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.m }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const filteredFriends = FRIENDS_LIST.filter((f) =>
    f.name.toLowerCase().includes(friendSearch.toLowerCase())
  );

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Community</Text>
          <TouchableOpacity style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="notifications-outline" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={s.tabBar}>
          {(['feed', 'friends', 'me'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[s.tab, tab === t && s.tabActive]}
              onPress={() => setTab(t)}
              activeOpacity={0.7}
            >
              <Text style={[s.tabText, tab === t && s.tabTextActive]}>
                {t === 'feed' ? 'Feed' : t === 'friends' ? 'Friends' : 'Me'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'feed' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
            <View style={s.createPostBanner}>
              <View style={s.createPostAvatar}>
                <Text style={s.createPostInitial}>T</Text>
              </View>
              <TouchableOpacity style={s.createPostInput} activeOpacity={0.7}>
                <Text style={s.createPostPlaceholder}>Share something with the community...</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.createPostBtn} activeOpacity={0.7}>
                <Icon name="camera-outline" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={s.section}>
              <Text style={s.sectionTitle}>Friend Activity</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.activityScroll}
              >
                {ACTIVITY_FEED.map((a) => (
                  <View key={a.id} style={s.activityCard}>
                    <View style={[s.activityIcon, { backgroundColor: a.color + '15' }]}>
                      <Icon name={a.icon} size={20} color={a.color} />
                    </View>
                    <Text style={s.activityFriend}>{a.friend}</Text>
                    <Text style={s.activityAction}>{a.action}</Text>
                    <Text style={s.activityTime}>{a.time}</Text>
                  </View>
                ))}
              </ScrollView>
            </View>

            <View style={s.section}>
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Community Posts</Text>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={s.seeAll}>See All</Text>
                </TouchableOpacity>
              </View>
              {FEED_POSTS.map((post) => (
                <View key={post.id} style={s.postCard}>
                  <View style={s.postHeader}>
                    <View style={[s.postAvatar, { backgroundColor: post.userColor }]}>
                      <Text style={s.postInitial}>{post.userInitial}</Text>
                    </View>
                    <View style={s.postUserInfo}>
                      <Text style={s.postUserName}>{post.userName}</Text>
                      <Text style={s.postTime}>{post.timestamp}</Text>
                    </View>
                    <View
                      style={[
                        s.postTypeBadge,
                        {
                          backgroundColor:
                            post.type === 'help_offered'
                              ? Colors.successLight
                              : Colors.warningLight,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          s.postTypeText,
                          { color: post.type === 'help_offered' ? Colors.success : Colors.warning },
                        ]}
                      >
                        {post.type === 'help_offered' ? 'Offering' : 'Needed'}
                      </Text>
                    </View>
                  </View>
                  <Text style={s.postTitle}>{post.title}</Text>
                  <Text style={s.postDesc}>{post.description}</Text>
                  <View style={s.postMeta}>
                    <View style={s.postCategory}>
                      <Icon name="pricetag-outline" size={12} color={Colors.textTertiary} />
                      <Text style={s.postCategoryText}>{post.category}</Text>
                    </View>
                    <Text style={s.postResponses}>{post.responses} responses</Text>
                  </View>
                  <View style={s.postActions}>
                    <TouchableOpacity style={s.postAction} activeOpacity={0.7}>
                      <Icon name="heart-outline" size={18} color={Colors.textSecondary} />
                      <Text style={s.postActionText}>{post.likes}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.postAction} activeOpacity={0.7}>
                      <Icon name="chatbubble-outline" size={18} color={Colors.textSecondary} />
                      <Text style={s.postActionText}>{post.comments}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.postAction} activeOpacity={0.7}>
                      <Icon name="share-outline" size={18} color={Colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        )}

        {tab === 'friends' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
            <View style={s.searchWrap}>
              <Icon name="search" size={18} color={Colors.textTertiary} />
              <TextInput
                style={s.searchInput}
                value={friendSearch}
                onChangeText={setFriendSearch}
                placeholder="Search friends..."
                placeholderTextColor={Colors.textTertiary}
              />
            </View>

            {pendingRequests.length > 0 && (
              <View style={s.section}>
                <Text style={s.sectionTitle}>Pending Requests ({pendingRequests.length})</Text>
                {pendingRequests.map((req) => (
                  <View key={req.id} style={s.requestCard}>
                    <View style={[s.requestAvatar, { backgroundColor: req.color }]}>
                      <Text style={s.requestInitial}>{req.initial}</Text>
                    </View>
                    <View style={s.requestInfo}>
                      <Text style={s.requestName}>{req.name}</Text>
                      <Text style={s.requestMutual}>{req.mutual} mutual friends</Text>
                    </View>
                    <View style={s.requestActions}>
                      <Button
                        title="Accept"
                        onPress={() =>
                          setPendingRequests((prev) => prev.filter((r) => r.id !== req.id))
                        }
                        variant="primary"
                        size="small"
                      />
                      <Button
                        title="Decline"
                        onPress={() =>
                          setPendingRequests((prev) => prev.filter((r) => r.id !== req.id))
                        }
                        variant="ghost"
                        size="small"
                      />
                    </View>
                  </View>
                ))}
              </View>
            )}

            <View style={s.section}>
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>All Friends ({filteredFriends.length})</Text>
                <TouchableOpacity style={s.addFriendBtn} activeOpacity={0.7}>
                  <Icon name="person-add-outline" size={16} color={Colors.primary} />
                  <Text style={s.addFriendText}>Add</Text>
                </TouchableOpacity>
              </View>
              {filteredFriends.map((friend) => (
                <TouchableOpacity
                  key={friend.id}
                  style={s.friendCard}
                  onPress={() => router.push(`/social/profile/${friend.id}` as any)}
                  activeOpacity={0.7}
                >
                  <View style={[s.friendAvatar, { backgroundColor: friend.color }]}>
                    <Text style={s.friendInitial}>{friend.initial}</Text>
                    {friend.online && <View style={s.onlineDot} />}
                  </View>
                  <View style={s.friendInfo}>
                    <Text style={s.friendName}>{friend.name}</Text>
                    <Text style={s.friendMutual}>{friend.mutual} mutual friends</Text>
                  </View>
                  <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        )}

        {tab === 'me' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
            <View style={s.profileHeader}>
              <View style={s.profileAvatarLarge}>
                <Text style={s.profileAvatarText}>T</Text>
              </View>
              <Text style={s.profileName}>Tafadzwa M.</Text>
              <Text style={s.profileHandle}>@tafadzwa</Text>
              <View style={s.profileBadge}>
                <Icon name="shield-checkmark" size={14} color={Colors.primary} />
                <Text style={s.profileBadgeText}>Pro Member</Text>
              </View>
              <Text style={s.profileBio}>
                Building Tiendesei — Zimbabwe's super app. Love community, tech, and good food.
              </Text>
            </View>

            <View style={s.statsRow}>
              {MY_STATS.map((stat) => (
                <View key={stat.label} style={s.statCard}>
                  <Text style={s.statValue}>{stat.value}</Text>
                  <Text style={s.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>

            <View style={s.section}>
              <Text style={s.sectionTitle}>Recent Activity</Text>
              {ACTIVITY_FEED.map((a) => (
                <View key={a.id} style={s.activityRow}>
                  <View style={[s.activityDot, { backgroundColor: a.color }]} />
                  <View style={s.activityRowInfo}>
                    <Text style={s.activityRowText}>
                      <Text style={s.activityRowUser}>You </Text>
                      {a.action}
                    </Text>
                    <Text style={s.activityRowTime}>{a.time}</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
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
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.l,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '600' },
  tabTextActive: { color: Colors.primary },
  scrollContent: { paddingBottom: Spacing.xxl },
  createPostBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing.m,
    margin: Spacing.l,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    gap: Spacing.s,
  },
  createPostAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createPostInitial: { ...Typography.subhead, color: Colors.white, fontWeight: '700' },
  createPostInput: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    minHeight: 40,
    justifyContent: 'center',
  },
  createPostPlaceholder: { ...Typography.body, color: Colors.textTertiary },
  createPostBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary },
  seeAll: { ...Typography.subhead, color: Colors.primary, fontWeight: '600' },
  activityScroll: { gap: Spacing.s, paddingRight: Spacing.l },
  activityCard: {
    width: 180,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  activityFriend: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xxs },
  activityAction: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxs,
  },
  activityTime: { ...Typography.caption1, color: Colors.textTertiary },
  postCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  postHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  postAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  postInitial: { ...Typography.subhead, color: Colors.white, fontWeight: '700' },
  postUserInfo: { flex: 1 },
  postUserName: { ...Typography.headline, color: Colors.textPrimary },
  postTime: { ...Typography.caption1, color: Colors.textTertiary },
  postTypeBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
  },
  postTypeText: { ...Typography.caption1, fontWeight: '600' },
  postTitle: { ...Typography.title3, color: Colors.textPrimary, marginBottom: Spacing.s },
  postDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
    lineHeight: 20,
  },
  postMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.s,
  },
  postCategory: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  postCategoryText: { ...Typography.caption1, color: Colors.textTertiary },
  postResponses: { ...Typography.caption1, color: Colors.primary, fontWeight: '600' },
  postActions: {
    flexDirection: 'row',
    gap: Spacing.l,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  postAction: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  postActionText: { ...Typography.footnote, color: Colors.textSecondary },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: Spacing.l,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 48,
  },
  searchInput: { flex: 1, ...Typography.body, color: Colors.textPrimary, marginLeft: Spacing.s },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  requestAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  requestInitial: { ...Typography.title3, color: Colors.white, fontWeight: '700' },
  requestInfo: { flex: 1 },
  requestName: { ...Typography.headline, color: Colors.textPrimary },
  requestMutual: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  requestActions: { flexDirection: 'row', gap: Spacing.xs },
  addFriendBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  addFriendText: { ...Typography.footnote, color: Colors.primary, fontWeight: '600' },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  friendAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
    position: 'relative',
  },
  friendInitial: { ...Typography.title3, color: Colors.white, fontWeight: '700' },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.success,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  friendInfo: { flex: 1 },
  friendName: { ...Typography.headline, color: Colors.textPrimary },
  friendMutual: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.l,
  },
  profileAvatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  profileAvatarText: { fontSize: 32, fontWeight: '700', color: Colors.white },
  profileName: { ...Typography.title1, color: Colors.textPrimary },
  profileHandle: { ...Typography.body, color: Colors.textTertiary, marginBottom: Spacing.s },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.m,
  },
  profileBadgeText: { ...Typography.footnote, color: Colors.primary, fontWeight: '600' },
  profileBio: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statValue: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '700' },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.m },
  activityDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6, marginRight: Spacing.s },
  activityRowInfo: { flex: 1 },
  activityRowText: { ...Typography.body, color: Colors.textSecondary },
  activityRowUser: { fontWeight: '600', color: Colors.textPrimary },
  activityRowTime: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
});

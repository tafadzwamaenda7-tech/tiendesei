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
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';

const FRIENDS = [
  { id: 'f1', name: 'Rudo', initial: 'R', color: SemanticColors.eat, selected: false },
  { id: 'f2', name: 'Tendai', initial: 'T', color: SemanticColors.ride, selected: false },
  { id: 'f3', name: 'Chiedza', initial: 'C', color: SemanticColors.shop, selected: false },
  { id: 'f4', name: 'Baba Shingi', initial: 'B', color: SemanticColors.errands, selected: false },
  { id: 'f5', name: 'Mama Joy', initial: 'M', color: SemanticColors.bills, selected: false },
  { id: 'f6', name: 'Tafadzwa', initial: 'T', color: SemanticColors.ride, selected: false },
];

const SPLIT_OPTIONS = ['Equal', 'Custom', 'Driver Pays'];

export default function GroupRideScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);
  const [friends, setFriends] = useState(FRIENDS);
  const [splitOption, setSplitOption] = useState('Equal');
  const [pickup] = useState('123 Main St, Harare');
  const [dropoff, setDropoff] = useState('');
  const [inviteLink] = useState('tiendesei.app/join/GRP-7XK92M');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const toggleFriend = (id: string) => {
    setFriends((prev) => prev.map((f) => (f.id === id ? { ...f, selected: !f.selected } : f)));
  };

  const selectedCount = friends.filter((f) => f.selected).length;

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={100} height={20} />
          <View style={s.headerBtn} />
        </View>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={100} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width="60%" height={18} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={80} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width="60%" height={18} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={60} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={52} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Group Ride</Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.routeCard}>
            <View style={s.routePoint}>
              <View style={s.routeDot} />
              <View style={s.routeLine} />
              <View style={s.routeInfo}>
                <Text style={s.routeLabel}>Pickup</Text>
                <Text style={s.routeValue}>{pickup}</Text>
              </View>
            </View>
            <View style={s.routePoint}>
              <View style={[s.routeDot, s.routeDotDest]} />
              <View style={s.routeInfo}>
                <Text style={s.routeLabel}>Drop-off</Text>
                <TextInput
                  style={s.routeInput}
                  value={dropoff}
                  onChangeText={setDropoff}
                  placeholder="Where to?"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
            </View>
          </View>

          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Invite Friends ({selectedCount} selected)</Text>
              <TouchableOpacity style={s.inviteLinkBtn} activeOpacity={0.7}>
                <Icon name="link-outline" size={16} color={Colors.primary} />
                <Text style={s.inviteLinkText}>Copy Link</Text>
              </TouchableOpacity>
            </View>
            <View style={s.friendsGrid}>
              {friends.map((friend) => (
                <TouchableOpacity
                  key={friend.id}
                  style={[s.friendCard, friend.selected && s.friendCardSelected]}
                  onPress={() => toggleFriend(friend.id)}
                  activeOpacity={0.7}
                >
                  <View style={[s.friendAvatar, { backgroundColor: friend.color }]}>
                    <Text style={s.friendInitial}>{friend.initial}</Text>
                    {friend.selected && (
                      <View style={s.friendCheck}>
                        <Icon name="checkmark" size={10} color={Colors.white} />
                      </View>
                    )}
                  </View>
                  <Text style={s.friendName}>{friend.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Invite Link</Text>
            <View style={s.inviteLinkRow}>
              <Text style={s.inviteLinkCode}>{inviteLink}</Text>
              <TouchableOpacity style={s.copyBtn} activeOpacity={0.7}>
                <Icon name="copy-outline" size={18} color={Colors.primary} />
              </TouchableOpacity>
            </View>
            <Text style={s.inviteHint}>
              Share this link with anyone — they don't need the app yet.
            </Text>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Fare Split</Text>
            <View style={s.splitOptions}>
              {SPLIT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[s.splitChip, splitOption === opt && s.splitChipActive]}
                  onPress={() => setSplitOption(opt)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.splitChipText, splitOption === opt && s.splitChipTextActive]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {selectedCount > 0 && (
              <View style={s.splitPreview}>
                <View style={s.splitRow}>
                  <Text style={s.splitLabel}>Total Fare (est.)</Text>
                  <Text style={s.splitValue}>$12.00</Text>
                </View>
                <View style={s.divider} />
                <View style={s.splitRow}>
                  <Text style={s.splitLabel}>Per Person</Text>
                  <Text style={[s.splitValue, { color: Colors.primary, ...Typography.title3 }]}>
                    ${(12 / (selectedCount + 1)).toFixed(2)}
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={s.section}>
            <Button
              title={
                selectedCount > 0
                  ? `Request Ride with ${selectedCount} friend${selectedCount > 1 ? 's' : ''}`
                  : 'Request Ride (Solo)'
              }
              onPress={() => {}}
              variant="primary"
              disabled={!dropoff}
            />
          </View>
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
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  routeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    margin: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  routePoint: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 48 },
  routeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.success,
    marginTop: 6,
    marginRight: Spacing.ms,
  },
  routeDotDest: { backgroundColor: Colors.error },
  routeLine: {
    position: 'absolute',
    left: 5,
    top: 24,
    width: 2,
    height: 28,
    backgroundColor: Colors.border,
  },
  routeInfo: { flex: 1 },
  routeLabel: { ...Typography.caption1, color: Colors.textTertiary },
  routeValue: { ...Typography.headline, color: Colors.textPrimary, marginTop: Spacing.xxxs },
  routeInput: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginTop: Spacing.xxxs,
    padding: 0,
  },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary },
  inviteLinkBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  inviteLinkText: { ...Typography.footnote, color: Colors.primary, fontWeight: '600' },
  friendsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  friendCard: {
    width: '30%',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  friendCardSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '06' },
  friendAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
    position: 'relative',
  },
  friendInitial: { ...Typography.title3, color: Colors.white, fontWeight: '700' },
  friendCheck: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  friendName: { ...Typography.footnote, color: Colors.textPrimary, fontWeight: '500' },
  inviteLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inviteLinkCode: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  copyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteHint: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.s },
  splitOptions: { flexDirection: 'row', gap: Spacing.s },
  splitChip: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  splitChipActive: { backgroundColor: Colors.primary + '18', borderColor: Colors.primary },
  splitChipText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '600' },
  splitChipTextActive: { color: Colors.primary },
  splitPreview: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  splitLabel: { ...Typography.body, color: Colors.textTertiary },
  splitValue: { ...Typography.headline, color: Colors.textPrimary },
  divider: { height: 1, backgroundColor: Colors.border },
});

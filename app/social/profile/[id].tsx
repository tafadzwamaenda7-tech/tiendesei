import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';

const FRIEND_PROFILES: Record<
  string,
  { name: string; initial: string; color: string; bio: string; mutual: number; badges: string[] }
> = {
  f1: {
    name: 'Rudo C.',
    initial: 'R',
    color: SemanticColors.eat,
    bio: 'Food lover & community organiser. Always looking to help out!',
    mutual: 5,
    badges: ['Pro Member', 'Top Helper'],
  },
  f2: {
    name: 'Tendai M.',
    initial: 'T',
    color: SemanticColors.ride,
    bio: 'Tech enthusiast and ride-share regular.',
    mutual: 3,
    badges: ['Early Adopter'],
  },
  f3: {
    name: 'Chiedza N.',
    initial: 'C',
    color: SemanticColors.shop,
    bio: 'Teacher by day, volunteer by weekend.',
    mutual: 8,
    badges: ['Pro Member'],
  },
  f4: {
    name: 'Baba Shingi',
    initial: 'B',
    color: SemanticColors.errands,
    bio: 'Proud father and small business owner.',
    mutual: 2,
    badges: ['Verified'],
  },
};

export default function ProfileScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = FRIEND_PROFILES[id] || FRIEND_PROFILES.f1;
  const [friendRequested, setFriendRequested] = useState(false);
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

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Profile</Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={s.profileHeader}>
            <View style={[s.avatar, { backgroundColor: profile.color }]}>
              <Text style={s.avatarText}>{profile.initial}</Text>
            </View>
            <Text style={s.name}>{profile.name}</Text>
            <View style={s.badgesRow}>
              {profile.badges.map((b) => (
                <View key={b} style={s.badge}>
                  <Icon name="shield-checkmark" size={12} color={Colors.primary} />
                  <Text style={s.badgeText}>{b}</Text>
                </View>
              ))}
            </View>
            <Text style={s.bio}>{profile.bio}</Text>

            <View style={s.actionRow}>
              <Button
                title={friendRequested ? 'Request Sent' : 'Add Friend'}
                onPress={() => setFriendRequested(true)}
                variant={friendRequested ? 'outline' : 'primary'}
                size="small"
              />
              <Button
                title="Message"
                onPress={() => router.push('/messages' as any)}
                variant="outline"
                size="small"
              />
            </View>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <Text style={s.statValue}>12</Text>
              <Text style={s.statLabel}>Posts</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statValue}>{profile.mutual}</Text>
              <Text style={s.statLabel}>Mutual</Text>
            </View>
            <View style={s.statCard}>
              <Text style={s.statValue}>4.8</Text>
              <Text style={s.statLabel}>Rating</Text>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Recent Activity</Text>
            {[
              {
                text: 'Helped with transport to Mbare',
                time: '1d ago',
                icon: 'car',
                color: SemanticColors.ride,
              },
              {
                text: 'Donated to Family Fund',
                time: '3d ago',
                icon: 'gift',
                color: Colors.success,
              },
              {
                text: 'Completed 5 tasks this week',
                time: '5d ago',
                icon: 'checkmark-circle',
                color: SemanticColors.errands,
              },
            ].map((a, i) => (
              <View key={i} style={s.activityRow}>
                <View style={[s.activityIcon, { backgroundColor: a.color + '15' }]}>
                  <Icon name={a.icon} size={16} color={a.color} />
                </View>
                <View style={s.activityInfo}>
                  <Text style={s.activityText}>{a.text}</Text>
                  <Text style={s.activityTime}>{a.time}</Text>
                </View>
              </View>
            ))}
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
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3 },
  scrollContent: { paddingBottom: Spacing.xxl },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.l,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  avatarText: { fontSize: 32, fontWeight: '700', color: Colors.white },
  name: { ...Typography.title1, color: Colors.textPrimary, marginBottom: Spacing.s },
  badgesRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.m,
  },
  badgeText: { ...Typography.footnote, color: Colors.primary, fontWeight: '600' },
  bio: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.l,
    lineHeight: 20,
  },
  actionRow: { flexDirection: 'row', gap: Spacing.s },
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
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  activityRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  activityInfo: { flex: 1 },
  activityText: { ...Typography.body, color: Colors.textPrimary },
  activityTime: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
});

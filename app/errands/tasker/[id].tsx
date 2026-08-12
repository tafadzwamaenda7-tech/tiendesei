import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { mockTaskers, mockTaskerReviews } from '../../../src/data/mockData';
import { useApp } from '../../../src/store/AppContext';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';

export default function TaskerProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { favoriteTaskers, toggleFavoriteTasker } = useApp();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const tasker = mockTaskers.find((t) => t.id === id);
  const reviews = mockTaskerReviews.filter((r) => r.taskerId === id);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={120} height={20} style={{ marginLeft: 16 }} />
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  if (!tasker) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Tasker Profile</Text>
          <View style={s.favoriteBtn} />
        </View>
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.l }}
        >
          <Icon name="search-outline" size={48} color={Colors.textTertiary} />
          <Text style={[Typography.headline, { color: Colors.textPrimary, marginTop: Spacing.m }]}>
            Tasker not found
          </Text>
          <Text
            style={[
              Typography.caption1,
              { color: Colors.textTertiary, textAlign: 'center', marginTop: Spacing.xs },
            ]}
          >
            We couldn't find tasker {id}.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isFavorite = favoriteTaskers.includes(tasker.id);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Tasker Profile</Text>
        <TouchableOpacity
          style={s.favoriteBtn}
          activeOpacity={0.7}
          onPress={() => toggleFavoriteTasker(tasker.id)}
        >
          <Icon
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={22}
            color={isFavorite ? Colors.error : Colors.textTertiary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.profileCard}>
          <View style={[s.avatar, { backgroundColor: SemanticColors.errandsLight }]}>
            <Icon name="person" size={36} color={SemanticColors.errands} />
          </View>
          <Text style={s.name}>{tasker.name}</Text>
          <View style={s.ratingRow}>
            <Icon name="star" size={16} color={Colors.star} />
            <Text style={s.ratingText}>{tasker.rating.toFixed(1)}</Text>
            <Text style={s.dot}>·</Text>
            <Text style={s.taskCount}>{tasker.totalTasks} tasks completed</Text>
          </View>
          {tasker.verified && (
            <View style={s.verifiedBadge}>
              <Icon name="checkmark-circle" size={14} color={Colors.success} />
              <Text style={s.verifiedText}>Verified</Text>
            </View>
          )}
        </View>

        <View style={s.statsGrid}>
          <View style={s.statCard}>
            <Text style={s.statValue}>{tasker.rating.toFixed(1)}</Text>
            <Text style={s.statLabel}>Rating</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statValue}>{tasker.totalTasks}</Text>
            <Text style={s.statLabel}>Tasks</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statValue}>{tasker.skills.length}</Text>
            <Text style={s.statLabel}>Skills</Text>
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.cardLabel}>About</Text>
          <Text style={s.bio}>{tasker.bio}</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardLabel}>Skills</Text>
          <View style={s.skillsRow}>
            {tasker.skills.map((skill) => (
              <View key={skill} style={s.skillPill}>
                <Text style={s.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={s.card}>
          <View style={s.infoRow}>
            <View style={s.infoIconWrap}>
              <Icon name="time-outline" size={16} color={SemanticColors.errands} />
            </View>
            <Text style={s.infoText}>{tasker.availability}</Text>
          </View>
          <View style={s.infoRow}>
            <View style={s.infoIconWrap}>
              <Icon name="location-outline" size={16} color={SemanticColors.errands} />
            </View>
            <Text style={s.infoText}>{tasker.location}</Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>Reviews ({reviews.length})</Text>
        {reviews.length === 0 ? (
          <View style={s.card}>
            <Text style={s.bio}>No reviews yet for {tasker.name}.</Text>
          </View>
        ) : (
          reviews.map((review) => (
            <View key={review.id} style={s.reviewCard}>
              <View style={s.reviewHeader}>
                <View style={[s.reviewAvatar, { backgroundColor: SemanticColors.errandsLight }]}>
                  <Icon name="person" size={14} color={SemanticColors.errands} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.reviewerName}>{review.userName}</Text>
                </View>
                <Text style={s.reviewDate}>{review.date}</Text>
              </View>
              <View style={s.starsRow}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Icon
                    key={star}
                    name="star"
                    size={14}
                    color={star <= review.rating ? Colors.star : Colors.border}
                  />
                ))}
              </View>
              <Text style={s.reviewText}>{review.text}</Text>
            </View>
          ))
        )}

        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>

      <View style={s.bottomBar}>
        <TouchableOpacity
          style={s.chatBtnBottom}
          onPress={() => router.push(`/errands/chat/${tasker.id}`)}
          activeOpacity={0.85}
        >
          <Icon name="chatbubbles" size={18} color={SemanticColors.errands} />
          <Text style={s.chatBtnBottomText}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={s.hireBtn}
          onPress={() =>
            router.push({
              pathname: '/errands/service-form',
              params: { serviceId: 'house_cleaning' },
            } as any)
          }
          activeOpacity={0.85}
        >
          <Text style={s.hireBtnText}>Hire Tasker</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  favoriteBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flex: 1, paddingHorizontal: Spacing.l },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    alignItems: 'center',
    marginTop: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  name: {
    ...Typography.title2,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginBottom: Spacing.s,
  },
  ratingText: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  dot: { ...Typography.subhead, color: Colors.textTertiary },
  taskCount: { ...Typography.footnote, color: Colors.textTertiary },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  verifiedText: { ...Typography.caption1, fontWeight: '600', color: Colors.success },
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statValue: { ...Typography.title2, fontWeight: '700', color: Colors.textPrimary },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardLabel: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  bio: { ...Typography.body, color: Colors.textSecondary, lineHeight: 22 },
  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  skillPill: {
    backgroundColor: SemanticColors.errandsLight,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
  },
  skillText: { ...Typography.caption1, fontWeight: '600', color: SemanticColors.errands },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  infoIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: { ...Typography.subhead, color: Colors.textSecondary },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs },
  reviewAvatar: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  reviewerName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  reviewDate: { ...Typography.caption2, color: Colors.textTertiary },
  starsRow: { flexDirection: 'row', gap: Spacing.xxxs, marginBottom: Spacing.xs },
  reviewText: { ...Typography.footnote, color: Colors.textSecondary, lineHeight: 18 },
  bottomBar: {
    flexDirection: 'row',
    gap: Spacing.s,
    padding: Spacing.l,
    paddingBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  chatBtnBottom: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    borderWidth: 1.5,
    borderColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    minHeight: 52,
  },
  chatBtnBottomText: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.errands },
  hireBtn: {
    flex: 2,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    ...Shadow.sm,
  },
  hireBtnText: { ...Typography.buttonPrimary },
});

import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { mockTaskers } from '../../src/data/mockData';
import { haptics } from '../../src/utils/haptics';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

export default function FavoritesScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { favoriteTaskers, toggleFavoriteTasker } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    haptics.impact('light');
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  const favoriteList = mockTaskers.filter((t) => favoriteTaskers.includes(t.id));

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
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

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => safeBack()}
          style={s.backBtn}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Favorite Taskers</Text>
        <View style={s.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={SemanticColors.errands}
            colors={[SemanticColors.errands]}
          />
        }
      >
        {favoriteList.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIcon}>
              <Icon name="heart-outline" size={40} color={Colors.textTertiary} />
            </View>
            <Text style={s.emptyTitle}>No favorites yet</Text>
            <Text style={s.emptySubtitle}>Browse Services to find taskers you love</Text>
            <TouchableOpacity
              style={s.browseBtn}
              activeOpacity={0.7}
              onPress={() => router.push('/errands' as any)}
            >
              <Text style={s.browseBtnText}>Browse Services</Text>
            </TouchableOpacity>
          </View>
        ) : (
          favoriteList.map((tasker) => (
            <View key={tasker.id} style={s.taskerCard}>
              <View style={s.cardTop}>
                <View style={s.avatar}>
                  <Icon name="person" size={24} color={SemanticColors.errands} />
                </View>
                <View style={s.taskerInfo}>
                  <View style={s.nameRow}>
                    <Text style={s.taskerName}>{tasker.name}</Text>
                    {tasker.verified && (
                      <Icon name="checkmark-circle" size={16} color={Colors.success} />
                    )}
                  </View>
                  <View style={s.ratingRow}>
                    <Icon name="star" size={14} color={Colors.star} />
                    <Text style={s.ratingText}>{tasker.rating.toFixed(1)}</Text>
                    <Text style={s.taskCount}>· {tasker.totalTasks} tasks</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={s.heartBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    haptics.impact('light');
                    toggleFavoriteTasker(tasker.id);
                  }}
                  accessibilityLabel={`Remove ${tasker.name} from favorites`}
                  accessibilityRole="button"
                >
                  <Icon name="heart" size={20} color={Colors.error} />
                </TouchableOpacity>
              </View>

              <View style={s.skillsRow}>
                {tasker.skills.slice(0, 3).map((skill) => (
                  <View key={skill} style={s.skillPill}>
                    <Text style={s.skillText}>{skill}</Text>
                  </View>
                ))}
              </View>

              <View style={s.locationRow}>
                <Icon name="location" size={14} color={Colors.textTertiary} />
                <Text style={s.locationText}>{tasker.location}</Text>
              </View>

              <View style={s.actionsRow}>
                <TouchableOpacity
                  style={s.chatBtn}
                  activeOpacity={0.7}
                  accessibilityLabel={`Chat with ${tasker.name}`}
                  accessibilityRole="button"
                >
                  <Icon name="chatbubbles" size={16} color={SemanticColors.errands} />
                  <Text style={s.chatBtnText}>Chat</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.hireBtn}
                  activeOpacity={0.7}
                  accessibilityLabel={`Hire ${tasker.name}`}
                  accessibilityRole="button"
                >
                  <Text style={s.hireBtnText}>Hire</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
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
  headerTitle: {
    flex: 1,
    ...Typography.largeTitle,
    color: Colors.textPrimary,
    marginLeft: Spacing.s,
  },
  headerRight: { width: 40 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xs },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.l,
  },
  browseBtn: {
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.xl,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  browseBtnText: { ...Typography.buttonPrimary, color: Colors.white },
  taskerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskerInfo: { flex: 1, marginLeft: Spacing.ms },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  taskerName: { ...Typography.headline, color: Colors.textPrimary },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxs,
  },
  ratingText: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  taskCount: { ...Typography.caption1, color: Colors.textTertiary },
  heartBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  skillPill: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
  },
  skillText: { ...Typography.caption2, color: SemanticColors.errands, fontWeight: '600' },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginBottom: Spacing.s,
  },
  locationText: { ...Typography.caption1, color: Colors.textTertiary },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  chatBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    height: 44,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: SemanticColors.errands,
  },
  chatBtnText: { ...Typography.subhead, fontWeight: '600', color: SemanticColors.errands },
  hireBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.errands,
  },
  hireBtnText: { ...Typography.buttonPrimary, color: Colors.white },
});

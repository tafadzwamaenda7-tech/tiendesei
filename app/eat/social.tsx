import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { mockFoodVideos } from '../../src/data/mockData';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const LEADERBOARD_USERS = [
  { rank: 1, name: 'Blessing N.', initial: 'B', color: Colors.success, orders: 23, avgRating: 4.8 },
  { rank: 2, name: 'Tinashe M.', initial: 'T', color: Colors.info, orders: 18, avgRating: 4.6 },
  {
    rank: 3,
    name: 'Rudo K.',
    initial: 'R',
    color: SemanticColors.shop,
    orders: 15,
    avgRating: 4.9,
  },
  { rank: 4, name: 'Chipo T.', initial: 'C', color: Colors.error, orders: 12, avgRating: 4.3 },
  { rank: 5, name: 'Farai D.', initial: 'F', color: Colors.warning, orders: 9, avgRating: 4.7 },
];

const POPULAR_DISHES = [
  { rank: 1, dish: 'Classic Smash Burger', restaurant: 'Chicken Inn', orders: 2340 },
  { rank: 2, dish: 'Loaded Nachos Supreme', restaurant: "Nando's", orders: 3456 },
  { rank: 3, dish: 'Zimbabwean Chicken Meal', restaurant: 'Chicken Slice', orders: 8901 },
  { rank: 4, dish: 'Spicy Peri-Peri Chicken', restaurant: "Galito's", orders: 1205 },
  { rank: 5, dish: 'Truffle Mushroom Pizza', restaurant: 'Pizzinni', orders: 987 },
];

function getMedalIcon(rank: number): { name: string; color: string } | null {
  if (rank === 1) return { name: 'medal', color: '#EAB308' };
  if (rank === 2) return { name: 'medal', color: Colors.textTertiary };
  if (rank === 3) return { name: 'medal', color: Colors.warning };
  return null;
}

function getFoodGradientColors(dishName: string): string[] {
  const video = mockFoodVideos.find((v) => v.dishName.toLowerCase() === dishName.toLowerCase());
  return video?.gradientColors ?? [SemanticColors.eat, SemanticColors.eatLight];
}

function getFoodIconName(dishName: string): string {
  const video = mockFoodVideos.find((v) => v.dishName.toLowerCase() === dishName.toLowerCase());
  return video?.icon ?? 'restaurant';
}

export default function SocialScreen() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();
  const safeBack = useSafeBack();

  if (loading) {
    return (
      <View style={{ flex: 1 }}>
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
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => safeBack()} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leaderboard</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="trending-up" size={18} color={SemanticColors.eat} />
            <Text style={styles.sectionTitle}>Top Foodies This Week</Text>
          </View>
          {LEADERBOARD_USERS.map((user) => {
            const medal = getMedalIcon(user.rank);
            return (
              <View key={user.rank} style={styles.card}>
                <View style={styles.rankWrap}>
                  {medal ? (
                    <Icon
                      name={medal.name}
                      size={22}
                      color={medal.color}
                      family="material-community"
                    />
                  ) : (
                    <Text style={styles.rankText}>{user.rank}</Text>
                  )}
                </View>
                <View style={[styles.avatar, { backgroundColor: user.color }]}>
                  <Text style={styles.avatarText}>{user.initial}</Text>
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName} numberOfLines={1}>
                    {user.name}
                  </Text>
                  <View style={styles.metaRow}>
                    <Icon name="receipt-outline" size={11} color={Colors.textTertiary} />
                    <Text style={styles.metaText}>{user.orders} orders</Text>
                    <Text style={styles.dot}>{'\u00B7'}</Text>
                    <Icon name="star" size={11} color={Colors.star} />
                    <Text style={styles.metaText}>{user.avgRating.toFixed(1)} avg</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="flame" size={18} color={SemanticColors.eat} />
            <Text style={styles.sectionTitle}>Most Popular Dishes</Text>
          </View>
          {POPULAR_DISHES.map((dish) => {
            const gradientColors = getFoodGradientColors(dish.dish);
            const foodIcon = getFoodIconName(dish.dish);
            return (
              <View key={dish.rank} style={styles.card}>
                <View style={styles.rankWrap}>
                  {dish.rank <= 3 && getMedalIcon(dish.rank) ? (
                    <Icon
                      name={getMedalIcon(dish.rank)!.name}
                      size={22}
                      color={getMedalIcon(dish.rank)!.color}
                      family="material-community"
                    />
                  ) : (
                    <Text style={styles.rankText}>{dish.rank}</Text>
                  )}
                </View>
                <View style={[styles.dishThumb, { backgroundColor: gradientColors[0] + '20' }]}>
                  <Icon name={foodIcon} size={16} color={gradientColors[0]} />
                </View>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName} numberOfLines={1}>
                    {dish.dish}
                  </Text>
                  <View style={styles.metaRow}>
                    <Icon name="restaurant-outline" size={11} color={Colors.textTertiary} />
                    <Text style={styles.metaText}>{dish.restaurant}</Text>
                    <Text style={styles.dot}>{'\u00B7'}</Text>
                    <Text style={styles.metaText}>{dish.orders.toLocaleString()} orders</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l, paddingBottom: Spacing.xxl },

  section: { marginBottom: Spacing.l },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
    ...Shadow.xs,
  },
  rankWrap: { width: 28, alignItems: 'center', justifyContent: 'center' },
  rankText: { ...Typography.headline, fontWeight: '700', color: Colors.textTertiary },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.headline, color: Colors.textInverse, fontWeight: '700' },
  dishThumb: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: { flex: 1 },
  cardName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxxs },
  metaText: { ...Typography.caption1, color: Colors.textTertiary },
  dot: { fontSize: 16, color: Colors.textTertiary, marginHorizontal: Spacing.xxxs },
});

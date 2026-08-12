import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';

export default function MenuScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { menuItems, toggleMenuItemAvailability } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const MENU_CATEGORIES = ['All', ...Array.from(new Set(menuItems.map((i) => i.category)))];

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={60} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ padding: Spacing.m, gap: 8 }}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonLoader key={i} width={70} height={32} borderRadius={16} />
          ))}
        </ScrollView>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const filtered =
    activeCategory === 'All' ? menuItems : menuItems.filter((i) => i.category === activeCategory);

  function toggleAvailability(id: string) {
    toggleMenuItemAvailability(id);
  }

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => safeBack('/provider/restaurant-dashboard')}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Menu</Text>
        <RoleSwitcher />
        <TouchableOpacity style={s.addBtn}>
          <Icon name="add" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.categoryRow}
      >
        {MENU_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[s.categoryChip, activeCategory === cat && s.categoryChipActive]}
            onPress={() => setActiveCategory(cat)}
            activeOpacity={0.7}
          >
            <Text style={[s.categoryText, activeCategory === cat && s.categoryTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.map((item) => (
          <View key={item.id} style={[s.menuCard, item.available === false && s.menuCardDisabled]}>
            <View style={s.menuLeft}>
              <View
                style={[
                  s.menuImage,
                  {
                    backgroundColor:
                      item.available === false ? Colors.surfaceSecondary : SemanticColors.eatLight,
                  },
                ]}
              >
                <Icon
                  name="restaurant"
                  size={20}
                  color={item.available === false ? Colors.textTertiary : SemanticColors.eat}
                />
              </View>
              <View style={s.menuInfo}>
                <Text
                  style={[s.menuName, item.available === false && { color: Colors.textTertiary }]}
                >
                  {item.name}
                </Text>
                <Text style={s.menuCategory}>{item.category}</Text>
                <Text style={s.menuPrice}>${item.price.toFixed(2)}</Text>
              </View>
            </View>
            <Switch
              value={item.available !== false}
              onValueChange={() => toggleAvailability(item.id)}
              trackColor={{ false: Colors.border, true: SemanticColors.eatMuted }}
              thumbColor={item.available !== false ? SemanticColors.eat : Colors.textMuted}
              ios_backgroundColor={Colors.border}
            />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    height: 56,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryRow: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
    flexDirection: 'row',
  },
  categoryChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  categoryChipActive: { backgroundColor: SemanticColors.eat },
  categoryText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  categoryTextActive: { color: Colors.white, fontWeight: '600' },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  menuCardDisabled: { opacity: 0.6 },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.ms, flex: 1 },
  menuImage: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuInfo: { flex: 1 },
  menuName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  menuCategory: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  menuPrice: { ...Typography.headline, color: Colors.textPrimary, marginTop: 2 },
});

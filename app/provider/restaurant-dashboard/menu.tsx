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

const MENU_CATEGORIES = ['All', 'Mains', 'Pizza', 'Drinks', 'Sides'];

const MOCK_ITEMS = [
  { id: 'm1', name: 'Chicken & Chips', price: '$8.50', category: 'Mains', available: true },
  { id: 'm2', name: 'Burger Meal', price: '$10.00', category: 'Mains', available: true },
  { id: 'm3', name: 'Pizza Large', price: '$14.00', category: 'Pizza', available: true },
  { id: 'm4', name: 'Pizza Medium', price: '$10.00', category: 'Pizza', available: true },
  { id: 'm5', name: 'Milkshake', price: '$4.00', category: 'Drinks', available: false },
  { id: 'm6', name: 'Coke 500ml', price: '$1.50', category: 'Drinks', available: true },
  { id: 'm7', name: 'Fries Large', price: '$3.50', category: 'Sides', available: true },
  { id: 'm8', name: 'Coleslaw', price: '$2.00', category: 'Sides', available: true },
];

export default function MenuScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeCategory, setActiveCategory] = useState('All');
  const [items, setItems] = useState(MOCK_ITEMS);
  const [loading, setLoading] = useState(true);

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
    activeCategory === 'All' ? items : items.filter((i) => i.category === activeCategory);

  function toggleAvailability(id: string) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, available: !i.available } : i)));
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
          <View key={item.id} style={[s.menuCard, !item.available && s.menuCardDisabled]}>
            <View style={s.menuLeft}>
              <View
                style={[
                  s.menuImage,
                  {
                    backgroundColor: item.available
                      ? SemanticColors.eatLight
                      : Colors.surfaceSecondary,
                  },
                ]}
              >
                <Icon
                  name="restaurant"
                  size={20}
                  color={item.available ? SemanticColors.eat : Colors.textTertiary}
                />
              </View>
              <View style={s.menuInfo}>
                <Text style={[s.menuName, !item.available && { color: Colors.textTertiary }]}>
                  {item.name}
                </Text>
                <Text style={s.menuCategory}>{item.category}</Text>
                <Text style={s.menuPrice}>{item.price}</Text>
              </View>
            </View>
            <Switch
              value={item.available}
              onValueChange={() => toggleAvailability(item.id)}
              trackColor={{ false: Colors.border, true: SemanticColors.eatMuted }}
              thumbColor={item.available ? SemanticColors.eat : Colors.textMuted}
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

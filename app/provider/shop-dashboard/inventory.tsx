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

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Home', 'Food'];

const MOCK_ITEMS = [
  {
    id: 'inv1',
    name: 'iPhone 15 Pro',
    sku: 'APH-001',
    price: '$899',
    stock: 12,
    category: 'Electronics',
    lowStock: false,
  },
  {
    id: 'inv2',
    name: 'Samsung Galaxy S24',
    sku: 'APH-002',
    price: '$799',
    stock: 8,
    category: 'Electronics',
    lowStock: false,
  },
  {
    id: 'inv3',
    name: 'T-Shirt (Cotton)',
    sku: 'CLO-001',
    price: '$15',
    stock: 45,
    category: 'Clothing',
    lowStock: false,
  },
  {
    id: 'inv4',
    name: 'Jeans (Slim Fit)',
    sku: 'CLO-002',
    price: '$35',
    stock: 22,
    category: 'Clothing',
    lowStock: false,
  },
  {
    id: 'inv5',
    name: 'Blender Pro',
    sku: 'HOM-001',
    price: '$65',
    stock: 3,
    category: 'Home',
    lowStock: true,
  },
  {
    id: 'inv6',
    name: 'Coffee Maker',
    sku: 'HOM-002',
    price: '$45',
    stock: 0,
    category: 'Home',
    lowStock: true,
  },
  {
    id: 'inv7',
    name: 'Cooking Oil 2L',
    sku: 'FOD-001',
    price: '$8',
    stock: 60,
    category: 'Food',
    lowStock: false,
  },
  {
    id: 'inv8',
    name: 'Rice 5kg',
    sku: 'FOD-002',
    price: '$12',
    stock: 35,
    category: 'Food',
    lowStock: false,
  },
];

export default function InventoryScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeCategory, setActiveCategory] = useState('All');
  const [showLowStock, setShowLowStock] = useState(false);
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
          <SkeletonLoader width={100} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.m }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <SkeletonLoader key={i} width={70} height={32} borderRadius={16} />
            ))}
          </View>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  let filtered =
    activeCategory === 'All' ? MOCK_ITEMS : MOCK_ITEMS.filter((i) => i.category === activeCategory);
  if (showLowStock) filtered = filtered.filter((i) => i.lowStock || i.stock === 0);

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/provider/shop-dashboard')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Inventory</Text>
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
        {CATEGORIES.map((cat) => (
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

      <View style={s.filterRow}>
        <TouchableOpacity
          style={s.lowStockToggle}
          onPress={() => setShowLowStock(!showLowStock)}
          activeOpacity={0.7}
        >
          <Icon
            name="alert-circle"
            size={16}
            color={showLowStock ? SemanticColors.shop : Colors.textTertiary}
          />
          <Text style={[s.lowStockText, showLowStock && { color: SemanticColors.shop }]}>
            Low stock only
          </Text>
        </TouchableOpacity>
        <Text style={s.countText}>{filtered.length} items</Text>
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.map((item) => {
          const isOut = item.stock === 0;
          const isLow = item.lowStock;
          return (
            <View key={item.id} style={[s.itemCard, (isOut || isLow) && s.itemCardWarning]}>
              <View style={s.itemTop}>
                <View
                  style={[
                    s.itemIcon,
                    {
                      backgroundColor: isOut
                        ? Colors.errorLight
                        : isLow
                          ? Colors.warningLight
                          : SemanticColors.shopLight,
                    },
                  ]}
                >
                  <Icon
                    name="cube"
                    size={18}
                    color={isOut ? Colors.error : isLow ? Colors.warning : SemanticColors.shop}
                  />
                </View>
                <View style={s.itemInfo}>
                  <Text style={s.itemName}>{item.name}</Text>
                  <Text style={s.itemSku}>{item.sku}</Text>
                </View>
                <Text style={s.itemPrice}>{item.price}</Text>
              </View>
              <View style={s.itemBottom}>
                <View
                  style={[
                    s.stockBadge,
                    {
                      backgroundColor: isOut
                        ? Colors.errorLight
                        : isLow
                          ? Colors.warningLight
                          : Colors.successLight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.stockText,
                      { color: isOut ? Colors.error : isLow ? Colors.warning : Colors.success },
                    ]}
                  >
                    {isOut ? 'Out of stock' : `${item.stock} units`}
                  </Text>
                </View>
                <Text style={s.itemCategory}>{item.category}</Text>
              </View>
            </View>
          );
        })}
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
  categoryChipActive: { backgroundColor: SemanticColors.shop },
  categoryText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  categoryTextActive: { color: Colors.white, fontWeight: '600' },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingBottom: Spacing.s,
  },
  lowStockToggle: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  lowStockText: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '500' },
  countText: { ...Typography.caption2, color: Colors.textTertiary },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },
  itemCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  itemCardWarning: { borderWidth: 1, borderColor: Colors.borderLight },
  itemTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginBottom: Spacing.s },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1 },
  itemName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  itemSku: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  itemPrice: { ...Typography.headline, color: Colors.textPrimary },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  stockBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  stockText: { ...Typography.caption1, fontWeight: '600' },
  itemCategory: { ...Typography.caption2, color: Colors.textTertiary },
});

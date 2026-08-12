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
import { useApp } from '../../src/store/AppContext';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const AISLES = [
  { id: 'produce', icon: 'leaf-outline', label: 'Produce', count: 24, color: Colors.success },
  {
    id: 'dairy',
    icon: 'water-outline',
    label: 'Dairy & Eggs',
    count: 18,
    color: SemanticColors.ride,
  },
  {
    id: 'meat',
    icon: 'body-outline',
    label: 'Meat & Seafood',
    count: 15,
    color: SemanticColors.eat,
  },
  { id: 'bakery', icon: 'pizza-outline', label: 'Bakery', count: 12, color: Colors.warning },
  {
    id: 'beverages',
    icon: 'cafe-outline',
    label: 'Beverages',
    count: 30,
    color: SemanticColors.shop,
  },
  {
    id: 'snacks',
    icon: 'nutrition-outline',
    label: 'Snacks',
    count: 22,
    color: SemanticColors.errands,
  },
  { id: 'frozen', icon: 'snow-outline', label: 'Frozen', count: 16, color: Colors.info },
  {
    id: 'household',
    icon: 'home-outline',
    label: 'Household',
    count: 20,
    color: Colors.textSecondary,
  },
];

const PRODUCTS: Record<
  string,
  { id: string; name: string; price: number; unit: string; inStock: boolean }[]
> = {
  produce: [
    { id: 'p1', name: 'Tomatoes', price: 1.5, unit: 'per kg', inStock: true },
    { id: 'p2', name: 'Onions', price: 1.2, unit: 'per kg', inStock: true },
    { id: 'p3', name: 'Potatoes', price: 1.8, unit: 'per kg', inStock: true },
    { id: 'p4', name: 'Cabbage', price: 0.8, unit: 'each', inStock: true },
    { id: 'p5', name: 'Carrots', price: 1.0, unit: 'per kg', inStock: true },
    { id: 'p6', name: 'Green Peppers', price: 2.0, unit: 'per kg', inStock: false },
  ],
  dairy: [
    { id: 'p7', name: 'Fresh Milk (1L)', price: 2.5, unit: 'each', inStock: true },
    { id: 'p8', name: 'Cheddar Cheese', price: 4.0, unit: 'per kg', inStock: true },
    { id: 'p9', name: 'Free Range Eggs (6pk)', price: 2.0, unit: 'each', inStock: true },
    { id: 'p10', name: 'Yogurt (500ml)', price: 1.8, unit: 'each', inStock: true },
    { id: 'p11', name: 'Butter (250g)', price: 1.5, unit: 'each', inStock: false },
  ],
  meat: [
    { id: 'p12', name: 'Beef Steak', price: 8.0, unit: 'per kg', inStock: true },
    { id: 'p13', name: 'Chicken Breast', price: 5.5, unit: 'per kg', inStock: true },
    { id: 'p14', name: 'Pork Chops', price: 6.0, unit: 'per kg', inStock: true },
    { id: 'p15', name: 'Fresh Tilapia', price: 4.5, unit: 'per kg', inStock: false },
  ],
};

const STORES = [
  { id: 's1', name: 'OK Zimbabwe — Avondale', rating: 4.3, eta: '25-35 min', fee: 1.5 },
  { id: 's2', name: 'TM Pick n Pay — Eastgate', rating: 4.5, eta: '15-25 min', fee: 1.0 },
  { id: 's3', name: 'Food Lovers — Borrowdale', rating: 4.7, eta: '30-45 min', fee: 2.0 },
];

const SUB_OPTIONS = ['Let store choose', 'Contact me first', 'No substitutions'];

const GROCERY_PREFIX = 'gro_';

export default function GroceryScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { cart, addToCart, decrementQuantity, cartSubtotalUsd } = useApp();
  const [loading, setLoading] = useState(true);
  const [selectedAisle, setSelectedAisle] = useState<string>('produce');
  const [search, setSearch] = useState('');
  const [substitution, setSubstitution] = useState('Contact me first');
  const [selectedStore, setSelectedStore] = useState('s2');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const currentProducts = PRODUCTS[selectedAisle] || [];
  const store = STORES.find((s) => s.id === selectedStore);
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  const itemId = (productId: string) => `${GROCERY_PREFIX}${productId}`;

  const qtyFor = (productId: string) => cart.find((i) => i.id === itemId(productId))?.qty ?? 0;

  const handleQty = (product: { id: string; name: string; price: number }, delta: number) => {
    if (delta > 0) {
      addToCart({
        id: itemId(product.id),
        name: product.name,
        qty: 1,
        price: { usd: product.price, zig: 0 },
        mode: 'shop',
        vendor: store?.name ?? 'Grocery Store',
      });
    } else {
      decrementQuantity(itemId(product.id), undefined);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={44} height={44} borderRadius={22} />
            <SkeletonLoader width={140} height={20} />
            <SkeletonLoader width={44} height={44} borderRadius={22} />
          </View>
          <ScrollView
            contentContainerStyle={{ padding: Spacing.m }}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
              {[1, 2, 3].map((i) => (
                <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
              ))}
            </View>
            <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.m }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <SkeletonLoader key={i} width={70} height={32} borderRadius={16} />
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {[1, 2, 3, 4].map((i) => (
                <SkeletonLoader key={i} width="47%" height={200} borderRadius={12} />
              ))}
            </View>
          </ScrollView>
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
          <Text style={s.headerTitle}>Grocery</Text>
          <TouchableOpacity style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="location-outline" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.storeScroll}
        >
          {STORES.map((store) => (
            <TouchableOpacity
              key={store.id}
              style={[s.storeChip, selectedStore === store.id && s.storeChipActive]}
              onPress={() => setSelectedStore(store.id)}
              activeOpacity={0.7}
            >
              <Text style={[s.storeName, selectedStore === store.id && s.storeNameActive]}>
                {store.name}
              </Text>
              <View style={s.storeMeta}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={s.storeMetaText}>{store.rating}</Text>
                <Icon
                  name="ellipse"
                  size={5}
                  color={Colors.textTertiary}
                  style={{ marginHorizontal: 4 }}
                />
                <Text style={s.storeMetaText}>{store.eta}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={s.searchWrap}>
          <Icon name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search grocery items..."
            placeholderTextColor={Colors.textTertiary}
          />
          <Icon name="options-outline" size={18} color={Colors.textTertiary} />
        </View>

        <View style={s.aislesRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.aislesScroll}
          >
            {AISLES.map((aisle) => (
              <TouchableOpacity
                key={aisle.id}
                style={[s.aisleChip, selectedAisle === aisle.id && s.aisleChipActive]}
                onPress={() => setSelectedAisle(aisle.id)}
                activeOpacity={0.7}
              >
                <Icon
                  name={aisle.icon}
                  size={16}
                  color={selectedAisle === aisle.id ? Colors.white : aisle.color}
                />
                <Text style={[s.aisleLabel, selectedAisle === aisle.id && s.aisleLabelActive]}>
                  {aisle.label}
                </Text>
                <Text style={[s.aisleCount, selectedAisle === aisle.id && s.aisleCountActive]}>
                  {aisle.count}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
          <View style={s.productsGrid}>
            {currentProducts.map((product) => {
              const qty = qtyFor(product.id);
              return (
                <View
                  key={product.id}
                  style={[s.productCard, !product.inStock && s.productOutOfStock]}
                >
                  <View style={s.productImagePlaceholder}>
                    <Icon
                      name={
                        selectedAisle === 'produce'
                          ? 'leaf'
                          : selectedAisle === 'dairy'
                            ? 'water'
                            : 'nutrition'
                      }
                      size={28}
                      color={Colors.textMuted}
                    />
                    {!product.inStock && (
                      <View style={s.outOfStockOverlay}>
                        <Text style={s.outOfStockText}>Out</Text>
                      </View>
                    )}
                  </View>
                  <Text style={s.productName}>{product.name}</Text>
                  <Text style={s.productPrice}>${product.price.toFixed(2)}</Text>
                  <Text style={s.productUnit}>{product.unit}</Text>
                  {product.inStock &&
                    (qty > 0 ? (
                      <View style={s.qtyRow}>
                        <TouchableOpacity
                          style={s.qtyBtn}
                          onPress={() => handleQty(product, -1)}
                          activeOpacity={0.7}
                        >
                          <Icon name="remove" size={14} color={Colors.primary} />
                        </TouchableOpacity>
                        <Text style={s.qtyValue}>{qty}</Text>
                        <TouchableOpacity
                          style={s.qtyBtn}
                          onPress={() => handleQty(product, 1)}
                          activeOpacity={0.7}
                        >
                          <Icon name="add" size={14} color={Colors.primary} />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        style={s.addBtn}
                        onPress={() => handleQty(product, 1)}
                        activeOpacity={0.7}
                      >
                        <Text style={s.addBtnText}>Add</Text>
                      </TouchableOpacity>
                    ))}
                </View>
              );
            })}
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Substitutions</Text>
            <Text style={s.sectionDesc}>If an item is out of stock:</Text>
            <View style={s.subOptions}>
              {SUB_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[s.subChip, substitution === opt && s.subChipActive]}
                  onPress={() => setSubstitution(opt)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.subChipText, substitution === opt && s.subChipTextActive]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>

        {cartCount > 0 && (
          <View style={s.cartBar}>
            <View style={s.cartBarInfo}>
              <Text style={s.cartBarCount}>
                {cartCount} item{cartCount > 1 ? 's' : ''}
              </Text>
              <Text style={s.cartBarTotal}>${cartSubtotalUsd.toFixed(2)}</Text>
            </View>
            <TouchableOpacity
              style={s.cartBarBtn}
              onPress={() => router.push('/cart')}
              activeOpacity={0.7}
            >
              <Text style={s.cartBarBtnText}>View Cart</Text>
              <Icon name="arrow-forward" size={16} color={Colors.white} />
            </TouchableOpacity>
          </View>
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
  storeScroll: { paddingHorizontal: Spacing.l, gap: Spacing.s, paddingVertical: Spacing.s },
  storeChip: {
    padding: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: 160,
  },
  storeChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  storeName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  storeNameActive: { color: Colors.primary },
  storeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxxs,
  },
  storeMetaText: { ...Typography.caption1, color: Colors.textTertiary },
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
    gap: Spacing.s,
  },
  searchInput: { flex: 1, ...Typography.body, color: Colors.textPrimary },
  aislesRow: { marginBottom: Spacing.s },
  aislesScroll: { paddingHorizontal: Spacing.l, gap: Spacing.s },
  aisleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  aisleChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  aisleLabel: { ...Typography.footnote, color: Colors.textSecondary, fontWeight: '500' },
  aisleLabelActive: { color: Colors.white },
  aisleCount: { ...Typography.caption1, color: Colors.textTertiary },
  aisleCountActive: { color: 'rgba(255,255,255,0.7)' },
  scrollContent: { paddingBottom: Spacing.xxl },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
  },
  productCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  productOutOfStock: { opacity: 0.6 },
  productImagePlaceholder: {
    height: 100,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
    position: 'relative',
  },
  outOfStockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outOfStockText: { ...Typography.subhead, color: Colors.white, fontWeight: '700' },
  productName: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xxs },
  productPrice: { ...Typography.title3, color: Colors.primary, fontWeight: '700' },
  productUnit: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.s },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.s },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
    minWidth: 20,
    textAlign: 'center',
  },
  addBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.s,
    paddingVertical: Spacing.s,
    alignItems: 'center',
  },
  addBtnText: { ...Typography.footnote, color: Colors.white, fontWeight: '600' },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xxs },
  sectionDesc: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.s },
  subOptions: { flexDirection: 'row', gap: Spacing.s },
  subChip: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  subChipActive: { backgroundColor: Colors.primary + '18', borderColor: Colors.primary },
  subChipText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '500',
    textAlign: 'center',
  },
  subChipTextActive: { color: Colors.primary },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.l,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadow.lg,
  },
  cartBarInfo: {},
  cartBarCount: { ...Typography.footnote, color: Colors.textTertiary },
  cartBarTotal: { ...Typography.title3, color: Colors.primary, fontWeight: '700' },
  cartBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
  },
  cartBarBtnText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
});

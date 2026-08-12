import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { mockRestaurants, mockMenuItems } from '../../../src/data/mockData';
import { useApp } from '../../../src/store/AppContext';
import { Toast } from '../../../src/components/Toast';
import { MenuItem } from '../../../src/types';
import CustomizationModal from '../customization-modal';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';

const DIETARY_FILTERS = ['All', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Halal'] as const;

export default function RestaurantMenuScreen() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { addToCart, cart } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('Mains');
  const [activeDietary, setActiveDietary] = useState<string>('All');
  const [showToast, setShowToast] = useState(false);
  const [modalItem, setModalItem] = useState<MenuItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const restaurant = mockRestaurants.find((r) => r.id === id) || mockRestaurants[0];

  const categories = useMemo(() => {
    const cats = new Set(mockMenuItems.map((item) => item.category));
    return Array.from(cats);
  }, []);

  const filteredItems = useMemo(() => {
    return mockMenuItems.filter((item) => {
      const catMatch = item.category === activeCategory;
      const dietMatch =
        activeDietary === 'All' || (item.dietary && item.dietary.includes(activeDietary));
      return catMatch && dietMatch;
    });
  }, [activeCategory, activeDietary]);

  const cartItems = cart.filter((c) => c.mode === 'eat');
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price.usd * item.qty, 0);

  const handleAddToCart = ({
    item,
    modifiers,
    qty,
  }: {
    item: MenuItem;
    modifiers: { name: string; price: number }[];
    qty: number;
  }) => {
    const unitPrice = item.price + modifiers.reduce((s, m) => s + m.price, 0);
    addToCart({
      id: item.id,
      name: item.name,
      variant: modifiers.length > 0 ? modifiers.map((m) => m.name).join(', ') : undefined,
      qty,
      price: {
        usd: unitPrice,
        zig: Math.round(unitPrice * 35.6),
      },
      mode: 'eat',
      vendor: restaurant.name,
      dietary: item.dietary,
    });
    setShowToast(true);
  };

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
    <SafeAreaView style={s.container}>
      <Toast
        message="Added to cart"
        visible={showToast}
        onHide={() => setShowToast(false)}
        type="success"
      />

      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.headerButton} activeOpacity={0.7}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>
          {restaurant.name}
        </Text>
        <TouchableOpacity
          style={s.headerCartBtn}
          activeOpacity={0.7}
          onPress={() => router.push('/eat/cart')}
        >
          <Icon name="cart" size={20} color={Colors.textPrimary} />
          {cartCount > 0 && (
            <View style={s.headerBadge}>
              <Text style={s.headerBadgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        <LinearGradient
          colors={[SemanticColors.eat, SemanticColors.eatMuted]}
          style={s.heroBanner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={s.heroContent}>
            <View style={s.heroIconCircle}>
              <Icon name="restaurant" size={40} color={Colors.white} />
            </View>
            <View style={s.heroInfo}>
              <Text style={s.heroName}>{restaurant.name}</Text>
              <Text style={s.heroCuisine}>{restaurant.cuisine}</Text>
              <View style={s.heroRatingBadge}>
                <Icon name="star" size={14} color={Colors.star} />
                <Text style={s.heroRatingText}>{restaurant.rating.toFixed(1)}</Text>
              </View>
            </View>
          </View>
          <View style={s.heroMetaRow}>
            <View style={s.heroMetaItem}>
              <Icon name="time" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={s.heroMetaText}>{restaurant.deliveryTime}</Text>
            </View>
            <View style={s.heroMetaDivider} />
            <View style={s.heroMetaItem}>
              <Icon name="bicycle" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={s.heroMetaText}>${restaurant.deliveryFee.toFixed(2)}</Text>
            </View>
            <View style={s.heroMetaDivider} />
            <View style={s.heroMetaItem}>
              <Icon name="location" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={s.heroMetaText}>2.4 km</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.tabRow}
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setActiveCategory(cat)}
                activeOpacity={0.7}
                style={[s.tab, isActive && s.tabActive]}
              >
                <Text style={[s.tabText, isActive && s.tabTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Dietary Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.dietaryRow}
        >
          {DIETARY_FILTERS.map((filter) => {
            const isActive = activeDietary === filter;
            return (
              <TouchableOpacity
                key={filter}
                onPress={() => setActiveDietary(filter)}
                activeOpacity={0.7}
                style={[s.dietaryPill, isActive && s.dietaryPillActive]}
              >
                <Icon
                  name={filter === 'All' ? 'filter' : 'leaf'}
                  size={12}
                  color={isActive ? Colors.textInverse : Colors.textSecondary}
                />
                <Text style={[s.dietaryText, isActive && s.dietaryTextActive]}>{filter}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Menu Items */}
        <View style={s.menuContainer}>
          {filteredItems.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={s.menuCard}
              activeOpacity={0.7}
              onPress={() => {
                setModalItem(item);
                setModalVisible(true);
              }}
            >
              <View style={s.menuImageWrap}>
                <LinearGradient
                  colors={[SemanticColors.eatLight, SemanticColors.eatMuted]}
                  style={s.menuImage}
                >
                  <Icon name="restaurant" size={24} color={SemanticColors.eat} />
                </LinearGradient>
                {item.chefsSpecial && (
                  <View style={s.chefsSpecialBadge}>
                    <Icon name="star" size={10} color={Colors.star} />
                    <Text style={s.chefsSpecialText}>Chef's Special</Text>
                  </View>
                )}
                {item.popular && (
                  <View style={s.popularBadge}>
                    <Icon name="trending-up" size={10} color={Colors.white} />
                    <Text style={s.popularText}>Popular</Text>
                  </View>
                )}
              </View>

              <View style={s.menuInfo}>
                <Text style={s.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={s.itemDesc} numberOfLines={2}>
                  {item.description}
                </Text>
                {item.dietary && item.dietary.length > 0 && (
                  <View style={s.dietaryTags}>
                    {item.dietary.map((d) => (
                      <View key={d} style={s.dietaryTag}>
                        <Text style={s.dietaryTagText}>{d}</Text>
                      </View>
                    ))}
                  </View>
                )}
                <Text style={s.itemPrice}>${item.price.toFixed(2)}</Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setModalItem(item);
                  setModalVisible(true);
                }}
                activeOpacity={0.7}
                style={s.addButton}
              >
                <Icon name="add" size={20} color={Colors.textInverse} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}

          {filteredItems.length === 0 && (
            <View style={s.emptyState}>
              <View style={s.emptyIconWrap}>
                <Icon name="restaurant-outline" size={28} color={Colors.textTertiary} />
              </View>
              <Text style={s.emptyTitle}>No items found</Text>
              <Text style={s.emptySubtitle}>Try a different category or filter</Text>
            </View>
          )}

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {cartCount > 0 && (
        <View style={s.cartBar}>
          <View style={s.cartInfo}>
            <View style={s.cartCountCircle}>
              <Text style={s.cartCountText}>{cartCount}</Text>
            </View>
            <View>
              <Text style={s.cartLabel}>items in cart</Text>
              <Text style={s.cartTotal}>${cartTotal.toFixed(2)}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={s.viewCartButton}
            onPress={() => router.push('/eat/cart')}
            activeOpacity={0.8}
          >
            <Text style={s.viewCartText}>View Cart</Text>
            <Icon name="forward" size={16} color={Colors.textInverse} />
          </TouchableOpacity>
        </View>
      )}

      <CustomizationModal
        visible={modalVisible}
        item={modalItem}
        restaurantName={restaurant.name}
        onClose={() => {
          setModalVisible(false);
          setModalItem(null);
        }}
        onAddToCart={handleAddToCart}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: Spacing.s,
  },
  headerCartBtn: {
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eat,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBadgeText: {
    ...Typography.caption2,
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textInverse,
    textTransform: 'none',
    letterSpacing: 0,
  },

  // Hero Banner
  heroBanner: {
    padding: Spacing.l,
    marginBottom: Spacing.s,
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  heroIconCircle: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  heroInfo: {
    flex: 1,
  },
  heroName: {
    ...Typography.title2,
    color: Colors.white,
    fontWeight: '700',
    marginBottom: Spacing.xxxs,
  },
  heroCuisine: {
    ...Typography.subhead,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: Spacing.xs,
  },
  heroRatingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  heroRatingText: {
    ...Typography.caption1,
    fontWeight: '700',
    color: Colors.white,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
  },
  heroMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  heroMetaText: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  heroMetaDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: Spacing.m,
  },

  // Category Tabs
  tabRow: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.s,
    paddingBottom: Spacing.xs,
    gap: Spacing.s,
  },
  tab: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: {
    backgroundColor: SemanticColors.eat,
    borderColor: SemanticColors.eat,
  },
  tabText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.textInverse,
  },

  // Dietary Filters
  dietaryRow: {
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.s,
    gap: Spacing.xs,
  },
  dietaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dietaryPillActive: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  dietaryText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  dietaryTextActive: {
    color: Colors.textInverse,
  },

  // Menu Items
  menuContainer: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.xs,
  },
  menuCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  menuImageWrap: {
    position: 'relative',
    marginRight: Spacing.m,
  },
  menuImage: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chefsSpecialBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: Colors.star,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.xxs,
    paddingVertical: 1,
  },
  chefsSpecialText: {
    fontSize: 8,
    fontWeight: '700',
    color: Colors.white,
  },
  popularBadge: {
    position: 'absolute',
    bottom: -4,
    left: -4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.xxs,
    paddingVertical: 1,
  },
  popularText: {
    fontSize: 8,
    fontWeight: '700',
    color: Colors.white,
  },
  menuInfo: {
    flex: 1,
    marginRight: Spacing.s,
  },
  itemName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  itemDesc: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
  },
  dietaryTags: {
    flexDirection: 'row',
    gap: Spacing.xxs,
    marginBottom: Spacing.xs,
  },
  dietaryTag: {
    backgroundColor: '#E8F5E9',
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 1,
  },
  dietaryTagText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.success,
  },
  itemPrice: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.primary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eat,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    gap: Spacing.s,
  },
  emptyIconWrap: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  emptyTitle: {
    ...Typography.headline,
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },

  // Cart Bar
  cartBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: Spacing.l,
    marginBottom: Spacing.m,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: SemanticColors.eat,
    ...Shadow.lg,
  },
  cartInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  cartCountCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartCountText: {
    ...Typography.headline,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  cartLabel: {
    ...Typography.caption1,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: Spacing.xxxs,
  },
  cartTotal: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.textInverse,
  },
  viewCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  viewCartText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textInverse,
  },
});

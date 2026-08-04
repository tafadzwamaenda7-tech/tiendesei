import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useApp, CartItemType } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

export default function FoodCartScreen() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();
  const safeBack = useSafeBack();
  const { cart, updateQuantity, removeFromCart } = useApp();
  const [orderNotes, setOrderNotes] = useState('');

  const grouped = cart
    .filter((c) => c.mode === 'eat')
    .reduce(
      (acc, item) => {
        (acc[item.vendor] = acc[item.vendor] || []).push(item);
        return acc;
      },
      {} as Record<string, CartItemType[]>
    );

  const allItems = Object.values(grouped).flat();
  const subtotal = allItems.reduce((sum, item) => sum + item.price.usd * item.qty, 0);
  const deliveryFee = 2.0;
  const tax = subtotal * 0.15;
  const total = subtotal + deliveryFee + tax;
  const totalItemCount = allItems.reduce((sum, item) => sum + item.qty, 0);

  const firstVendor = Object.keys(grouped)[0];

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
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => safeBack()}
          style={s.backBtn}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Your Cart</Text>
        <View style={{ width: 44 }} />
      </View>

      {allItems.length === 0 ? (
        <View style={s.emptyState}>
          <View style={s.emptyIconWrap}>
            <Icon name="cart-outline" size={40} color={Colors.textTertiary} />
          </View>
          <Text style={s.emptyTitle}>Your cart is empty</Text>
          <Text style={s.emptySubtitle}>Add items from restaurants to get started</Text>
          <TouchableOpacity
            style={s.browseBtn}
            onPress={() => router.push('/eat')}
            activeOpacity={0.85}
            accessibilityLabel="Browse restaurants"
            accessibilityRole="button"
          >
            <Icon name="restaurant" size={18} color={Colors.textInverse} />
            <Text style={s.browseBtnText}>Browse Restaurants</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView
            style={s.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={s.scrollContent}
          >
            {Object.entries(grouped).map(([vendor, items]) => (
              <View key={vendor} style={s.vendorGroup}>
                <View style={s.restaurantBanner}>
                  <View style={s.vendorIconWrap}>
                    <Icon name="restaurant-outline" size={16} color={SemanticColors.eat} />
                  </View>
                  <Text style={s.restaurantName}>{vendor}</Text>
                  <View style={s.countBadge}>
                    <Text style={s.countBadgeText}>{items.length} items</Text>
                  </View>
                </View>

                {items.map((item) => (
                  <View key={item.id + (item.variant || '')} style={s.cartItem}>
                    <View style={s.itemContent}>
                      <View style={s.itemInfo}>
                        <Text style={s.itemName}>{item.name}</Text>
                        {item.variant ? (
                          <View style={s.variantTag}>
                            <Text style={s.variantText}>{item.variant}</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={s.itemPrice}>${(item.price.usd * item.qty).toFixed(2)}</Text>
                    </View>

                    <View style={s.itemActions}>
                      <View style={s.stepper}>
                        <TouchableOpacity
                          style={s.stepperBtn}
                          onPress={() => {
                            haptics.impact('light');
                            updateQuantity(item.id, item.variant, item.qty - 1);
                          }}
                          activeOpacity={0.7}
                          accessibilityLabel="Decrease quantity"
                          accessibilityRole="button"
                        >
                          <Icon name="remove" size={16} color={Colors.textPrimary} />
                        </TouchableOpacity>
                        <Text style={s.qtyText}>{item.qty}</Text>
                        <TouchableOpacity
                          style={s.stepperBtn}
                          onPress={() => {
                            haptics.impact('light');
                            updateQuantity(item.id, item.variant, item.qty + 1);
                          }}
                          activeOpacity={0.7}
                          accessibilityLabel="Increase quantity"
                          accessibilityRole="button"
                        >
                          <Icon name="add" size={16} color={Colors.textInverse} />
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        style={s.removeBtn}
                        onPress={() => {
                          haptics.impact('light');
                          removeFromCart(item.id);
                        }}
                        activeOpacity={0.7}
                        accessibilityLabel={`Remove ${item.name} from cart`}
                        accessibilityRole="button"
                      >
                        <Icon name="trash-outline" size={16} color={Colors.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}

                {/* Add More Items Button */}
                <TouchableOpacity
                  style={s.addMoreBtn}
                  activeOpacity={0.7}
                  onPress={() => router.push('/eat')}
                >
                  <Icon name="add-circle-outline" size={18} color={SemanticColors.eat} />
                  <Text style={s.addMoreText}>Add More Items</Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* Order Notes */}
            <View style={s.notesCard}>
              <View style={s.notesHeader}>
                <Icon name="document-text-outline" size={18} color={SemanticColors.eat} />
                <Text style={s.notesLabel}>Order Notes</Text>
              </View>
              <TextInput
                style={s.notesInput}
                placeholder="Special instructions (e.g., no onions, extra sauce)"
                placeholderTextColor={Colors.textTertiary}
                value={orderNotes}
                onChangeText={setOrderNotes}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Order Summary */}
            <View style={s.summaryCard}>
              <Text style={s.summaryTitle}>Order Summary</Text>
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Subtotal ({totalItemCount} items)</Text>
                <Text style={s.summaryValue}>${subtotal.toFixed(2)}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Delivery Fee</Text>
                <Text style={s.summaryValue}>${deliveryFee.toFixed(2)}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Tax (15%)</Text>
                <Text style={s.summaryValue}>${tax.toFixed(2)}</Text>
              </View>
              <View style={s.summaryDivider} />
              <View style={s.summaryTotalRow}>
                <Text style={s.summaryTotal}>Total</Text>
                <Text style={s.summaryTotal}>${total.toFixed(2)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={s.bottomBar}>
            <View style={s.bottomBarInfo}>
              <Text style={s.bottomBarTotal}>${total.toFixed(2)}</Text>
              <Text style={s.bottomBarItems}>{totalItemCount} items</Text>
            </View>
            <TouchableOpacity
              style={s.checkoutBtn}
              onPress={() => router.push('/eat/checkout')}
              activeOpacity={0.85}
              accessibilityLabel="Proceed to checkout"
              accessibilityRole="button"
            >
              <Text style={s.checkoutBtnText}>Checkout</Text>
              <Icon name="forward" size={16} color={Colors.textInverse} />
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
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
  headerTitle: {
    ...Typography.headline,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.s,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  emptyTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  browseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.m,
    minHeight: 48,
  },
  browseBtnText: {
    ...Typography.buttonPrimary,
  },
  vendorGroup: {
    marginBottom: Spacing.m,
  },
  restaurantBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  vendorIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  restaurantName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    flex: 1,
  },
  countBadge: {
    backgroundColor: SemanticColors.eatLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
  },
  countBadgeText: {
    ...Typography.caption2,
    color: SemanticColors.eat,
    fontWeight: '600',
    textTransform: 'none',
    letterSpacing: 0,
  },
  cartItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  itemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.s,
  },
  itemInfo: {
    flex: 1,
    marginRight: Spacing.m,
  },
  itemName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  variantTag: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
    alignSelf: 'flex-start',
    marginTop: Spacing.xxxs,
  },
  variantText: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  itemPrice: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.primary,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    padding: Spacing.xxxs,
    gap: Spacing.xs,
  },
  stepperBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eat,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 28,
    textAlign: 'center',
  },
  removeBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    backgroundColor: Colors.surface,
  },
  addMoreText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: SemanticColors.eat,
  },
  notesCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.s,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  notesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  notesLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  notesInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    ...Typography.subhead,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 80,
    paddingTop: Spacing.s,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.s,
    marginBottom: Spacing.xxl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  summaryTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.s,
  },
  summaryLabel: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },
  summaryValue: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.s,
  },
  summaryTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTotal: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.m,
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.l,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  bottomBarInfo: {
    flex: 1,
  },
  bottomBarTotal: {
    ...Typography.title2,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  bottomBarItems: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.xl,
    minHeight: 48,
  },
  checkoutBtnText: {
    ...Typography.buttonPrimary,
  },
});

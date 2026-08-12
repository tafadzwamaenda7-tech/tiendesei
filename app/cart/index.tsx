import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Toast } from '../../src/components/Toast';
import { useApp } from '../../src/store/AppContext';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

export default function CartScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const {
    cart,
    removeFromCart,
    decrementQuantity,
    updateQuantity,
    clearCart,
    cartReservation,
    reservationMinutesLeft,
    holdCartReservation,
    groupBuy,
    groupBuyTotalUsd,
    groupBuySavingsUsd,
  } = useApp();

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price.usd * item.qty, 0),
    [cart]
  );

  const deliveryFee = cart.length > 0 ? 2.0 : 0;
  const effectiveSubtotal = groupBuy.active ? groupBuyTotalUsd : subtotal;
  const tax = effectiveSubtotal * 0.15;
  const grandTotal = effectiveSubtotal + deliveryFee + tax - discount;
  const totalItemCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const isEmpty = cart.length === 0;

  const vendorGroups = useMemo(() => {
    const groups: Record<string, typeof cart> = {};
    cart.forEach((item) => {
      if (!groups[item.vendor]) groups[item.vendor] = [];
      groups[item.vendor].push(item);
    });
    return groups;
  }, [cart]);

  const vendorSubtotals = useMemo(() => {
    const subs: Record<string, number> = {};
    Object.entries(vendorGroups).forEach(([vendor, items]) => {
      subs[vendor] = items.reduce((sum, item) => sum + item.price.usd * item.qty, 0);
    });
    return subs;
  }, [vendorGroups]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      setToastMessage(message);
      setToastType(type);
      setToastVisible(true);
    },
    []
  );

  const handleApplyPromo = useCallback(() => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'SAVE10') {
      const promoDiscount = subtotal * 0.1;
      setDiscount(promoDiscount);
      setAppliedPromo(code);
      showToast('Promo code applied!', 'success');
    } else {
      setDiscount(0);
      setAppliedPromo(null);
      showToast('Invalid promo code', 'error');
    }
  }, [promoCode, subtotal, showToast]);

  const handleClearCart = useCallback(() => {
    Alert.alert('Clear Cart', 'Are you sure you want to remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearCart() },
    ]);
  }, [clearCart]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader width="30%" height={24} style={{ marginLeft: 12 }} />
          </View>
          {Array.from({ length: 3 }).map((_, i) => (
            <View key={i} style={{ marginTop: 16 }}>
              <SkeletonLoader height={100} borderRadius={8} />
            </View>
          ))}
          <SkeletonLoader height={48} style={{ marginTop: 16, borderRadius: 8 }} />
          <SkeletonLoader height={160} style={{ marginTop: 12, borderRadius: 8 }} />
        </View>
      </View>
    );
  }

  if (isEmpty) {
    return (
      <View style={s.safe}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>Your Cart</Text>
          </View>
          <View style={s.headerSpacer} />
        </View>

        <View style={s.emptyState}>
          <View style={s.emptyIconCircle}>
            <Icon name="cart" size={48} color={Colors.textTertiary} />
          </View>
          <Text style={s.emptyTitle}>Your cart is empty</Text>
          <Text style={s.emptySubtitle}>Add items from Shop, Eat, or Ride to get started</Text>
          <TouchableOpacity style={s.emptyBtn} onPress={() => safeBack()} activeOpacity={0.85}>
            <Text style={s.emptyBtnText}>Browse Services</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={s.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Text style={s.headerTitle}>Your Cart</Text>
            <View style={s.countBadge}>
              <Text style={s.countBadgeText}>{totalItemCount}</Text>
            </View>
          </View>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {Object.entries(vendorGroups).map(([vendor, items]) => (
            <View key={vendor} style={s.vendorGroup}>
              <View style={s.vendorCard}>
                <View style={s.vendorHeader}>
                  <View style={s.vendorIconCircle}>
                    <Icon name="store" size={14} color={Colors.primary} />
                  </View>
                  <Text style={s.vendorName}>{vendor}</Text>
                  <Text style={s.vendorSubtotal}>${vendorSubtotals[vendor]?.toFixed(2)}</Text>
                </View>

                {items.map((item) => (
                  <View key={item.id + (item.variant || '')} style={s.cartItemCard}>
                    <View style={s.cartItemRow}>
                      <View style={s.itemImagePlaceholder}>
                        {item.image ? (
                          <Text style={s.itemImageText}>IMG</Text>
                        ) : (
                          <Icon name="image" size={24} color={Colors.textTertiary} />
                        )}
                      </View>
                      <View style={s.itemDetails}>
                        <Text style={s.itemName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        {item.variant && <Text style={s.itemVariant}>{item.variant}</Text>}
                        <Text style={s.itemUnitPrice}>${item.price.usd.toFixed(2)} each</Text>
                      </View>
                      <TouchableOpacity
                        style={s.removeBtn}
                        onPress={() => removeFromCart(item.id)}
                        activeOpacity={0.7}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Icon name="close" size={14} color={Colors.error} />
                      </TouchableOpacity>
                    </View>

                    <View style={s.qtyPriceRow}>
                      <View style={s.qtyStepper}>
                        <TouchableOpacity
                          onPress={() => decrementQuantity(item.id, item.variant)}
                          style={s.qtyBtn}
                          activeOpacity={0.7}
                        >
                          <Icon name="remove" size={14} color={Colors.textSecondary} />
                        </TouchableOpacity>
                        <Text style={s.qtyValue}>{item.qty}</Text>
                        <TouchableOpacity
                          onPress={() => updateQuantity(item.id, item.variant, item.qty + 1)}
                          style={[s.qtyBtn, s.qtyBtnFilled]}
                          activeOpacity={0.7}
                        >
                          <Icon name="add" size={14} color={Colors.white} />
                        </TouchableOpacity>
                      </View>
                      <Text style={s.itemPrice}>${(item.price.usd * item.qty).toFixed(2)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))}

          {cartReservation ? (
            <TouchableOpacity
              style={s.reserveBanner}
              activeOpacity={0.8}
              onPress={() => holdCartReservation()}
            >
              <View style={s.reserveIcon}>
                <Icon name="lock-closed" size={14} color={Colors.warning} />
              </View>
              <View style={s.reserveInfo}>
                <Text style={s.reserveTitle}>
                  {totalItemCount} item{totalItemCount !== 1 ? 's' : ''} reserved
                </Text>
                <Text style={s.reserveSubtitle}>
                  Expiring in {reservationMinutesLeft} min · tap to refresh hold
                </Text>
              </View>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={s.reserveBanner}
              activeOpacity={0.8}
              onPress={() => holdCartReservation()}
            >
              <View style={s.reserveIcon}>
                <Icon name="shield-checkmark" size={14} color={Colors.primary} />
              </View>
              <View style={s.reserveInfo}>
                <Text style={s.reserveTitle}>Hold my items</Text>
                <Text style={s.reserveSubtitle}>
                  Reserve stock for 10 minutes while you finish up
                </Text>
              </View>
            </TouchableOpacity>
          )}

          <View style={s.promoCard}>
            <View style={s.promoHeader}>
              <Icon name="pricetag" size={16} color={Colors.primary} />
              <Text style={s.promoLabel}>Promo Code</Text>
            </View>
            <View style={s.promoRow}>
              <TextInput
                style={s.promoInput}
                placeholder="Enter code"
                placeholderTextColor={Colors.textTertiary}
                value={promoCode}
                onChangeText={setPromoCode}
                autoCapitalize="characters"
                editable={!appliedPromo}
              />
              {appliedPromo ? (
                <TouchableOpacity
                  style={s.promoRemoveBtn}
                  onPress={() => {
                    setAppliedPromo(null);
                    setDiscount(0);
                    setPromoCode('');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={s.promoRemoveText}>Remove</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={s.promoApplyBtn}
                  onPress={handleApplyPromo}
                  activeOpacity={0.85}
                >
                  <Text style={s.promoApplyText}>Apply</Text>
                </TouchableOpacity>
              )}
            </View>
            {appliedPromo && (
              <View style={s.promoAppliedRow}>
                <Icon name="checkmark-circle" size={16} color={Colors.success} />
                <Text style={s.promoAppliedText}>{appliedPromo} applied — 10% off</Text>
              </View>
            )}
          </View>

          <View style={s.summaryCard}>
            <Text style={s.summaryTitle}>Order Summary</Text>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Subtotal</Text>
              <Text style={s.summaryValue}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Delivery</Text>
              <Text style={s.summaryValue}>${deliveryFee.toFixed(2)}</Text>
            </View>
            <View style={s.summaryRow}>
              <Text style={s.summaryLabel}>Tax (15%)</Text>
              <Text style={s.summaryValue}>${tax.toFixed(2)}</Text>
            </View>
            {discount > 0 && (
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Discount</Text>
                <Text style={s.discountValue}>-${discount.toFixed(2)}</Text>
              </View>
            )}
            {groupBuy.active && groupBuySavingsUsd > 0 && (
              <View style={s.summaryRow}>
                <Text style={s.summaryLabel}>Group Buy ({groupBuy.participants} people)</Text>
                <Text style={s.discountValue}>-${groupBuySavingsUsd.toFixed(2)}</Text>
              </View>
            )}
            <View style={s.summaryDivider} />
            <View style={s.summaryRow}>
              <Text style={s.totalLabel}>Total</Text>
              <Text style={s.totalValue}>${grandTotal.toFixed(2)}</Text>
            </View>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>

        <View style={s.bottomBar}>
          <View style={s.bottomPriceRow}>
            <View>
              <Text style={s.bottomTotalLabel}>Total</Text>
              <Text style={s.bottomTotalValue}>${grandTotal.toFixed(2)}</Text>
            </View>
            <TouchableOpacity
              style={s.checkoutBtn}
              onPress={() => router.push('/checkout')}
              activeOpacity={0.85}
            >
              <Text style={s.checkoutBtnText}>Checkout</Text>
              <Icon name="arrow-forward" size={18} color={Colors.white} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={s.clearBtn} onPress={handleClearCart} activeOpacity={0.7}>
            <Text style={s.clearBtnText}>Clear Cart</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  headerTitle: {
    ...Typography.title3,
  },
  headerSpacer: {
    width: 44,
  },
  countBadge: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  countBadgeText: {
    ...Typography.caption2,
    color: Colors.white,
    textTransform: 'none',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.l,
  },
  vendorGroup: {
    marginBottom: Spacing.m,
  },
  vendorCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  vendorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
    paddingBottom: Spacing.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
  },
  vendorIconCircle: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vendorName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    flex: 1,
  },
  vendorSubtotal: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  cartItemCard: {
    marginBottom: Spacing.s,
  },
  cartItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  itemImageText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '600',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  itemVariant: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
  },
  itemUnitPrice: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderLight,
  },
  qtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    padding: Spacing.xxs,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnFilled: {
    backgroundColor: Colors.primary,
  },
  qtyValue: {
    ...Typography.headline,
    color: Colors.textPrimary,
    minWidth: 32,
    textAlign: 'center',
  },
  itemPrice: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  reserveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadow.xs,
  },
  reserveIcon: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reserveInfo: {
    flex: 1,
  },
  reserveTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  reserveSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: 1,
  },
  promoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadow.xs,
  },
  promoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  promoLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  promoRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  promoInput: {
    flex: 1,
    height: 48,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    ...Typography.body,
    color: Colors.textPrimary,
  },
  promoApplyBtn: {
    height: 48,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoApplyText: {
    ...Typography.buttonPrimary,
    fontSize: 15,
  },
  promoRemoveBtn: {
    height: 48,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoRemoveText: {
    ...Typography.buttonSecondary,
    fontSize: 15,
    color: Colors.error,
  },
  promoAppliedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.borderLight,
  },
  promoAppliedText: {
    ...Typography.subhead,
    color: Colors.success,
    fontWeight: '500',
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    ...Shadow.sm,
  },
  summaryTitle: {
    ...Typography.headline,
    marginBottom: Spacing.m,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  summaryLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  summaryValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  discountValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.success,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.m,
  },
  totalLabel: {
    ...Typography.headline,
  },
  totalValue: {
    ...Typography.title2,
    color: Colors.primary,
  },
  bottomBar: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  bottomPriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  bottomTotalLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  bottomTotalValue: {
    ...Typography.title2,
    color: Colors.textPrimary,
  },
  checkoutBtn: {
    flexDirection: 'row',
    height: 52,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
  },
  checkoutBtnText: {
    ...Typography.buttonPrimary,
    fontSize: 16,
  },
  clearBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.s,
  },
  clearBtnText: {
    ...Typography.subhead,
    color: Colors.error,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIconCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: {
    ...Typography.title3,
    marginBottom: Spacing.s,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  emptyBtn: {
    height: 52,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: {
    ...Typography.buttonPrimary,
    fontSize: 16,
  },
});

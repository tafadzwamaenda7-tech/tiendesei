import { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Icon } from '../../src/components/Icon';
import { Spacing, BorderRadius } from '../../src/theme/spacing';
import { Typography } from '../../src/theme/typography';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import type { BundleSuggestion } from '../../src/store/AppContext';

export default function GlobalCartScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartSubtotalUsd,
    cartReservation,
    reservationMinutesLeft,
    holdCartReservation,
    releaseCartReservation,
    bundleSuggestions,
    applyBundleToCart,
    groupBuy,
    startGroupBuy,
    endGroupBuy,
    groupBuyTotalUsd,
    groupBuySavingsUsd,
    placeOrder,
    createOrderEscrow,
    clearCart,
  } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const cartByMerchant = useMemo(() => {
    const grouped: Record<string, typeof cart> = {};
    cart.forEach((item) => {
      const key = item.vendor || 'Other';
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(item);
    });
    return grouped;
  }, [cart]);

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price.usd * item.qty, 0);
  const totalZig = cart.reduce((sum, item) => sum + item.price.zig * item.qty, 0);

  const getMerchantSubtotal = (items: typeof cart) =>
    items.reduce((sum, item) => sum + item.price.usd * item.qty, 0);

  const getMerchantSubtotalZig = (items: typeof cart) =>
    items.reduce((sum, item) => sum + item.price.zig * item.qty, 0);

  const handleCheckout = () => {
    const subtotal = groupBuy.active ? groupBuyTotalUsd : cartSubtotalUsd;
    const deliveryFee = 2.5;
    const tax = Math.round(subtotal * 0.15 * 100) / 100;
    const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;
    Alert.alert(
      'Checkout',
      `Place order for ${totalItems} items across ${Object.keys(cartByMerchant).length} merchants? Total: $${total.toFixed(2)}`,
      [
        {
          text: 'Confirm',
          onPress: () => {
            holdCartReservation();
            const orderId = placeOrder({
              items: cart,
              subtotal,
              deliveryFee,
              tax,
              total,
              paymentMethod: 'USD',
              deliveryAddress: 'Home',
              fulfillmentMode: 'delivery',
            });
            createOrderEscrow(
              orderId,
              'shop',
              {
                payeeId: 'merchant_ucp',
                payeeName: 'UCP Merchants',
                role: 'vendor',
                amount: total,
              },
              total
            );
            clearCart();
            releaseCartReservation();
            endGroupBuy();
            Alert.alert(
              'Success',
              `Order ${orderId} placed! Escrow held for $${total.toFixed(2)} until delivery confirms.`
            );
          },
        },
        { text: 'Cancel' },
      ]
    );
  };

  const renderBundleCard = (suggestion: BundleSuggestion) => (
    <View key={suggestion.id} style={styles.bundleCard}>
      <View style={styles.bundleIconWrap}>
        <Icon name="git-network" size={20} color={Colors.primary} />
      </View>
      <View style={styles.bundleInfo}>
        <Text style={styles.bundleTitle}>{suggestion.title}</Text>
        <Text style={styles.bundleDesc}>{suggestion.description}</Text>
        <View style={styles.bundlePriceRow}>
          <Text style={styles.bundleBase}>${suggestion.baseTotalUsd.toFixed(2)}</Text>
          <Text style={styles.bundleSave}>
            ${suggestion.savingsUsd.toFixed(2)} off ({suggestion.savingsPct}%)
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.applyBtn}
        activeOpacity={0.8}
        onPress={() => {
          applyBundleToCart(suggestion);
          Alert.alert('Bundle applied', 'Bundle items added to your cart.');
        }}
      >
        <Text style={styles.applyBtnText}>Apply</Text>
      </TouchableOpacity>
    </View>
  );

  const renderGroupBuyCard = () => (
    <View style={styles.bundleCard}>
      <View style={styles.bundleIconWrap}>
        <Icon name="people" size={20} color={Colors.success} />
      </View>
      <View style={styles.bundleInfo}>
        <Text style={styles.bundleTitle}>Group Buy</Text>
        {groupBuy.active ? (
          <>
            <Text style={styles.bundleDesc}>
              {groupBuy.participants} participants · {groupBuy.discountPct}% off cart
            </Text>
            <Text style={styles.bundleSave}>
              Save ${groupBuySavingsUsd.toFixed(2)} → ${groupBuyTotalUsd.toFixed(2)}
            </Text>
          </>
        ) : (
          <Text style={styles.bundleDesc}>Invite 2+ people to unlock up to 30% off this cart.</Text>
        )}
      </View>
      {groupBuy.active ? (
        <TouchableOpacity style={styles.applyBtnOutline} activeOpacity={0.8} onPress={endGroupBuy}>
          <Text style={styles.applyBtnOutlineText}>End</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.applyBtn}
          activeOpacity={0.8}
          onPress={() => startGroupBuy(3)}
        >
          <Text style={styles.applyBtnText}>Start</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <LinearGradient
        colors={[Colors.primary, Colors.primaryLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.emptyIconWrap}
      >
        <Icon name="cart-outline" size={48} color={Colors.white} />
      </LinearGradient>
      <Text style={styles.emptyTitle}>Your cart is empty</Text>
      <Text style={styles.emptySubtitle}>
        Browse products from multiple merchants{'\n'}and add them to your global cart
      </Text>
      <TouchableOpacity activeOpacity={0.7} onPress={() => safeBack()}>
        <LinearGradient
          colors={[Colors.primary, Colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.emptyBtn}
        >
          <Text style={styles.emptyBtnText}>Browse Merchants</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderMerchantSection = (merchantName: string, items: typeof cart) => {
    const subtotal = getMerchantSubtotal(items);
    const subtotalZig = getMerchantSubtotalZig(items);
    const deliveryFee = 2.5;

    return (
      <View key={merchantName} style={styles.merchantSection}>
        <View style={styles.merchantHeader}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.merchantIcon}
          >
            <Icon name="storefront" size={20} color={Colors.white} />
          </LinearGradient>
          <View style={styles.merchantInfo}>
            <View style={styles.merchantNameRow}>
              <Text style={styles.merchantName}>{merchantName}</Text>
              <Icon name="checkmark-circle" size={16} color={Colors.success} />
            </View>
            <Text style={styles.merchantLocation}>{items[0].mode} · in your cart</Text>
          </View>
          <View style={styles.merchantBadge}>
            <Text style={styles.merchantBadgeText}>
              {items.length} item{items.length > 1 ? 's' : ''}
            </Text>
          </View>
        </View>

        {items.map((item) => (
          <View key={`${item.id}-${item.variant || ''}`} style={styles.cartItem}>
            <View style={styles.itemImagePlaceholder}>
              <Icon name="cube-outline" size={28} color={Colors.primary} />
            </View>
            <View style={styles.itemDetails}>
              <Text style={styles.itemName}>{item.name}</Text>
              {item.variant ? <Text style={styles.itemDesc}>{item.variant}</Text> : null}
              <Text style={styles.itemPrice}>
                ${item.price.usd.toFixed(2)}
                {item.price.zig ? ` / ZW$${item.price.zig}` : ''}
              </Text>
            </View>
            <View style={styles.quantityControls}>
              <TouchableOpacity
                onPress={() => updateQuantity(item.id, item.variant, item.qty - 1)}
                style={styles.qtyBtn}
                activeOpacity={0.7}
              >
                <Icon name="remove" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{item.qty}</Text>
              <TouchableOpacity
                onPress={() => updateQuantity(item.id, item.variant, item.qty + 1)}
                style={styles.qtyBtn}
                activeOpacity={0.7}
              >
                <Icon name="add" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => removeFromCart(item.id)}
              style={styles.removeBtn}
              activeOpacity={0.7}
            >
              <Icon name="trash-outline" size={18} color={Colors.error} />
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.merchantSummary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>
              ${subtotal.toFixed(2)} / ZW${subtotalZig}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>${deliveryFee.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryRowTotal]}>
            <Text style={styles.summaryTotalLabel}>Merchant Total</Text>
            <Text style={styles.summaryTotalValue}>${(subtotal + deliveryFee).toFixed(2)}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader height={30} width="40%" style={{ marginBottom: 16 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[Colors.textPrimary, '#1E293B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Global Cart</Text>
          <Text style={styles.headerSubtitle}>
            {totalItems} item{totalItems !== 1 ? 's' : ''} across{' '}
            {Object.keys(cartByMerchant).length} merchant
            {Object.keys(cartByMerchant).length !== 1 ? 's' : ''}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {cart.length === 0
          ? renderEmptyState()
          : Object.entries(cartByMerchant).map(([merchantName, items]) =>
              renderMerchantSection(merchantName, items)
            )}

        {cart.length > 0 && (
          <>
            {cartReservation && (
              <View style={styles.reservationBanner}>
                <Icon name="lock-closed" size={16} color={Colors.warning} />
                <Text style={styles.reservationText}>
                  {cartReservation.items.length} item
                  {cartReservation.items.length !== 1 ? 's' : ''} reserved — expiring in{' '}
                  {reservationMinutesLeft} min
                </Text>
              </View>
            )}

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>Smart Bundles</Text>
              <Text style={styles.sectionHeaderHint}>Auto-suggested</Text>
            </View>
            {bundleSuggestions.map((suggestion) => renderBundleCard(suggestion))}
            {renderGroupBuyCard()}
          </>
        )}

        {cart.length > 0 && (
          <View style={styles.totalCard}>
            <LinearGradient
              colors={[Colors.primary, Colors.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.totalGradient}
            >
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Items</Text>
                <Text style={styles.totalValue}>{totalItems}</Text>
              </View>
              <View style={styles.totalDivider} />
              {groupBuy.active && groupBuySavingsUsd > 0 && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Group Buy Discount</Text>
                  <Text style={styles.totalSave}>-${groupBuySavingsUsd.toFixed(2)}</Text>
                </View>
              )}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Grand Total (USD)</Text>
                <Text style={styles.totalValueLarge}>
                  ${(groupBuy.active ? groupBuyTotalUsd : totalAmount).toFixed(2)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Grand Total (ZW$)</Text>
                <Text style={styles.totalValueLarge}>ZW${totalZig}</Text>
              </View>
            </LinearGradient>
          </View>
        )}
      </ScrollView>

      {cart.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleCheckout} activeOpacity={0.7} style={{ flex: 1 }}>
            <LinearGradient
              colors={[Colors.primary, Colors.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.checkoutBtn}
            >
              <Icon name="card-outline" size={22} color={Colors.white} />
              <Text style={styles.checkoutText}>Checkout All</Text>
              <Text style={styles.checkoutTotal}>
                ${(groupBuy.active ? groupBuyTotalUsd : totalAmount).toFixed(2)}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingTop: 48,
    paddingBottom: 20,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...Typography.title3, fontWeight: '700', color: Colors.white },
  headerSubtitle: { ...Typography.footnote, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  container: { flex: 1 },
  contentContainer: { padding: Spacing.m, paddingBottom: 40 },
  merchantSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    marginBottom: Spacing.m,
    overflow: 'hidden',
  },
  merchantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
  },
  merchantIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantInfo: { flex: 1, marginLeft: Spacing.ms },
  merchantNameRow: { flexDirection: 'row', alignItems: 'center' },
  merchantName: { ...Typography.callout, fontWeight: '700', color: Colors.textPrimary },
  merchantLocation: { ...Typography.caption1, color: '#64748B', marginTop: 2 },
  merchantBadge: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
  },
  merchantBadgeText: { ...Typography.caption1, fontWeight: '600', color: '#64748B' },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
  },
  itemImagePlaceholder: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemDetails: { flex: 1, marginLeft: Spacing.ms },
  itemName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  itemDesc: { ...Typography.caption1, color: '#64748B', marginTop: 2 },
  itemPrice: { ...Typography.footnote, fontWeight: '600', color: Colors.primary, marginTop: 4 },
  quantityControls: { flexDirection: 'row', alignItems: 'center', marginLeft: Spacing.s },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  qtyText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginHorizontal: Spacing.ms,
    minWidth: 20,
    textAlign: 'center',
  },
  removeBtn: { marginLeft: Spacing.ms, padding: Spacing.xxs },
  merchantSummary: { padding: Spacing.m, backgroundColor: Colors.background },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xxs,
  },
  summaryLabel: { ...Typography.footnote, color: '#64748B' },
  summaryValue: { ...Typography.footnote, color: Colors.textPrimary, fontWeight: '500' },
  summaryRowTotal: {
    marginTop: 8,
    paddingTop: 8,
  },
  summaryTotalLabel: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  summaryTotalValue: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  totalCard: {
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    marginTop: 4,
  },
  totalGradient: { padding: Spacing.ml },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xxs,
  },
  totalDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginVertical: Spacing.sm,
  },
  totalLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  totalValue: { ...Typography.callout, fontWeight: '700', color: Colors.white },
  totalSave: { ...Typography.callout, fontWeight: '700', color: Colors.success },
  totalValueLarge: { ...Typography.title3, fontWeight: '800', color: Colors.white },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.s,
    marginBottom: Spacing.s,
  },
  sectionHeader: { ...Typography.callout, fontWeight: '700', color: Colors.textPrimary },
  sectionHeaderHint: { ...Typography.caption2, color: Colors.textTertiary },
  reservationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: '#FEF3C7',
    borderRadius: BorderRadius.m,
    padding: Spacing.sm,
    marginBottom: Spacing.m,
  },
  reservationText: { ...Typography.caption1, color: '#B45309', flex: 1 },
  bundleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  bundleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bundleInfo: { flex: 1, marginLeft: Spacing.ms },
  bundleTitle: { ...Typography.callout, fontWeight: '700', color: Colors.textPrimary },
  bundleDesc: { ...Typography.caption1, color: '#64748B', marginTop: 2 },
  bundlePriceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginTop: 4 },
  bundleBase: {
    ...Typography.footnote,
    fontWeight: '600',
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  bundleSave: { ...Typography.footnote, fontWeight: '700', color: Colors.success },
  applyBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
  },
  applyBtnText: { ...Typography.caption1, fontWeight: '700', color: Colors.white },
  applyBtnOutline: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
  },
  applyBtnOutlineText: { ...Typography.caption1, fontWeight: '700', color: Colors.primary },
  footer: {
    padding: Spacing.m,
    paddingBottom: Spacing.xl,
    backgroundColor: Colors.surface,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
  },
  checkoutText: {
    ...Typography.callout,
    fontWeight: '700',
    color: Colors.white,
    marginLeft: 10,
    marginRight: Spacing.ms,
  },
  checkoutTotal: { ...Typography.callout, fontWeight: '800', color: Colors.white },
  emptyState: { alignItems: 'center', paddingTop: 60, paddingHorizontal: Spacing.ml },
  emptyIconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.ml,
  },
  emptyTitle: {
    ...Typography.title3,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  emptyBtn: { paddingHorizontal: 28, paddingVertical: 14, borderRadius: BorderRadius.m },
  emptyBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
});

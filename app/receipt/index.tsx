import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/store/AppContext';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

export default function ReceiptScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { currentOrder, clearOrder } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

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

  const receipt = currentOrder
    ? {
        orderNumber: currentOrder.id,
        date: currentOrder.createdAt,
        items: currentOrder.items.map((i) => ({
          name: i.name + (i.variant ? ` (${i.variant})` : ''),
          qty: i.qty,
          price: i.price.usd,
        })),
        subtotal: currentOrder.subtotal,
        deliveryFee: currentOrder.deliveryFee,
        tax: currentOrder.tax,
        discount: 0,
        grandTotal: currentOrder.total,
        paymentMethod: currentOrder.paymentMethod,
      }
    : null;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Receipt</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {!receipt ? (
            <View style={s.emptyState}>
              <View style={s.emptyIconWrap}>
                <Icon name="receipt-outline" size={48} color={Colors.textTertiary} />
              </View>
              <Text style={s.emptyTitle}>No recent order</Text>
              <Text style={s.emptySubtitle}>Place an order to see your receipt here.</Text>
              <TouchableOpacity
                style={s.doneBtn}
                onPress={() => router.replace('/')}
                activeOpacity={0.85}
              >
                <Text style={s.doneBtnText}>Go Home</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={s.statusCard}>
                <View style={s.checkCircle}>
                  <Icon name="checkmark" size={32} color={Colors.white} />
                </View>
                <Text style={s.statusTitle}>Order Confirmed</Text>
                <Text style={s.orderNumber}>{receipt.orderNumber}</Text>
              </View>

              <View style={s.orderInfoCard}>
                <View style={s.infoRow}>
                  <Text style={s.infoLabel}>Date</Text>
                  <Text style={s.infoValue}>{receipt.date}</Text>
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Items</Text>
                <View style={s.itemsCard}>
                  {receipt.items.map((item, idx) => (
                    <View
                      key={idx}
                      style={[s.itemRow, idx < receipt.items.length - 1 && s.itemRowBorder]}
                    >
                      <View style={s.itemInfo}>
                        <Text style={s.itemName}>{item.name}</Text>
                        <Text style={s.itemQty}>Qty: {item.qty}</Text>
                      </View>
                      <Text style={s.itemPrice}>${(item.price * item.qty).toFixed(2)}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Price Breakdown</Text>
                <View style={s.priceCard}>
                  <View style={s.priceRow}>
                    <Text style={s.priceLabel}>Subtotal</Text>
                    <Text style={s.priceValue}>${receipt.subtotal.toFixed(2)}</Text>
                  </View>
                  <View style={s.priceRow}>
                    <Text style={s.priceLabel}>Delivery Fee</Text>
                    <Text style={s.priceValue}>${receipt.deliveryFee.toFixed(2)}</Text>
                  </View>
                  <View style={s.priceRow}>
                    <Text style={s.priceLabel}>Tax (15%)</Text>
                    <Text style={s.priceValue}>${receipt.tax.toFixed(2)}</Text>
                  </View>
                  {receipt.discount > 0 && (
                    <View style={s.priceRow}>
                      <Text style={s.priceLabel}>Discount</Text>
                      <Text style={[s.priceValue, { color: Colors.success }]}>
                        -${receipt.discount.toFixed(2)}
                      </Text>
                    </View>
                  )}

                  <View style={s.priceDivider} />

                  <View style={s.priceRow}>
                    <Text style={s.totalLabel}>Total Paid</Text>
                    <Text style={s.totalValue}>${receipt.grandTotal.toFixed(2)}</Text>
                  </View>
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Payment Method</Text>
                <View style={s.paymentCard}>
                  <View style={s.paymentIcon}>
                    <Icon name="wallet" size={20} color={Colors.primary} />
                  </View>
                  <View style={s.paymentInfo}>
                    <Text style={s.paymentMethod}>Paid via</Text>
                    <Text style={s.paymentDetail}>{receipt.paymentMethod}</Text>
                  </View>
                  <Icon name="checkmark-circle" size={20} color={Colors.success} />
                </View>
              </View>

              <View style={s.section}>
                <TouchableOpacity
                  style={s.doneFullBtn}
                  onPress={() => {
                    clearOrder();
                    router.replace('/');
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={s.doneFullBtnText}>Done</Text>
                </TouchableOpacity>
              </View>

              <View style={s.supportLink}>
                <Icon name="help-circle-outline" size={16} color={Colors.textTertiary} />
                <Text style={s.supportText}>Need help? </Text>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={s.supportLinkText}>Contact Support</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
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
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  statusCard: {
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    padding: Spacing.l,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.successMuted,
  },
  checkCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  statusTitle: {
    ...Typography.title3,
    color: Colors.success,
    marginBottom: Spacing.xxs,
  },
  orderNumber: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  orderInfoCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  infoLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  infoValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  itemsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 48,
  },
  itemRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  itemInfo: {
    flex: 1,
    marginRight: Spacing.ms,
  },
  itemName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  itemQty: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  itemPrice: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  priceCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
    minHeight: 32,
  },
  priceLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  priceValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  priceDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.s,
  },
  totalLabel: {
    ...Typography.headline,
  },
  totalValue: {
    ...Typography.title2,
    color: Colors.primary,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 64,
    ...Shadow.xs,
  },
  paymentIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentMethod: {
    ...Typography.caption1,
  },
  paymentDetail: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: Spacing.xxxs,
  },
  actions: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    gap: Spacing.s,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxxl,
    gap: Spacing.m,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  emptyTitle: {
    ...Typography.title3,
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  doneBtn: {
    marginTop: Spacing.m,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    minHeight: 52,
    justifyContent: 'center',
  },
  doneBtnText: {
    ...Typography.buttonPrimary,
  },
  doneFullBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    minHeight: 52,
    justifyContent: 'center',
    ...Shadow.sm,
  },
  doneFullBtnText: {
    ...Typography.buttonPrimary,
  },
  supportLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.l,
    gap: Spacing.xxs,
  },
  supportText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },
  supportLinkText: {
    ...Typography.subhead,
    color: Colors.info,
    fontWeight: '600',
  },
});

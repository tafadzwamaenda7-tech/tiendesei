import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { getShopProduct } from '../../../src/data/mockData';

const PRODUCT_FALLBACK = {
  id: 'PROD-001',
  name: 'iPhone 15 Pro',
  currentPriceUsd: 899,
  currentShop: 'OK Zimbabwe',
};

const PRICE_COMPARISON = [
  {
    shopId: 'SHOP-005',
    shop: 'P2P Seller John',
    price: 850,
    rating: 4.2,
    location: '789 Mbare St, Harare',
    distance: '5.0 km',
    isBestDeal: true,
  },
  {
    shopId: 'SHOP-001',
    shop: 'OK Zimbabwe',
    price: 899,
    rating: 4.7,
    location: '123 Main St, Harare',
    distance: '1.2 km',
    isBestDeal: false,
  },
  {
    shopId: 'SHOP-002',
    shop: 'Electrosales',
    price: 920,
    rating: 4.5,
    location: '456 High St, Harare',
    distance: '2.5 km',
    isBestDeal: false,
  },
];

const bestDeal = PRICE_COMPARISON.find((entry) => entry.isBestDeal)!;

const maxPrice = Math.max(...PRICE_COMPARISON.map((e) => e.price));
const minPrice = Math.min(...PRICE_COMPARISON.map((e) => e.price));

export default function PriceComparisonScreen() {
  const [loading, setLoading] = useState(true);
  const safeBack = useSafeBack();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const catalogProduct = getShopProduct(id as string);
  const PRODUCT = {
    id: catalogProduct?.id || PRODUCT_FALLBACK.id,
    name: catalogProduct?.name || PRODUCT_FALLBACK.name,
    currentPriceUsd: catalogProduct?.priceUsd ?? PRODUCT_FALLBACK.currentPriceUsd,
    currentShop: catalogProduct?.vendor || PRODUCT_FALLBACK.currentShop,
  };
  const savings = PRODUCT.currentPriceUsd - bestDeal.price;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={44} height={44} borderRadius={12} />
            <SkeletonLoader width={160} height={22} />
            <View style={s.headerBtnPlaceholder} />
          </View>
          <ScrollView
            style={s.scroll}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={s.productCard}>
              <SkeletonLoader width="40%" height={14} />
              <SkeletonLoader width="70%" height={24} style={{ marginTop: 8 }} />
              <SkeletonLoader width="50%" height={16} style={{ marginTop: 8 }} />
              <SkeletonLoader width={80} height={28} style={{ marginTop: 4 }} />
            </View>
            <View style={s.bestDealCard}>
              <SkeletonLoader width="60%" height={20} />
              <SkeletonLoader width="50%" height={24} style={{ marginTop: 8 }} />
              <SkeletonLoader width={80} height={32} style={{ marginTop: 4 }} />
              <SkeletonLoader
                width="100%"
                height={52}
                borderRadius={12}
                style={{ marginTop: 12 }}
              />
            </View>
            <SkeletonLoader width={80} height={14} style={{ marginBottom: 12 }} />
            {[1, 2, 3].map((i) => (
              <View key={i} style={s.shopCard}>
                <View style={{ flex: 1, gap: 8 }}>
                  <SkeletonLoader width="50%" height={18} />
                  <SkeletonLoader width="60%" height={14} />
                  <SkeletonLoader width="70%" height={14} />
                  <SkeletonLoader width="100%" height={4} borderRadius={2} />
                </View>
                <View style={{ alignItems: 'flex-end', gap: 8, marginLeft: 12 }}>
                  <SkeletonLoader width={60} height={22} />
                  <SkeletonLoader width={70} height={36} borderRadius={12} />
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity style={s.headerBtn} onPress={() => safeBack()} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Compare Prices</Text>
          <View style={s.headerBtnPlaceholder} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.productCard}>
            <Text style={s.productLabel}>Comparing prices for</Text>
            <Text style={s.productName}>{PRODUCT.name}</Text>
            <View style={s.currentPriceRow}>
              <Text style={s.currentPriceLabel}>Current price at</Text>
              <Text style={s.currentShopName}>{PRODUCT.currentShop}</Text>
            </View>
            <Text style={s.currentPrice}>${PRODUCT.currentPriceUsd}</Text>
          </View>

          <View style={s.bestDealCard}>
            <View style={s.bestDealHeader}>
              <View style={s.trophyBadge}>
                <Icon name="medal" size={20} color={Colors.success} family="material-community" />
              </View>
              <View style={s.bestDealLabelWrap}>
                <Text style={s.bestDealLabel}>Best Deal</Text>
                <Text style={s.bestDealSavingsText}>Save ${savings}</Text>
              </View>
            </View>
            <Text style={s.bestDealShopName}>{bestDeal.shop}</Text>
            <Text style={s.bestDealPrice}>${bestDeal.price}</Text>
            <View style={s.bestDealDetails}>
              <View style={s.ratingBadge}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={s.ratingBadgeText}>{bestDeal.rating}</Text>
              </View>
              <View style={s.distanceBadge}>
                <Icon name="navigate" size={12} color={Colors.textTertiary} />
                <Text style={s.distanceBadgeText}>{bestDeal.distance}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={s.bestDealBtn}
              activeOpacity={0.8}
              onPress={() => router.push(`/shop/storefront/${bestDeal.shopId}`)}
            >
              <Text style={s.bestDealBtnText}>View Shop</Text>
            </TouchableOpacity>
          </View>

          <Text style={s.sectionTitle}>All Prices</Text>
          {PRICE_COMPARISON.map((entry) => {
            const priceRange = maxPrice - minPrice || 1;
            const barWidth = ((entry.price - minPrice) / priceRange) * 100;

            return (
              <View key={entry.shopId} style={[s.shopCard, entry.isBestDeal && s.shopCardBestDeal]}>
                <View style={s.shopInfo}>
                  <View style={s.shopNameRow}>
                    <Text style={s.shopName}>{entry.shop}</Text>
                    {entry.isBestDeal && (
                      <View style={s.bestDealMiniBadge}>
                        <Text style={s.bestDealMiniBadgeText}>Best Deal</Text>
                      </View>
                    )}
                  </View>
                  <View style={s.ratingRow}>
                    <Icon name="star" size={12} color={Colors.star} />
                    <Text style={s.ratingText}>{entry.rating}</Text>
                  </View>
                  <View style={s.locationRow}>
                    <Icon name="location" size={12} color={Colors.textTertiary} />
                    <Text style={s.locationText}>
                      {entry.location} · {entry.distance}
                    </Text>
                  </View>
                  <View style={s.priceBarTrack}>
                    <View
                      style={[
                        s.priceBarFill,
                        {
                          width: `${Math.max(barWidth, 10)}%`,
                          backgroundColor: entry.isBestDeal ? Colors.success : Colors.primary,
                        },
                      ]}
                    />
                  </View>
                </View>
                <View style={s.priceSection}>
                  <Text style={[s.priceText, entry.isBestDeal && s.priceTextBestDeal]}>
                    ${entry.price}
                  </Text>
                  <TouchableOpacity
                    style={s.viewShopBtn}
                    activeOpacity={0.8}
                    onPress={() => router.push(`/shop/storefront/${entry.shopId}`)}
                  >
                    <Text style={s.viewShopBtnText}>View Shop</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBtnPlaceholder: {
    width: 44,
    height: 44,
  },
  headerTitle: {
    flex: 1,
    ...Typography.headline,
    textAlign: 'center',
  },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l },

  productCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  productLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
  },
  productName: {
    ...Typography.title2,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  currentPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginBottom: Spacing.xs,
  },
  currentPriceLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  currentShopName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  currentPrice: {
    ...Typography.title3,
    color: Colors.textSecondary,
  },

  bestDealCard: {
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.successMuted,
  },
  bestDealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.m,
  },
  trophyBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  bestDealLabelWrap: {
    flex: 1,
  },
  bestDealLabel: {
    ...Typography.headline,
    color: Colors.success,
  },
  bestDealSavingsText: {
    ...Typography.caption1,
    color: Colors.success,
    fontWeight: '600',
    marginTop: Spacing.xxxs,
  },
  bestDealShopName: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  bestDealPrice: {
    ...Typography.title2,
    color: Colors.success,
    marginBottom: Spacing.m,
  },
  bestDealDetails: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    backgroundColor: Colors.starLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  ratingBadgeText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  distanceBadgeText: {
    ...Typography.caption1,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  bestDealBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bestDealBtnText: {
    ...Typography.buttonPrimary,
  },

  sectionTitle: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
    paddingHorizontal: Spacing.xxxs,
  },

  shopCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  shopCardBestDeal: {
    borderWidth: 1.5,
    borderColor: Colors.successMuted,
    backgroundColor: Colors.successLight,
  },
  shopInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  shopNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  shopName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  ratingText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  locationText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    flex: 1,
  },
  priceBarTrack: {
    height: 4,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: Spacing.xs,
  },
  priceBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  viewShopBtn: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.m,
    alignItems: 'center',
    marginTop: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  viewShopBtnText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.primary,
  },

  priceSection: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginLeft: Spacing.m,
    minWidth: 80,
  },
  priceText: {
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  priceTextBestDeal: {
    color: Colors.success,
  },
  bestDealMiniBadge: {
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxxs,
  },
  bestDealMiniBadgeText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.white,
  },
});

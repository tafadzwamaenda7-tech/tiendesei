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
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const CATEGORIES = [
  { id: 'wholesale', label: 'Wholesale' },
  { id: 'manufacturing', label: 'Manufacturing' },
  { id: 'agriculture', label: 'Agriculture' },
  { id: 'services', label: 'Services' },
  { id: 'logistics', label: 'Logistics' },
];

const SUPPLIERS = [
  {
    id: 's1',
    name: 'ZimAgro Supplies',
    rating: 4.8,
    products: 142,
    moq: '50 units',
    location: 'Harare',
    badge: 'verified',
  },
  {
    id: 's2',
    name: 'Cape Mills Co.',
    rating: 4.6,
    products: 87,
    moq: '100 units',
    location: 'Bulawayo',
    badge: 'premium',
  },
  {
    id: 's3',
    name: 'FreshField Distributors',
    rating: 4.2,
    products: 53,
    moq: '25 units',
    location: 'Mutare',
    badge: 'new',
  },
];

const PRODUCTS = [
  {
    id: 'p1',
    name: 'Maize Meal (25kg)',
    price: '$18.50',
    moq: 'Min. 100 units',
    discount: '15% off 500+',
    image: 'https://placehold.co/120x120/B2DFDB/00695C?text=MM',
  },
  {
    id: 'p2',
    name: 'Sunflower Oil (5L)',
    price: '$12.00',
    moq: 'Min. 100 units',
    discount: '15% off 500+',
    image: 'https://placehold.co/120x120/80CBC4/00695C?text=SO',
  },
  {
    id: 'p3',
    name: 'Cotton Fabric Roll',
    price: '$34.75',
    moq: 'Min. 100 units',
    discount: '15% off 500+',
    image: 'https://placehold.co/120x120/A5D6A7/2E7D32?text=CF',
  },
  {
    id: 'p4',
    name: 'Packaging Boxes (50pk)',
    price: '$9.20',
    moq: 'Min. 100 units',
    discount: '15% off 500+',
    image: 'https://placehold.co/120x120/FDE68A/D97706?text=PB',
  },
];

function BadgeChip({ type }: { type: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    verified: { bg: Colors.successLight, text: Colors.success, label: 'Verified' },
    premium: { bg: Colors.warningLight, text: Colors.warning, label: 'Premium' },
    new: { bg: Colors.infoLight, text: Colors.info, label: 'New' },
  };
  const c = config[type] || config.verified;
  return (
    <View style={[badgeStyles.chip, { backgroundColor: c.bg }]}>
      {type === 'verified' && <Icon name="checkmark-circle" size={12} color={c.text} />}
      {type === 'premium' && <Icon name="star" size={12} color={c.text} />}
      {type === 'new' && <Icon name="sparkles" size={12} color={c.text} />}
      <Text style={[badgeStyles.label, { color: c.text }]}>{c.label}</Text>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xxs,
  },
  label: {
    ...Typography.caption1,
    fontWeight: '600',
  },
});

export default function B2BMarketplaceScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();

  const [selectedCategory, setSelectedCategory] = useState('wholesale');
  const [searchQuery, setSearchQuery] = useState('');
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

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>B2B Marketplace</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.section}>
            <View style={s.searchBar}>
              <Icon name="search" size={20} color={Colors.textTertiary} />
              <TextInput
                style={s.searchInput}
                placeholder="Search suppliers, products..."
                placeholderTextColor={Colors.textTertiary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
                  <Icon name="close" size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
              )}
            </View>
          </View>

          <View style={s.section}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.categoryScroll}
            >
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[s.categoryPill, selectedCategory === cat.id && s.categoryPillActive]}
                  onPress={() => setSelectedCategory(cat.id)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[s.categoryText, selectedCategory === cat.id && s.categoryTextActive]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Featured Suppliers</Text>
            {SUPPLIERS.map((supplier) => (
              <View key={supplier.id} style={s.supplierCard}>
                <View style={s.supplierHeader}>
                  <View style={s.supplierAvatar}>
                    <Text style={s.supplierInitial}>{supplier.name.charAt(0)}</Text>
                  </View>
                  <View style={s.supplierInfo}>
                    <View style={s.supplierNameRow}>
                      <Text style={s.supplierName}>{supplier.name}</Text>
                      <BadgeChip type={supplier.badge} />
                    </View>
                    <View style={s.supplierMeta}>
                      <View style={s.supplierRating}>
                        <Icon name="star" size={14} color={Colors.warning} />
                        <Text style={s.ratingText}>{supplier.rating}</Text>
                      </View>
                      <Text style={s.supplierDot}>|</Text>
                      <Text style={s.supplierProducts}>{supplier.products} products</Text>
                    </View>
                    <View style={s.supplierDetails}>
                      <Text style={s.supplierMOQ}>MOQ: {supplier.moq}</Text>
                      <Text style={s.supplierDot}>|</Text>
                      <Icon name="location" size={12} color={Colors.textTertiary} />
                      <Text style={s.supplierLocation}>{supplier.location}</Text>
                    </View>
                  </View>
                </View>
                <TouchableOpacity style={s.contactBtn} activeOpacity={0.7}>
                  <Icon name="call" size={16} color={Colors.white} />
                  <Text style={s.contactBtnText}>Contact</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Bulk Products</Text>
            <View style={s.productsGrid}>
              {PRODUCTS.map((product) => (
                <View key={product.id} style={s.productCard}>
                  <View style={s.productImageWrap}>
                    <Text style={s.productImagePlaceholder}>{product.name.charAt(0)}</Text>
                    <View style={s.discountBadge}>
                      <Text style={s.discountText}>{product.discount}</Text>
                    </View>
                  </View>
                  <View style={s.productInfo}>
                    <Text style={s.productName}>{product.name}</Text>
                    <Text style={s.productMOQ}>{product.moq}</Text>
                    <View style={s.productPriceRow}>
                      <Text style={s.productPrice}>{product.price}</Text>
                      <Text style={s.productPriceLabel}>/unit</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Request for Quote</Text>
            <View style={s.rfqCard}>
              <View style={s.rfqHeader}>
                <Icon name="document-text" size={24} color={Colors.primary} />
                <View style={s.rfqHeaderInfo}>
                  <Text style={s.rfqTitle}>Need custom pricing?</Text>
                  <Text style={s.rfqSubtitle}>
                    Submit your requirements and get competitive quotes
                  </Text>
                </View>
              </View>
              <View style={s.rfqForm}>
                <View style={s.rfqField}>
                  <Text style={s.rfqLabel}>Product</Text>
                  <TextInput
                    style={s.rfqInput}
                    placeholder="Enter product name"
                    placeholderTextColor={Colors.textTertiary}
                  />
                </View>
                <View style={s.rfqField}>
                  <Text style={s.rfqLabel}>Quantity</Text>
                  <TextInput
                    style={s.rfqInput}
                    placeholder="Enter quantity"
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="numeric"
                  />
                </View>
                <View style={s.rfqField}>
                  <Text style={s.rfqLabel}>Notes</Text>
                  <TextInput
                    style={[s.rfqInput, s.rfqTextArea]}
                    placeholder="Additional specifications, delivery preferences..."
                    placeholderTextColor={Colors.textTertiary}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>
                <TouchableOpacity style={s.rfqButton} activeOpacity={0.85}>
                  <Icon name="send" size={18} color={Colors.white} />
                  <Text style={s.rfqButtonText}>Submit RFQ</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Supplier Verification</Text>
            <View style={s.verificationCard}>
              <View style={s.verificationRow}>
                <BadgeChip type="verified" />
                <Text style={s.verificationText}>Verified suppliers meet quality standards</Text>
              </View>
              <View style={s.verificationDivider} />
              <View style={s.verificationRow}>
                <BadgeChip type="premium" />
                <Text style={s.verificationText}>Premium partners with top ratings</Text>
              </View>
              <View style={s.verificationDivider} />
              <View style={s.verificationRow}>
                <BadgeChip type="new" />
                <Text style={s.verificationText}>New suppliers building their reputation</Text>
              </View>
            </View>
          </View>

          <View style={s.section}>
            <View style={s.sellCard}>
              <Icon name="store" size={28} color={Colors.primary} />
              <Text style={s.sellTitle}>Sell on B2B</Text>
              <Text style={s.sellSubtitle}>
                List your products and reach thousands of businesses across the region
              </Text>
              <TouchableOpacity style={s.sellButton} activeOpacity={0.85}>
                <Text style={s.sellButtonText}>Get Started</Text>
                <Icon name="arrow-forward" size={18} color={Colors.white} />
              </TouchableOpacity>
            </View>
          </View>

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
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  headerSpacer: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: Layout.inputHeight,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    padding: 0,
  },
  categoryScroll: {
    gap: Spacing.s,
  },
  categoryPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 40,
    justifyContent: 'center',
  },
  categoryPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: Colors.white,
  },
  supplierCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  supplierHeader: {
    flexDirection: 'row',
    marginBottom: Spacing.m,
  },
  supplierAvatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  supplierInitial: {
    ...Typography.headline,
    color: Colors.primary,
  },
  supplierInfo: {
    flex: 1,
  },
  supplierNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    flexWrap: 'wrap',
  },
  supplierName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  supplierMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xxs,
  },
  supplierRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  ratingText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  supplierDot: {
    ...Typography.footnote,
    color: Colors.textMuted,
  },
  supplierProducts: {
    ...Typography.footnote,
    color: Colors.textSecondary,
  },
  supplierDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xxs,
  },
  supplierMOQ: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  supplierLocation: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.sm,
    gap: Spacing.s,
    minHeight: 44,
  },
  contactBtnText: {
    ...Typography.buttonPrimary,
    color: Colors.white,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  productCard: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  productImageWrap: {
    height: 110,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImagePlaceholder: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.primary,
  },
  discountBadge: {
    position: 'absolute',
    top: Spacing.s,
    right: Spacing.s,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
  },
  discountText: {
    ...Typography.caption1,
    color: Colors.white,
    fontWeight: '600',
  },
  productInfo: {
    padding: Spacing.ms,
  },
  productName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: Spacing.xxs,
  },
  productMOQ: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
  },
  productPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  productPrice: {
    ...Typography.price,
    color: Colors.textPrimary,
  },
  productPriceLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginLeft: Spacing.xxxs,
  },
  rfqCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  rfqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    marginBottom: Spacing.m,
  },
  rfqHeaderInfo: {
    flex: 1,
  },
  rfqTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  rfqSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
  },
  rfqForm: {
    gap: Spacing.m,
  },
  rfqField: {
    gap: Spacing.xs,
  },
  rfqLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  rfqInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    ...Typography.body,
    color: Colors.textPrimary,
    minHeight: Layout.inputHeight,
  },
  rfqTextArea: {
    height: 80,
    paddingTop: Spacing.sm,
  },
  rfqButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    gap: Spacing.s,
    marginTop: Spacing.s,
    minHeight: 52,
  },
  rfqButtonText: {
    ...Typography.buttonPrimary,
    color: Colors.white,
  },
  verificationCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  verificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    paddingVertical: Spacing.s,
    minHeight: 48,
  },
  verificationText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    flex: 1,
  },
  verificationDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  sellCard: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  sellTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.m,
  },
  sellSubtitle: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
    marginBottom: Spacing.m,
    lineHeight: 20,
  },
  sellButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.sm,
    gap: Spacing.s,
    minHeight: 44,
  },
  sellButtonText: {
    ...Typography.buttonPrimary,
    color: Colors.white,
  },
});

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { Button } from '../../src/components/Button';

const PRODUCTS = [
  {
    id: 'ride',
    icon: 'car-outline',
    name: 'Ride Insurance',
    provider: 'Tiendesei Assurance',
    desc: 'Coverage for every ride. Accident protection, liability, and passenger insurance.',
    monthly: 4.99,
    yearly: 49.99,
    rating: 4.7,
    members: 1240,
    color: SemanticColors.ride,
    benefits: [
      'Accident coverage up to $10,000',
      'Passenger liability',
      '24/7 claims support',
      'No deductible',
    ],
  },
  {
    id: 'health',
    icon: 'fitness-outline',
    name: 'Health Shield',
    provider: 'Tiendesei Assurance',
    desc: 'Basic health coverage for you and your family. Outpatient, dental, and optical.',
    monthly: 12.99,
    yearly: 139.99,
    rating: 4.5,
    members: 876,
    color: Colors.success,
    benefits: [
      'Outpatient consultations',
      'Dental checkups',
      'Optical exams',
      'Maternity cover add-on',
    ],
  },
  {
    id: 'property',
    icon: 'home-outline',
    name: 'Property Guard',
    provider: 'Tiendesei Assurance',
    desc: 'Protect your home and belongings against theft, fire, and natural disasters.',
    monthly: 8.99,
    yearly: 95.99,
    rating: 4.6,
    members: 543,
    color: Colors.warning,
    benefits: [
      'Theft protection up to $25,000',
      'Fire and flood coverage',
      'Contents insurance',
      '24/7 emergency helpline',
    ],
  },
  {
    id: 'life',
    icon: 'heart-outline',
    name: 'LifeCare',
    provider: 'Tiendesei Assurance',
    desc: 'Affordable term life insurance with flexible payouts for your loved ones.',
    monthly: 9.99,
    yearly: 99.99,
    rating: 4.8,
    members: 312,
    color: SemanticColors.shop,
    benefits: [
      'Coverage up to $50,000',
      'Flexible payout options',
      'No medical exam required',
      'Convertible to whole life',
    ],
  },
  {
    id: 'travel',
    icon: 'airplane-outline',
    name: 'Travel Safe',
    provider: 'Tiendesei Assurance',
    desc: 'Comprehensive travel insurance for trips within Zimbabwe and abroad.',
    monthly: 6.99,
    yearly: 69.99,
    rating: 4.4,
    members: 198,
    color: SemanticColors.errands,
    benefits: [
      'Trip cancellation',
      'Lost luggage coverage',
      'Medical evacuation',
      '24/7 travel assistance',
    ],
  },
];

const MY_POLICIES = [
  { id: 'mp1', name: 'Ride Insurance', status: 'active', renews: '15 Aug 2026', premium: 4.99 },
  { id: 'mp2', name: 'Health Shield', status: 'pending', renews: '01 Sep 2026', premium: 12.99 },
];

export default function InsuranceScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [tab, setTab] = useState<'browse' | 'my'>('browse');
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={100} height={20} />
            <SkeletonLoader width={36} height={36} borderRadius={18} />
          </View>
          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: Spacing.m,
              gap: 8,
              marginBottom: Spacing.m,
            }}
          >
            <SkeletonLoader height={36} style={{ flex: 1 }} borderRadius={18} />
            <SkeletonLoader height={36} style={{ flex: 1 }} borderRadius={18} />
          </View>
          <ScrollView contentContainerStyle={{ padding: Spacing.m }}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={{ marginBottom: Spacing.m }}>
                <SkeletonCard />
              </View>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  const product = PRODUCTS.find((p) => p.id === selectedProduct);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => {
              if (selectedProduct) setSelectedProduct(null);
              else safeBack();
            }}
            style={s.headerBtn}
            activeOpacity={0.7}
          >
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Insurance</Text>
          <TouchableOpacity style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="help-circle-outline" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {!selectedProduct && (
          <>
            <View style={s.tabBar}>
              {(['browse', 'my'] as const).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[s.tab, tab === t && s.tabActive]}
                  onPress={() => setTab(t)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.tabText, tab === t && s.tabTextActive]}>
                    {t === 'browse' ? 'Products' : 'My Policies'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={s.scrollContent}
            >
              {tab === 'browse' && (
                <View style={s.section}>
                  {PRODUCTS.map((p) => (
                    <TouchableOpacity
                      key={p.id}
                      style={s.productCard}
                      onPress={() => setSelectedProduct(p.id)}
                      activeOpacity={0.7}
                    >
                      <View style={s.productTop}>
                        <View style={[s.productIcon, { backgroundColor: p.color + '15' }]}>
                          <Icon name={p.icon} size={24} color={p.color} />
                        </View>
                        <View style={s.productInfo}>
                          <Text style={s.productName}>{p.name}</Text>
                          <Text style={s.productProvider}>{p.provider}</Text>
                        </View>
                        <View style={s.productRating}>
                          <Icon name="star" size={14} color={Colors.star} />
                          <Text style={s.ratingText}>{p.rating}</Text>
                        </View>
                      </View>
                      <Text style={s.productDesc}>{p.desc}</Text>
                      <View style={s.productBottom}>
                        <View>
                          <Text style={s.productPrice}>
                            ${billing === 'monthly' ? p.monthly.toFixed(2) : p.yearly.toFixed(2)}
                          </Text>
                          <Text style={s.productPeriod}>
                            / {billing === 'monthly' ? 'mo' : 'yr'}
                          </Text>
                        </View>
                        <View style={s.billingToggle}>
                          <TouchableOpacity
                            style={[s.billOpt, billing === 'monthly' && s.billOptActive]}
                            onPress={() => setBilling('monthly')}
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[s.billOptText, billing === 'monthly' && s.billOptTextActive]}
                            >
                              Monthly
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[s.billOpt, billing === 'yearly' && s.billOptActive]}
                            onPress={() => setBilling('yearly')}
                            activeOpacity={0.7}
                          >
                            <Text
                              style={[s.billOptText, billing === 'yearly' && s.billOptTextActive]}
                            >
                              Yearly
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                      {billing === 'yearly' && (
                        <Text style={s.saveBadge}>
                          Save {Math.round((1 - p.yearly / (p.monthly * 12)) * 100)}%
                        </Text>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {tab === 'my' && (
                <View style={s.section}>
                  {MY_POLICIES.length === 0 ? (
                    <View style={s.emptyState}>
                      <Icon name="shield-outline" size={48} color={Colors.textTertiary} />
                      <Text style={s.emptyTitle}>No active policies</Text>
                      <Text style={s.emptyDesc}>Browse insurance products and get covered</Text>
                    </View>
                  ) : (
                    MY_POLICIES.map((p) => (
                      <View key={p.id} style={s.policyCard}>
                        <View style={s.policyTop}>
                          <Text style={s.policyName}>{p.name}</Text>
                          <View
                            style={[
                              s.policyStatus,
                              {
                                backgroundColor:
                                  p.status === 'active' ? Colors.successLight : Colors.warningLight,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                s.policyStatusText,
                                { color: p.status === 'active' ? Colors.success : Colors.warning },
                              ]}
                            >
                              {p.status === 'active' ? 'Active' : 'Pending'}
                            </Text>
                          </View>
                        </View>
                        <View style={s.policyMeta}>
                          <Text style={s.policyMetaText}>Renews: {p.renews}</Text>
                          <Text style={s.policyMetaText}>${p.premium.toFixed(2)}/mo</Text>
                        </View>
                        <View style={s.policyActions}>
                          <Button
                            title="View Details"
                            onPress={() => {}}
                            variant="outline"
                            size="small"
                          />
                          <Button
                            title="File Claim"
                            onPress={() => {}}
                            variant="ghost"
                            size="small"
                          />
                        </View>
                      </View>
                    ))
                  )}
                </View>
              )}
            </ScrollView>
          </>
        )}

        {selectedProduct && product && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
            <View style={s.detailCard}>
              <View style={s.detailHeader}>
                <View style={[s.detailIcon, { backgroundColor: product.color + '15' }]}>
                  <Icon name={product.icon} size={32} color={product.color} />
                </View>
                <Text style={s.detailName}>{product.name}</Text>
                <Text style={s.detailProvider}>{product.provider}</Text>
                <View style={s.detailRating}>
                  <Icon name="star" size={14} color={Colors.star} />
                  <Text style={s.detailRatingText}>{product.rating}</Text>
                  <Text style={s.detailMembers}>· {product.members} members</Text>
                </View>
              </View>

              <Text style={s.detailDesc}>{product.desc}</Text>

              <View style={s.benefitsSection}>
                <Text style={s.benefitsTitle}>What's covered</Text>
                {product.benefits.map((b, i) => (
                  <View key={i} style={s.benefitRow}>
                    <Icon name="checkmark-circle" size={18} color={Colors.success} />
                    <Text style={s.benefitText}>{b}</Text>
                  </View>
                ))}
              </View>

              <View style={s.pricingSection}>
                <Text style={s.pricingLabel}>Choose plan</Text>
                <View style={s.pricingOptions}>
                  <TouchableOpacity
                    style={[s.pricingOpt, billing === 'monthly' && s.pricingOptActive]}
                    onPress={() => setBilling('monthly')}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        s.pricingOptPeriod,
                        billing === 'monthly' && s.pricingOptPeriodActive,
                      ]}
                    >
                      Monthly
                    </Text>
                    <Text
                      style={[s.pricingOptPrice, billing === 'monthly' && s.pricingOptPriceActive]}
                    >
                      ${product.monthly.toFixed(2)}
                    </Text>
                    <Text style={[s.pricingOptSub, billing === 'monthly' && s.pricingOptSubActive]}>
                      per month
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.pricingOpt, billing === 'yearly' && s.pricingOptActive]}
                    onPress={() => setBilling('yearly')}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[s.pricingOptPeriod, billing === 'yearly' && s.pricingOptPeriodActive]}
                    >
                      Yearly
                    </Text>
                    <Text
                      style={[s.pricingOptPrice, billing === 'yearly' && s.pricingOptPriceActive]}
                    >
                      ${product.yearly.toFixed(2)}
                    </Text>
                    <Text style={[s.pricingOptSub, billing === 'yearly' && s.pricingOptSubActive]}>
                      Save {Math.round((1 - product.yearly / (product.monthly * 12)) * 100)}%
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={s.ctaSection}>
                <Button
                  title="Get Covered Now"
                  onPress={() => setSelectedProduct(null)}
                  variant="primary"
                />
                <View style={{ height: Spacing.s }} />
                <Button title="Learn More" onPress={() => {}} variant="outline" />
              </View>
            </View>
          </ScrollView>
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.l,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '600' },
  tabTextActive: { color: Colors.primary },
  scrollContent: { paddingBottom: Spacing.xxl },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyTitle: { ...Typography.title3, color: Colors.textPrimary, marginTop: Spacing.l },
  emptyDesc: { ...Typography.body, color: Colors.textTertiary, marginTop: Spacing.s },
  productCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  productTop: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  productIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  productInfo: { flex: 1 },
  productName: { ...Typography.headline, color: Colors.textPrimary },
  productProvider: { ...Typography.caption1, color: Colors.textTertiary },
  productRating: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  ratingText: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  productDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    marginBottom: Spacing.m,
    lineHeight: 20,
  },
  productBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productPrice: { ...Typography.title1, color: Colors.primary, fontWeight: '700' },
  productPeriod: { ...Typography.caption1, color: Colors.textTertiary },
  billingToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    padding: Spacing.xxs,
  },
  billOpt: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
  },
  billOptActive: { backgroundColor: Colors.primary },
  billOptText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '500' },
  billOptTextActive: { color: Colors.white },
  saveBadge: {
    ...Typography.caption1,
    color: Colors.success,
    fontWeight: '600',
    marginTop: Spacing.s,
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
    alignSelf: 'flex-start',
  },
  policyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  policyTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.s },
  policyName: { ...Typography.headline, color: Colors.textPrimary },
  policyStatus: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
  },
  policyStatusText: { ...Typography.caption1, fontWeight: '600' },
  policyMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.m },
  policyMetaText: { ...Typography.footnote, color: Colors.textTertiary },
  policyActions: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  detailCard: { padding: Spacing.l },
  detailHeader: { alignItems: 'center', marginBottom: Spacing.l },
  detailIcon: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  detailName: { ...Typography.title1, color: Colors.textPrimary, marginBottom: Spacing.xxs },
  detailProvider: { ...Typography.body, color: Colors.textTertiary, marginBottom: Spacing.s },
  detailRating: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  detailRatingText: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  detailMembers: { ...Typography.footnote, color: Colors.textTertiary },
  detailDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.l,
    lineHeight: 22,
  },
  benefitsSection: { marginBottom: Spacing.l },
  benefitsTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  benefitText: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  pricingSection: { marginBottom: Spacing.l },
  pricingLabel: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  pricingOptions: { flexDirection: 'row', gap: Spacing.s },
  pricingOpt: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  pricingOptActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '06' },
  pricingOptPeriod: { ...Typography.footnote, color: Colors.textTertiary, fontWeight: '600' },
  pricingOptPeriodActive: { color: Colors.primary },
  pricingOptPrice: {
    ...Typography.title1,
    color: Colors.textPrimary,
    fontWeight: '700',
    marginVertical: Spacing.xxs,
  },
  pricingOptPriceActive: { color: Colors.primary },
  pricingOptSub: { ...Typography.caption1, color: Colors.textTertiary },
  pricingOptSubActive: { color: Colors.success, fontWeight: '600' },
  ctaSection: { marginTop: Spacing.m },
});

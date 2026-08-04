import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const SERVICE_CARDS = [
  {
    id: 'transfer',
    title: 'Money Transfer',
    description: 'Send money home instantly',
    icon: 'paper-plane-outline',
    color: Colors.primary,
  },
  {
    id: 'billpay',
    title: 'Bill Pay',
    description: 'Pay utilities remotely',
    icon: 'receipt-outline',
    color: Colors.success,
  },
  {
    id: 'gift',
    title: 'Gift Support',
    description: 'Send gifts to loved ones',
    icon: 'gift-outline',
    color: Colors.info,
  },
  {
    id: 'shopping',
    title: 'Shopping',
    description: 'Order essentials for family',
    icon: 'cart-outline',
    color: Colors.warning,
  },
  {
    id: 'stablecoin',
    title: 'Stablecoin Wallet',
    description: 'USDC balance & swap',
    icon: 'cash-outline',
    color: SemanticColors.errands,
  },
];

const EXCHANGE_RATES = [
  { from: 'USD', to: 'ZWL', rate: '36.50', flag: '$' },
  { from: 'GBP', to: 'USD', rate: '1.27', flag: '£' },
];

const RECENT_TRANSFERS = [
  {
    id: 't1',
    name: 'Mama Joy',
    phone: '+263 77 111 2222',
    amount: 50,
    date: '22 Jul',
    currency: 'GBP',
  },
  {
    id: 't2',
    name: 'Tendai M.',
    phone: '+263 78 333 4444',
    amount: 120,
    date: '18 Jul',
    currency: 'GBP',
  },
  {
    id: 't3',
    name: 'Baba Shingi',
    phone: '+263 71 555 6666',
    amount: 75,
    date: '10 Jul',
    currency: 'GBP',
  },
];

export default function DiasporaScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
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
          <View style={s.headerCenter}>
            <Icon name="globe-outline" size={20} color={Colors.primary} />
            <Text style={s.headerTitle}>Diaspora</Text>
          </View>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.section}>
            <Text style={s.sectionTitle}>Services</Text>
            <View style={s.servicesGrid}>
              {SERVICE_CARDS.map((service) => (
                <TouchableOpacity key={service.id} style={s.serviceCard} activeOpacity={0.7}>
                  <View style={[s.serviceIconWrap, { backgroundColor: service.color + '12' }]}>
                    <Icon name={service.icon} size={24} color={service.color} />
                  </View>
                  <Text style={s.serviceTitle}>{service.title}</Text>
                  <Text style={s.serviceDesc}>{service.description}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Exchange Rates</Text>
            <View style={s.card}>
              {EXCHANGE_RATES.map((rate, index) => (
                <React.Fragment key={index}>
                  <View style={s.rateRow}>
                    <View style={s.ratePair}>
                      <View style={s.rateFlagCircle}>
                        <Text style={s.rateFlagText}>{rate.flag}</Text>
                      </View>
                      <Text style={s.rateCurrency}>{rate.from}</Text>
                      <Icon name="arrow-forward" size={14} color={Colors.textTertiary} />
                      <Text style={s.rateCurrency}>{rate.to}</Text>
                    </View>
                    <Text style={s.rateValue}>{rate.rate}</Text>
                  </View>
                  {index < EXCHANGE_RATES.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
              <Text style={s.rateDisclaimer}>Rates are indicative and may vary</Text>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Stablecoin Wallet</Text>
            <View style={s.stablecoinCard}>
              <View style={s.stablecoinHeader}>
                <Icon name="cash-outline" size={24} color={SemanticColors.errands} />
                <Text style={s.stablecoinLabel}>USDC Balance</Text>
              </View>
              <Text style={s.stablecoinBalance}>$2,450.00</Text>
              <View style={s.stablecoinActions}>
                <TouchableOpacity style={s.coinAction} activeOpacity={0.7}>
                  <View style={[s.coinActionCircle, { backgroundColor: Colors.primarySurface }]}>
                    <Icon name="arrow-down" size={18} color={Colors.primary} />
                  </View>
                  <Text style={s.coinActionLabel}>Receive</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.coinAction} activeOpacity={0.7}>
                  <View style={[s.coinActionCircle, { backgroundColor: Colors.success + '18' }]}>
                    <Icon name="arrow-up" size={18} color={Colors.success} />
                  </View>
                  <Text style={s.coinActionLabel}>Send</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.coinAction} activeOpacity={0.7}>
                  <View style={[s.coinActionCircle, { backgroundColor: Colors.warning + '18' }]}>
                    <Icon name="swap-horizontal" size={18} color={Colors.warning} />
                  </View>
                  <Text style={s.coinActionLabel}>Swap</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.coinAction} activeOpacity={0.7}>
                  <View style={[s.coinActionCircle, { backgroundColor: Colors.info + '18' }]}>
                    <Icon name="wallet-outline" size={18} color={Colors.info} />
                  </View>
                  <Text style={s.coinActionLabel}>Top Up</Text>
                </TouchableOpacity>
              </View>
              <View style={s.stablecoinDivider} />
              <View style={s.stablecoinRow}>
                <Icon name="trending-up" size={16} color={Colors.success} />
                <Text style={s.stablecoinRate}>1 USDC = $1.00 USD</Text>
                <Text style={s.stablecoinBadge}>Stable</Text>
              </View>
            </View>
          </View>

          <View style={s.section}>
            <TouchableOpacity
              style={s.familyFundLink}
              onPress={() => router.push('/family-fund' as any)}
              activeOpacity={0.7}
            >
              <View style={s.familyFundIcon}>
                <Icon name="people-outline" size={24} color={Colors.primary} />
              </View>
              <View style={s.familyFundInfo}>
                <Text style={s.familyFundTitle}>Family Fund</Text>
                <Text style={s.familyFundDesc}>Moyo Family Fund · $3,200 / $5,000</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Recent Transfers</Text>
            <View style={s.card}>
              {RECENT_TRANSFERS.map((transfer, index) => (
                <React.Fragment key={transfer.id}>
                  <View style={s.transferRow}>
                    <View style={s.transferAvatar}>
                      <Text style={s.transferInitial}>{transfer.name.charAt(0)}</Text>
                    </View>
                    <View style={s.transferInfo}>
                      <Text style={s.transferName}>{transfer.name}</Text>
                      <Text style={s.transferPhone}>{transfer.phone}</Text>
                    </View>
                    <View style={s.transferRight}>
                      <Text style={s.transferAmount}>£{transfer.amount}</Text>
                      <Text style={s.transferDate}>{transfer.date}</Text>
                    </View>
                    <TouchableOpacity style={s.repeatBtn} activeOpacity={0.7}>
                      <Icon name="refresh-outline" size={16} color={Colors.primary} />
                    </TouchableOpacity>
                  </View>
                  {index < RECENT_TRANSFERS.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Button
              title="Send Money"
              onPress={() => router.push('/wallet/send' as any)}
              variant="primary"
              leftIcon={<Icon name="send" size={18} color={Colors.white} />}
            />
          </View>

          <View style={s.section}>
            <TouchableOpacity
              style={s.familyFundLink}
              activeOpacity={0.7}
              onPress={() => router.push('/concierge' as any)}
            >
              <View style={[s.familyFundIcon, { backgroundColor: SemanticColors.shopLight }]}>
                <Icon name="diamond" size={24} color={SemanticColors.shop} />
              </View>
              <View style={s.familyFundInfo}>
                <Text style={s.familyFundTitle}>Shopping Concierge</Text>
                <Text style={s.familyFundDesc}>Send goods home with our concierge service</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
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
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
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
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  serviceCard: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  serviceIconWrap: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  serviceTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  serviceDesc: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  stablecoinCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  stablecoinHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  stablecoinLabel: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginLeft: Spacing.s,
  },
  stablecoinBalance: {
    ...Typography.title1,
    color: Colors.textPrimary,
    marginBottom: Spacing.l,
  },
  stablecoinActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.m,
  },
  coinAction: {
    alignItems: 'center',
    gap: Spacing.xxs,
  },
  coinActionCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxs,
  },
  coinActionLabel: {
    ...Typography.caption1,
    color: Colors.textPrimary,
  },
  stablecoinDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: Spacing.m,
  },
  stablecoinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  stablecoinRate: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    flex: 1,
  },
  stablecoinBadge: {
    ...Typography.caption1,
    color: Colors.success,
    backgroundColor: Colors.success + '18',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.xs,
    fontWeight: '600',
  },
  familyFundLink: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  familyFundIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  familyFundInfo: {
    flex: 1,
  },
  familyFundTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  familyFundDesc: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 48,
  },
  ratePair: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  rateFlagCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rateFlagText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  rateCurrency: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  rateValue: {
    ...Typography.title3,
    color: Colors.success,
  },
  rateDisclaimer: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.s,
    textAlign: 'center',
  },
  transferRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
    minHeight: 56,
  },
  transferAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  transferInitial: {
    ...Typography.headline,
    color: Colors.primary,
  },
  transferInfo: {
    flex: 1,
  },
  transferName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  transferPhone: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  transferRight: {
    alignItems: 'flex-end',
    marginRight: Spacing.ms,
  },
  transferAmount: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  transferDate: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  repeatBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

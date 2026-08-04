import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors, Gradients } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CURRENCIES = ['USD', 'ZiG', 'GBP'] as const;

const TRANSACTION_CATEGORIES: Record<
  string,
  { icon: string; gradient: readonly [string, string] }
> = {
  shopping: { icon: 'cart', gradient: [SemanticColors.shop, SemanticColors.shopLight] },
  food: { icon: 'restaurant', gradient: [SemanticColors.eat, SemanticColors.eatLight] },
  topup: { icon: 'arrow-down', gradient: [SemanticColors.ride, SemanticColors.ride] },
  gift: { icon: 'gift', gradient: [Colors.success, Colors.success] },
  transfer: { icon: 'swap-horizontal', gradient: [Colors.textSecondary, Colors.textTertiary] },
  ride: { icon: 'car', gradient: [SemanticColors.errands, SemanticColors.errands] },
  bills: { icon: 'receipt', gradient: [Colors.warning, Colors.warning] },
};

const QUICK_ACTIONS = [
  {
    icon: 'add-circle' as const,
    label: 'Add Money',
    route: '/wallet/topup',
    gradient: [Colors.success, Colors.success] as const,
  },
  {
    icon: 'paper-plane' as const,
    label: 'Send',
    route: '/wallet/send',
    gradient: [SemanticColors.ride, SemanticColors.ride] as const,
  },
  {
    icon: 'swap-horizontal' as const,
    label: 'Convert',
    route: '/wallet/topup',
    gradient: [SemanticColors.shop, SemanticColors.shopLight] as const,
  },
  {
    icon: 'card-outline' as const,
    label: 'Cards',
    route: '/wallet/cards',
    gradient: [Colors.warning, Colors.warning] as const,
  },
  {
    icon: 'water-outline' as const,
    label: 'Float',
    route: '/wallet/float',
    gradient: ['#0EA5E9', '#7DD3FC'] as const,
  },
  {
    icon: 'card' as const,
    label: 'Connect',
    route: '/wallet/connect-card',
    gradient: ['#8B5CF6', '#C4B5FD'] as const,
  },
  {
    icon: 'gift' as const,
    label: 'Loyalty',
    route: '/loyalty',
    gradient: ['#D97706', '#FBBF24'] as const,
  },
];

const SAVED_CARDS = [
  { id: 'c1', type: 'Visa', last4: '4242', expiry: '09/28', color: '#1A1F36' },
  { id: 'c2', type: 'Mastercard', last4: '8899', expiry: '12/27', color: '#2D6A4F' },
  { id: 'c3', type: 'EcoCash', last4: '771234', expiry: '—', color: '#E65100' },
];

const MONTHS = ['All', 'Jul 2026', 'Jun 2026', 'May 2026', 'Apr 2026', 'Mar 2026'];

const MOCK_TRANSACTIONS = [
  {
    id: 'tx_1',
    category: 'shopping',
    description: 'OK Zimbabwe - Groceries',
    date: 'Today, 2:30 PM',
    amount: -18.5,
  },
  {
    id: 'tx_2',
    category: 'topup',
    description: 'Top Up via EcoCash',
    date: 'Yesterday',
    amount: 20.0,
  },
  {
    id: 'tx_3',
    category: 'food',
    description: 'Chicken Inn - Lunch',
    date: 'Jul 23',
    amount: -12.5,
  },
  {
    id: 'tx_4',
    category: 'gift',
    description: 'Gift from Tinashe M.',
    date: 'Jul 20',
    amount: 25.0,
  },
  {
    id: 'tx_5',
    category: 'transfer',
    description: 'USD to ZiG Conversion',
    date: 'Jul 19',
    amount: -10.0,
  },
  { id: 'tx_6', category: 'ride', description: 'Ride to Avondale', date: 'Jul 18', amount: -5.0 },
  {
    id: 'tx_7',
    category: 'bills',
    description: 'ZESA Electricity Bill',
    date: 'Jul 17',
    amount: -20.0,
  },
  {
    id: 'tx_8',
    category: 'transfer',
    description: 'Sent to Tafadzwa M.',
    date: 'Jul 15',
    amount: -35.0,
  },
  {
    id: 'tx_9',
    category: 'topup',
    description: 'Top Up via Bank Transfer',
    date: 'Jul 10',
    amount: 50.0,
  },
];

export default function WalletScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user } = useApp();
  const [loading, setLoading] = useState(true);
  const [activeCurrency, setActiveCurrency] = useState<'USD' | 'ZiG' | 'GBP'>('USD');
  const [activeMonth, setActiveMonth] = useState('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const balance = user.wallet;

  const formatAmount = (amount: number) => {
    if (amount < 0) return `-$${Math.abs(amount).toFixed(2)}`;
    return `+$${amount.toFixed(2)}`;
  };

  const totalIn = MOCK_TRANSACTIONS.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = MOCK_TRANSACTIONS.filter((t) => t.amount < 0).reduce(
    (s, t) => s + Math.abs(t.amount),
    0
  );

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={44} height={44} borderRadius={22} />
            <SkeletonLoader width={120} height={20} />
            <SkeletonLoader width={44} height={44} borderRadius={22} />
          </View>
          <ScrollView
            style={s.scrollView}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <SkeletonLoader height={200} borderRadius={20} style={{ marginBottom: Spacing.m }} />
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: Spacing.m }}>
              {[1, 2, 3].map((i) => (
                <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
              ))}
            </View>
            <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
            <SkeletonLoader height={60} borderRadius={12} style={{ marginBottom: Spacing.s }} />
            <SkeletonLoader height={60} borderRadius={12} style={{ marginBottom: Spacing.s }} />
            <SkeletonLoader height={60} borderRadius={12} style={{ marginBottom: Spacing.s }} />
            <SkeletonLoader height={60} borderRadius={12} />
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
          <Text style={s.headerTitle}>Wallet</Text>
          <TouchableOpacity style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="settings-outline" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={Gradients.dark}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.balanceCard}
          >
            <View style={s.decorativeCircle1} />
            <View style={s.decorativeCircle2} />
            <View style={s.decorativeCircle3} />

            <Text style={s.balanceLabel}>Wallet Balance</Text>
            <Text style={s.balanceAmount}>
              $
              {activeCurrency === 'USD'
                ? balance.usd.toFixed(2)
                : activeCurrency === 'ZiG'
                  ? balance.zig.toLocaleString()
                  : balance.gbp.toFixed(2)}
            </Text>

            <View style={s.currencyPillContainer}>
              {CURRENCIES.map((currency) => (
                <TouchableOpacity
                  key={currency}
                  style={[s.currencyPill, activeCurrency === currency && s.currencyPillActive]}
                  onPress={() => setActiveCurrency(currency)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      s.currencyPillText,
                      activeCurrency === currency && s.currencyPillTextActive,
                    ]}
                  >
                    {currency}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </LinearGradient>

          <View style={s.quickActions}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.label}
                style={s.actionItem}
                activeOpacity={0.7}
                onPress={() => router.push(action.route as any)}
              >
                <LinearGradient
                  colors={action.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={s.actionIconCircle}
                >
                  <Icon name={action.icon} size={22} color={Colors.white} />
                </LinearGradient>
                <Text style={s.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={s.summaryRow}>
            <View style={s.summaryCard}>
              <Text style={s.summaryLabel}>Total In</Text>
              <Text style={[s.summaryValue, { color: Colors.success }]}>
                +${totalIn.toFixed(2)}
              </Text>
            </View>
            <View style={s.summaryCard}>
              <Text style={s.summaryLabel}>Total Out</Text>
              <Text style={[s.summaryValue, { color: Colors.error }]}>-${totalOut.toFixed(2)}</Text>
            </View>
            <View style={s.summaryCard}>
              <Text style={s.summaryLabel}>Transactions</Text>
              <Text style={[s.summaryValue, { color: Colors.textPrimary }]}>
                {MOCK_TRANSACTIONS.length}
              </Text>
            </View>
          </View>

          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Saved Cards</Text>
              <TouchableOpacity
                onPress={() => router.push('/wallet/cards' as any)}
                activeOpacity={0.7}
              >
                <Text style={s.seeAll}>Manage</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.cardsScroll}
            >
              {SAVED_CARDS.map((card) => (
                <TouchableOpacity key={card.id} style={s.cardThumb} activeOpacity={0.7}>
                  <View style={[s.cardThumbTop, { backgroundColor: card.color }]}>
                    <Icon name="card-outline" size={16} color="rgba(255,255,255,0.7)" />
                    <Text style={s.cardThumbType}>{card.type}</Text>
                  </View>
                  <Text style={s.cardThumbLast4}>•••• {card.last4}</Text>
                  <Text style={s.cardThumbExpiry}>{card.expiry}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={s.addCardBtn}
                onPress={() => router.push('/wallet/cards' as any)}
                activeOpacity={0.7}
              >
                <Icon name="add" size={24} color={Colors.primary} />
                <Text style={s.addCardLabel}>Add Card</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          <View style={s.section}>
            <View style={s.sectionHeader}>
              <Text style={s.sectionTitle}>Transactions</Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text style={s.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={s.monthFilter}
              contentContainerStyle={s.monthFilterContent}
            >
              {MONTHS.map((month) => (
                <TouchableOpacity
                  key={month}
                  style={[s.monthChip, activeMonth === month && s.monthChipActive]}
                  onPress={() => setActiveMonth(month)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.monthChipText, activeMonth === month && s.monthChipTextActive]}>
                    {month}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {MOCK_TRANSACTIONS.map((tx) => {
              const cat = TRANSACTION_CATEGORIES[tx.category] || TRANSACTION_CATEGORIES.shopping;
              const isPositive = tx.amount > 0;
              return (
                <TouchableOpacity
                  key={tx.id}
                  style={s.txCard}
                  activeOpacity={0.7}
                  onPress={() => router.push('/receipt' as any)}
                >
                  <LinearGradient
                    colors={cat.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={s.txIconBg}
                  >
                    <Icon name={cat.icon} size={18} color={Colors.white} />
                  </LinearGradient>
                  <View style={s.txInfo}>
                    <Text style={s.txDesc}>{tx.description}</Text>
                    <Text style={s.txDate}>{tx.date}</Text>
                  </View>
                  <Text style={[s.txAmount, isPositive ? s.txPositive : s.txNegative]}>
                    {formatAmount(tx.amount)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ── MORE FINANCIAL SERVICES ── */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Financial Services</Text>
            <View style={s.financialRow}>
              {[
                { icon: 'trending-up', label: 'Savings', route: '/savings', color: '#6366F1' },
                { icon: 'medkit', label: 'Insurance', route: '/insurance', color: '#E11D48' },
                { icon: 'globe', label: 'Diaspora', route: '/diaspora', color: '#065F46' },
                {
                  icon: 'shield-checkmark',
                  label: 'Life Vault',
                  route: '/life-vault',
                  color: '#1E293B',
                },
              ].map((f) => (
                <TouchableOpacity
                  key={f.label}
                  style={s.financialItem}
                  activeOpacity={0.7}
                  onPress={() => router.push(f.route as any)}
                >
                  <View style={[s.financialIcon, { backgroundColor: f.color + '18' }]}>
                    <Icon name={f.icon} size={20} color={f.color} />
                  </View>
                  <Text style={s.financialLabel}>{f.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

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
  headerTitle: { ...Typography.headline },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  balanceCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    alignItems: 'center',
    overflow: 'hidden',
    ...Shadow.lg,
  },
  decorativeCircle1: {
    position: 'absolute',
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0, 105, 92, 0.08)',
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: -20,
    left: -40,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 105, 92, 0.06)',
  },
  decorativeCircle3: {
    position: 'absolute',
    top: 40,
    left: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  balanceLabel: {
    ...Typography.subhead,
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: Spacing.s,
  },
  balanceAmount: {
    fontSize: 38,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: -0.5,
    marginBottom: Spacing.l,
  },
  currencyPillContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
  },
  currencyPill: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  currencyPillActive: { backgroundColor: Colors.primary },
  currencyPillText: {
    ...Typography.footnote,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '600',
  },
  currencyPillTextActive: { color: Colors.white },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
  },
  actionItem: { alignItems: 'center', minWidth: 64 },
  actionIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  actionLabel: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '500' },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  summaryLabel: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xxxs },
  summaryValue: { ...Typography.headline, fontWeight: '700' },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.m },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary },
  seeAll: { ...Typography.subhead, color: Colors.primary, fontWeight: '600' },
  cardsScroll: { paddingRight: Spacing.l, gap: Spacing.s },
  cardThumb: {
    width: 150,
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardThumbTop: {
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.s,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  cardThumbType: { ...Typography.footnote, fontWeight: '600', color: Colors.white },
  cardThumbLast4: {
    ...Typography.headline,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.ms,
    paddingTop: Spacing.s,
  },
  cardThumbExpiry: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    paddingHorizontal: Spacing.ms,
    paddingBottom: Spacing.s,
  },
  addCardBtn: {
    width: 150,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary + '08',
  },
  addCardLabel: {
    ...Typography.footnote,
    color: Colors.primary,
    marginTop: Spacing.xxs,
    fontWeight: '600',
  },
  monthFilter: { marginBottom: Spacing.s, marginHorizontal: -Spacing.l },
  monthFilterContent: { paddingHorizontal: Spacing.l, gap: Spacing.s },
  monthChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  monthChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  monthChipText: { ...Typography.footnote, color: Colors.textSecondary, fontWeight: '500' },
  monthChipTextActive: { color: Colors.white },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  txIconBg: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  txInfo: { flex: 1 },
  txDesc: { ...Typography.headline, color: Colors.textPrimary },
  txDate: { ...Typography.caption1, marginTop: Spacing.xxxs, color: Colors.textTertiary },
  txAmount: { ...Typography.subhead, fontWeight: '600' },
  txPositive: { color: Colors.success },
  txNegative: { color: Colors.error },
  financialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
    marginTop: Spacing.ms,
  },
  financialItem: { alignItems: 'center', width: '22%' },
  financialIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxs,
  },
  financialLabel: {
    ...Typography.caption2,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
});

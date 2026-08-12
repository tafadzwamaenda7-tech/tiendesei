import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';

const TOP_UP_AMOUNTS = [10, 25, 50, 100, 200];

const PAYMENT_METHODS = [
  { id: 'ecocash', name: 'EcoCash', icon: 'phone-portrait-outline', desc: '+263 77 111 2222' },
  { id: 'visa', name: 'Visa •••• 4242', icon: 'card-outline', desc: 'Expires 09/28' },
  {
    id: 'bank',
    name: 'Bank Transfer',
    icon: 'business-outline',
    desc: 'NMB Bank · 2-3 business days',
  },
  {
    id: 'zimswitch',
    name: 'ZipIt',
    icon: 'swap-horizontal-outline',
    desc: 'Instant from any Zim bank',
  },
];

export default function TopUpScreen() {
  const safeBack = useSafeBack();
  const { addToWallet } = useApp();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('ecocash');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const displayAmount = selectedAmount || (customAmount ? parseFloat(customAmount) : 0);

  const handleAddMoney = () => {
    if (displayAmount <= 0 || processing) return;
    setProcessing(true);
    setTimeout(() => {
      addToWallet({ usd: displayAmount, zig: 0 });
      setProcessing(false);
      safeBack();
    }, 400);
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
          <SkeletonLoader width="40%" height={24} style={{ marginTop: 16 }} />
          <View style={{ alignItems: 'center', marginTop: 24 }}>
            <SkeletonLoader width={100} height={40} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonLoader key={i} width={60} height={36} borderRadius={8} />
            ))}
          </View>
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonLoader key={i} height={64} style={{ marginTop: 8, borderRadius: 8 }} />
          ))}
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
          <Text style={s.headerTitle}>Add Money</Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.amountSection}>
            <Text style={s.amountLabel}>Amount (USD)</Text>
            <View style={s.amountRow}>
              <Text style={s.amountCurrency}>$</Text>
              <TextInput
                style={s.amountInput}
                value={customAmount}
                onChangeText={(v) => {
                  setCustomAmount(v);
                  setSelectedAmount(null);
                }}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={Colors.textTertiary}
              />
            </View>

            <View style={s.quickAmounts}>
              {TOP_UP_AMOUNTS.map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={[s.quickAmt, selectedAmount === amt && s.quickAmtActive]}
                  onPress={() => {
                    setSelectedAmount(amt);
                    setCustomAmount('');
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[s.quickAmtText, selectedAmount === amt && s.quickAmtTextActive]}>
                    ${amt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Payment Method</Text>
            <View style={s.methodsList}>
              {PAYMENT_METHODS.map((method) => (
                <TouchableOpacity
                  key={method.id}
                  style={[s.methodCard, selectedMethod === method.id && s.methodCardActive]}
                  onPress={() => setSelectedMethod(method.id)}
                  activeOpacity={0.7}
                >
                  <View style={s.methodLeft}>
                    <View
                      style={[s.methodIcon, selectedMethod === method.id && s.methodIconActive]}
                    >
                      <Icon
                        name={method.icon}
                        size={20}
                        color={selectedMethod === method.id ? Colors.primary : Colors.textSecondary}
                      />
                    </View>
                    <View style={s.methodInfo}>
                      <Text style={s.methodName}>{method.name}</Text>
                      <Text style={s.methodDesc}>{method.desc}</Text>
                    </View>
                  </View>
                  <View style={[s.radio, selectedMethod === method.id && s.radioActive]}>
                    {selectedMethod === method.id && <View style={s.radioDot} />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {displayAmount > 0 && (
            <View style={s.section}>
              <View style={s.summaryCard}>
                <View style={s.summaryRow}>
                  <Text style={s.summaryLabel}>Amount</Text>
                  <Text style={s.summaryValue}>${displayAmount.toFixed(2)}</Text>
                </View>
                <View style={s.divider} />
                <View style={s.summaryRow}>
                  <Text style={s.summaryLabel}>Fee</Text>
                  <Text style={s.summaryValue}>$0.00</Text>
                </View>
                <View style={s.divider} />
                <View style={s.summaryRow}>
                  <Text style={s.summaryLabel}>You pay</Text>
                  <Text style={[s.summaryValue, { color: Colors.primary, ...Typography.title3 }]}>
                    ${displayAmount.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          <View style={s.section}>
            <Button
              title={processing ? 'Adding…' : 'Add Money'}
              onPress={handleAddMoney}
              variant="primary"
              disabled={displayAmount <= 0 || processing}
            />
          </View>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  amountSection: { alignItems: 'center', paddingTop: Spacing.xl, paddingHorizontal: Spacing.l },
  amountLabel: { ...Typography.subhead, color: Colors.textTertiary, marginBottom: Spacing.m },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.l },
  amountCurrency: {
    fontSize: 40,
    fontWeight: '300',
    color: Colors.textPrimary,
    marginRight: Spacing.s,
  },
  amountInput: {
    fontSize: 40,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 150,
    textAlign: 'center',
  },
  quickAmounts: {
    flexDirection: 'row',
    gap: Spacing.s,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  quickAmt: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickAmtActive: { backgroundColor: Colors.primary + '18', borderColor: Colors.primary },
  quickAmtText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '600' },
  quickAmtTextActive: { color: Colors.primary },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  methodsList: { gap: Spacing.s },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  methodCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '06' },
  methodLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  methodIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  methodIconActive: { backgroundColor: Colors.primary + '15' },
  methodInfo: { flex: 1 },
  methodName: { ...Typography.headline, color: Colors.textPrimary },
  methodDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: Colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.primary },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  summaryLabel: { ...Typography.body, color: Colors.textTertiary },
  summaryValue: { ...Typography.headline, color: Colors.textPrimary },
  divider: { height: 1, backgroundColor: Colors.border },
});

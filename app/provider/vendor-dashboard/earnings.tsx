import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Spacing } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { StatusBadge } from '../../../src/components/Badge';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { EARNINGS, s } from './_shared';

export default function VendorEarningsScreen() {
  const safeBack = useSafeBack();

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.simpleHeader}>
        <TouchableOpacity
          style={s.simpleBackBtn}
          onPress={() => safeBack('/provider/vendor-dashboard')}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.simpleTitle}>Earnings</Text>
        <RoleSwitcher />
      </View>

      <ScrollView
        style={s.container}
        contentContainerStyle={{ padding: Spacing.m, paddingBottom: Spacing.xxl }}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.earningsHero}>
          <Text style={s.earningsHeroLabel}>Total Earnings</Text>
          <Text style={s.earningsHeroAmount}>${EARNINGS.total.toLocaleString()}</Text>
          <View style={s.earningsHeroRow}>
            <View style={s.earningsHeroItem}>
              <Text style={s.heroItemLabel}>Pending</Text>
              <Text style={s.heroItemValue}>${EARNINGS.pending.toLocaleString()}</Text>
            </View>
            <View style={s.earningsHeroItem}>
              <Text style={s.heroItemLabel}>Next Payout</Text>
              <Text style={s.heroItemValue}>{EARNINGS.nextPayout}</Text>
            </View>
          </View>
          <View style={s.payoutMethod}>
            <Icon name="card" size={16} color={Colors.textInverse} />
            <Text style={s.payoutMethodText}>
              {EARNINGS.method} • {EARNINGS.details}
            </Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>Payout History</Text>
        {EARNINGS.payouts.map((p, i) => (
          <View key={i} style={s.payoutRow}>
            <View style={s.payoutLeft}>
              <View style={[s.payoutIcon, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={16} color={Colors.success} />
              </View>
              <View>
                <Text style={s.payoutAmount}>${p.amount.toLocaleString()}</Text>
                <Text style={s.payoutDate}>{p.date}</Text>
              </View>
            </View>
            <StatusBadge status={p.status === 'completed' ? 'active' : 'pending'} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

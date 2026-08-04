import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';

const MOCK_FRIENDS = [
  { id: '1', name: 'Tendai M.', phone: '077 234 5678', initials: 'TM' },
  { id: '2', name: 'Grace K.', phone: '077 345 6789', initials: 'GK' },
  { id: '3', name: 'Joseph N.', phone: '077 456 7890', initials: 'JN' },
  { id: '4', name: 'Ruth M.', phone: '077 567 8901', initials: 'RM' },
  { id: '5', name: 'Devon C.', phone: '077 678 9012', initials: 'DC' },
  { id: '6', name: 'Nyarai P.', phone: '077 789 0123', initials: 'NP' },
];

type SplitType = 'equal' | 'custom';

export default function SplitFareScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { activeRide } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});

  const totalFare = activeRide?.fare.usd ?? 0;
  const splitCount = selectedIds.length + 1;
  const perPerson = splitCount > 0 ? totalFare / splitCount : 0;

  const toggleFriend = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSendRequest = () => {
    if (selectedIds.length === 0) {
      Alert.alert(
        'No friends selected',
        'Please select at least one person to split the fare with.'
      );
      return;
    }

    const names = MOCK_FRIENDS.filter((f) => selectedIds.includes(f.id))
      .map((f) => f.name)
      .join(', ');

    Alert.alert(
      'Split request sent',
      `Split request sent to ${selectedIds.length} people. They'll receive a notification to confirm their share.`,
      [{ text: 'OK', onPress: () => safeBack() }]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={100} height={22} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 44 }} />
        </View>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={120} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width="60%" height={18} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={320} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={52} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  // Empty state
  if (!activeRide) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.6}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Split Fare</Text>
          <View style={s.headerSpacer} />
        </View>
        <View style={s.emptyState}>
          <View style={s.emptyIconWrap}>
            <Icon name="people" size={32} color={Colors.textTertiary} />
          </View>
          <Text style={s.emptyTitle}>No active ride to split</Text>
          <Text style={s.emptySubtitle}>
            Start a ride first, then come back to split the fare with friends.
          </Text>
          <TouchableOpacity style={s.emptyBtn} onPress={() => safeBack()} activeOpacity={0.8}>
            <Text style={s.emptyBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.6}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Split Fare</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Fare Summary */}
        <View style={s.card}>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Total fare</Text>
            <Text style={s.summaryValue}>${totalFare.toFixed(2)}</Text>
          </View>
          <View style={s.divider} />
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Split between</Text>
            <Text style={s.summaryValue}>
              {splitCount} {splitCount === 1 ? 'person' : 'people'}
            </Text>
          </View>
          <View style={s.divider} />
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Each person pays</Text>
            <Text style={s.summaryHighlight}>${perPerson.toFixed(2)}</Text>
          </View>
        </View>

        {/* Add People */}
        <View style={s.sectionHeader}>
          <Text style={s.sectionTitle}>Add people</Text>
          <Text style={s.sectionCount}>
            {selectedIds.length} {selectedIds.length === 1 ? 'person' : 'people'} selected
          </Text>
        </View>

        <View style={s.contactsCard}>
          {MOCK_FRIENDS.map((friend, index) => {
            const isSelected = selectedIds.includes(friend.id);
            return (
              <TouchableOpacity
                key={friend.id}
                style={[s.contactRow, index < MOCK_FRIENDS.length - 1 && s.contactRowBorder]}
                onPress={() => toggleFriend(friend.id)}
                activeOpacity={0.6}
              >
                <View style={[s.avatar, isSelected && s.avatarSelected]}>
                  <Text style={[s.avatarText, isSelected && s.avatarTextSelected]}>
                    {friend.initials}
                  </Text>
                </View>
                <View style={s.contactInfo}>
                  <Text style={s.contactName}>{friend.name}</Text>
                  <Text style={s.contactPhone}>{friend.phone}</Text>
                </View>
                {isSelected ? (
                  <View style={s.checkmarkCircle}>
                    <Icon name="checkmark" size={14} color={Colors.white} />
                  </View>
                ) : (
                  <View style={s.addCircle}>
                    <Icon name="add" size={16} color={Colors.info} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Split Type */}
        <Text style={[s.sectionTitle, { marginTop: Spacing.xl }]}>Split type</Text>

        <View style={s.splitTypeRow}>
          <TouchableOpacity
            style={[s.splitTypeCard, splitType === 'equal' && s.splitTypeCardActive]}
            onPress={() => setSplitType('equal')}
            activeOpacity={0.6}
          >
            <View style={s.splitTypeHeader}>
              <Text style={[s.splitTypeLabel, splitType === 'equal' && s.splitTypeLabelActive]}>
                Equal split
              </Text>
              {splitType === 'equal' && (
                <View style={s.splitTypeCheck}>
                  <Icon name="checkmark" size={12} color={Colors.white} />
                </View>
              )}
            </View>
            <Text style={s.splitTypeDesc}>Everyone pays the same amount</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.splitTypeCard, splitType === 'custom' && s.splitTypeCardActive]}
            onPress={() => setSplitType('custom')}
            activeOpacity={0.6}
          >
            <View style={s.splitTypeHeader}>
              <Text style={[s.splitTypeLabel, splitType === 'custom' && s.splitTypeLabelActive]}>
                Custom amounts
              </Text>
              {splitType === 'custom' && (
                <View style={s.splitTypeCheck}>
                  <Icon name="checkmark" size={12} color={Colors.white} />
                </View>
              )}
            </View>
            <Text style={s.splitTypeDesc}>Set individual amounts</Text>
          </TouchableOpacity>
        </View>

        {/* Custom Amount Inputs */}
        {splitType === 'custom' && selectedIds.length > 0 && (
          <View style={s.customAmountsCard}>
            {MOCK_FRIENDS.filter((f) => selectedIds.includes(f.id)).map((friend, index, arr) => (
              <View key={friend.id} style={[index < arr.length - 1 && s.customRowBorder]}>
                <View style={s.customRow}>
                  <View style={[s.customAvatar, { backgroundColor: Colors.infoLight }]}>
                    <Text style={s.customAvatarText}>{friend.initials}</Text>
                  </View>
                  <View style={s.customInfo}>
                    <Text style={s.customName}>{friend.name}</Text>
                  </View>
                  <TextInput
                    style={s.customInput}
                    placeholder="0.00"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="decimal-pad"
                    value={customAmounts[friend.id] || ''}
                    onChangeText={(text) =>
                      setCustomAmounts((prev) => ({ ...prev, [friend.id]: text }))
                    }
                  />
                </View>
              </View>
            ))}
            <View style={s.customTotalRow}>
              <Text style={s.customTotalLabel}>Remaining for you</Text>
              <Text style={s.customTotalValue}>
                $
                {(() => {
                  const assigned = Object.values(customAmounts).reduce(
                    (sum, val) => sum + (parseFloat(val) || 0),
                    0
                  );
                  const remaining = totalFare - assigned;
                  return remaining > 0 ? remaining.toFixed(2) : '0.00';
                })()}
              </Text>
            </View>
          </View>
        )}

        {/* Send Button */}
        <TouchableOpacity
          style={[s.sendBtn, selectedIds.length === 0 && s.sendBtnDisabled]}
          onPress={handleSendRequest}
          activeOpacity={0.8}
        >
          <Text style={s.sendBtnText}>Send split request</Text>
        </TouchableOpacity>

        <Text style={s.caption}>They'll be asked to confirm via EcoCash or wallet</Text>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    ...Typography.title2,
    textAlign: 'center',
  },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l },

  // Fare summary card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  summaryLabel: { ...Typography.subhead, color: Colors.textSecondary },
  summaryValue: { ...Typography.price, color: Colors.textPrimary },
  summaryHighlight: { ...Typography.priceLarge, color: Colors.info },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
  },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.ms,
  },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary },
  sectionCount: { ...Typography.caption1, color: Colors.textTertiary },

  // Contacts card
  contactsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    gap: Spacing.m,
    minHeight: 60,
  },
  contactRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSelected: {
    backgroundColor: Colors.info,
  },
  avatarText: {
    ...Typography.headline,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  avatarTextSelected: {
    color: Colors.white,
  },
  contactInfo: { flex: 1 },
  contactName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '500' },
  contactPhone: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  checkmarkCircle: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCircle: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    borderWidth: 1.5,
    borderColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Split type
  splitTypeRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginTop: Spacing.s,
  },
  splitTypeCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  splitTypeCardActive: {
    borderColor: Colors.info,
    backgroundColor: Colors.infoLight,
  },
  splitTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xxs,
  },
  splitTypeLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  splitTypeLabelActive: { color: Colors.info },
  splitTypeCheck: {
    width: 20,
    height: 20,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitTypeDesc: { ...Typography.caption1, color: Colors.textTertiary },

  // Custom amounts
  customAmountsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  customRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    marginBottom: Spacing.s,
    paddingBottom: Spacing.s,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  customAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customAvatarText: { ...Typography.caption1, fontWeight: '600', color: Colors.info },
  customInfo: { flex: 1 },
  customName: { ...Typography.subhead, fontWeight: '500', color: Colors.textPrimary },
  customInput: {
    width: 88,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    textAlign: 'right',
    ...Typography.subhead,
    color: Colors.textPrimary,
    paddingHorizontal: Spacing.s,
  },
  customTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.m,
    paddingTop: Spacing.ms,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  customTotalLabel: { ...Typography.subhead, color: Colors.textSecondary },
  customTotalValue: { ...Typography.headline, color: Colors.info },

  // Send button
  sendBtn: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
  sendBtnText: { ...Typography.buttonPrimary },

  caption: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.s,
  },

  // Empty state
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  emptyBtn: {
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.xl,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBtnText: { ...Typography.buttonPrimary },
});

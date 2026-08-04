import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import Colors from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { StatusBadge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

import { KYCLevel, KYC_TIER_LIMITS } from '../../src/types';

const CURRENT_KYC: KYCLevel = 1;

const TIERS: {
  level: KYCLevel;
  label: string;
  icon: string;
  color: string;
  requirements: string[];
  limits: string;
}[] = [
  {
    level: 1,
    label: 'Basic',
    icon: 'person',
    color: Colors.textTertiary,
    requirements: ['Phone Verification', 'Full Name'],
    limits: '$100/day • No withdrawals',
  },
  {
    level: 2,
    label: 'Intermediate',
    icon: 'id-card',
    color: Colors.info,
    requirements: ['National ID Upload', 'Selfie (Liveness Check)'],
    limits: '$500/day • $500 withdrawals',
  },
  {
    level: 3,
    label: 'Full',
    icon: 'shield-checkmark',
    color: Colors.success,
    requirements: ['Proof of Address', 'Bank Statement'],
    limits: '$5,000/day • Unlimited withdrawals',
  },
];

const VERIFICATION_ITEMS = [
  { id: 'v1', label: 'Phone Number', status: 'verified' as const, tier: 1, icon: 'call' },
  { id: 'v2', label: 'Full Name', status: 'verified' as const, tier: 1, icon: 'person' },
  { id: 'v3', label: 'National ID', status: 'pending' as const, tier: 2, icon: 'id-card' },
  { id: 'v4', label: 'Selfie (Liveness)', status: 'unverified' as const, tier: 2, icon: 'camera' },
  {
    id: 'v5',
    label: 'Proof of Address',
    status: 'unverified' as const,
    tier: 3,
    icon: 'document-text',
  },
  { id: 'v6', label: 'Bank Statement', status: 'unverified' as const, tier: 3, icon: 'wallet' },
];

export default function KYCVerificationScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [selectedTier, setSelectedTier] = useState<KYCLevel | null>(null);
  const [verificationItems, setVerificationItems] = useState(VERIFICATION_ITEMS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleVerify = (itemId: string) => {
    setVerificationItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status:
                item.status === 'unverified'
                  ? ('pending' as const)
                  : item.status === 'pending'
                    ? ('verified' as const)
                    : item.status,
            }
          : item
      )
    );
  };

  const currentTierInfo = TIERS[CURRENT_KYC - 1];
  const nextTierInfo = CURRENT_KYC < 3 ? TIERS[CURRENT_KYC] : null;

  const verifiedItems = verificationItems.filter((i) => i.status === 'verified').length;
  const totalItems = verificationItems.length;

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={200} height={24} style={{ marginTop: 24 }} />
          <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 24 }}>
            <SkeletonLoader width={72} height={72} borderRadius={36} />
            <SkeletonLoader width={120} height={20} style={{ marginTop: 12 }} />
            <SkeletonLoader width="100%" height={8} borderRadius={4} style={{ marginTop: 12 }} />
          </View>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonLoader
              key={i}
              width="100%"
              height={64}
              borderRadius={12}
              style={{ marginBottom: 8 }}
            />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Verification (KYC)</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={s.currentTierCard}>
            <View style={s.tierBadgeLarge}>
              <Icon name={currentTierInfo.icon} size={32} color={Colors.white} />
            </View>
            <Text style={s.currentTierLabel}>Current: {currentTierInfo.label}</Text>
            <View style={s.progressRow}>
              <View style={s.progressBg}>
                <View
                  style={[s.progressFill, { width: `${(verifiedItems / totalItems) * 100}%` }]}
                />
              </View>
              <Text style={s.progressText}>
                {verifiedItems}/{totalItems} verified
              </Text>
            </View>
            <Text style={s.currentTierLimit}>{currentTierInfo.limits}</Text>
          </View>

          {nextTierInfo && (
            <TouchableOpacity
              style={s.nextTierCard}
              onPress={() => setSelectedTier((CURRENT_KYC + 1) as KYCLevel)}
              activeOpacity={0.7}
            >
              <View style={s.nextTierLeft}>
                <View style={[s.tierBadgeSm, { backgroundColor: nextTierInfo.color + '20' }]}>
                  <Icon name="arrow-up" size={16} color={nextTierInfo.color} />
                </View>
                <View>
                  <Text style={s.nextTierLabel}>Upgrade to {nextTierInfo.label}</Text>
                  <Text style={s.nextTierDesc}>Increase your limits and unlock more features</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}

          <Text style={s.sectionTitle}>Verification Steps</Text>

          {verificationItems.map((item) => (
            <View key={item.id} style={s.verificationCard}>
              <View style={s.verifLeft}>
                <View
                  style={[
                    s.verifIcon,
                    {
                      backgroundColor:
                        item.status === 'verified'
                          ? Colors.successLight
                          : item.status === 'pending'
                            ? Colors.warningLight
                            : Colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Icon
                    name={item.icon}
                    size={18}
                    color={
                      item.status === 'verified'
                        ? Colors.success
                        : item.status === 'pending'
                          ? Colors.warning
                          : Colors.textTertiary
                    }
                  />
                </View>
                <View>
                  <Text style={s.verifLabel}>{item.label}</Text>
                  <Text style={s.verifTier}>Tier {item.tier} requirement</Text>
                </View>
              </View>
              <View style={s.verifRight}>
                <StatusBadge status={item.status === 'unverified' ? 'inactive' : item.status} />
                {item.status === 'unverified' && (
                  <TouchableOpacity
                    style={s.verifyBtn}
                    onPress={() => handleVerify(item.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={s.verifyBtnText}>Verify</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}

          <Text style={s.sectionTitle}>Tier Benefits</Text>

          {TIERS.map((tier) => (
            <TouchableOpacity
              key={tier.level}
              style={[s.tierCard, tier.level === CURRENT_KYC && s.tierCardActive]}
              onPress={() => setSelectedTier(tier.level)}
              activeOpacity={0.7}
            >
              <View style={[s.tierIcon, { backgroundColor: tier.color + '20' }]}>
                <Icon name={tier.icon} size={22} color={tier.color} />
              </View>
              <View style={s.tierInfo}>
                <View style={s.tierHeader}>
                  <Text style={s.tierName}>{tier.label}</Text>
                  {tier.level === CURRENT_KYC && (
                    <View style={s.currentBadge}>
                      <Text style={s.currentBadgeText}>Current</Text>
                    </View>
                  )}
                </View>
                <Text style={s.tierLimits}>{tier.limits}</Text>
                {tier.requirements.map((req, i) => (
                  <Text key={i} style={s.tierReq}>
                    {i + 1}. {req}
                  </Text>
                ))}
              </View>
            </TouchableOpacity>
          ))}

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>

        <Modal visible={!!selectedTier} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              {selectedTier &&
                (() => {
                  const tier = TIERS[selectedTier - 1];
                  return (
                    <>
                      <View style={s.modalHeader}>
                        <TouchableOpacity onPress={() => setSelectedTier(null)} activeOpacity={0.7}>
                          <Icon name="close" size={24} color={Colors.textPrimary} />
                        </TouchableOpacity>
                        <Text style={s.modalTitle}>{tier.label} Tier</Text>
                        <View style={{ width: 24 }} />
                      </View>
                      <View style={s.modalBody}>
                        <View style={[s.tierPreview, { backgroundColor: tier.color + '10' }]}>
                          <View style={[s.tierPreviewIcon, { backgroundColor: tier.color }]}>
                            <Icon name={tier.icon} size={40} color={Colors.white} />
                          </View>
                          <Text style={[s.tierPreviewName, { color: tier.color }]}>
                            {tier.label}
                          </Text>
                          <Text style={s.tierPreviewLimits}>{tier.limits}</Text>
                        </View>
                        <Text style={s.modalSectionTitle}>Requirements</Text>
                        {tier.requirements.map((req, i) => (
                          <View key={i} style={s.reqItem}>
                            <Icon name="checkmark-circle" size={18} color={Colors.success} />
                            <Text style={s.reqText}>{req}</Text>
                          </View>
                        ))}
                        <Button
                          title={
                            selectedTier <= CURRENT_KYC
                              ? 'Already Verified'
                              : `Start ${tier.label} Verification`
                          }
                          variant={selectedTier <= CURRENT_KYC ? 'outline' : 'primary'}
                          fullWidth={false}
                          onPress={() => {
                            setSelectedTier(null);
                            if (selectedTier > CURRENT_KYC) {
                              setVerificationItems((prev) =>
                                prev.map((item) =>
                                  item.tier === selectedTier && item.status === 'unverified'
                                    ? { ...item, status: 'pending' as const }
                                    : item
                                )
                              );
                            }
                          }}
                        />
                      </View>
                    </>
                  );
                })()}
            </View>
          </View>
        </Modal>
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
    justifyContent: 'space-between',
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
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  scrollContent: { padding: Spacing.ml, paddingBottom: Spacing.xxl },
  currentTierCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tierBadgeLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  currentTierLabel: { ...Typography.title3, color: Colors.textPrimary, marginBottom: Spacing.s },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
    width: '100%',
  },
  progressBg: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: 8, backgroundColor: Colors.primary, borderRadius: 4 },
  progressText: { ...Typography.caption1, color: Colors.textTertiary },
  currentTierLimit: { ...Typography.subhead, color: Colors.textSecondary },
  nextTierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.info + '30',
  },
  nextTierLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  tierBadgeSm: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextTierLabel: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  nextTierDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
    marginTop: Spacing.ms,
  },
  verificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  verifLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  verifIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifLabel: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '500' },
  verifTier: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  verifRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  verifyBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  verifyBtnText: { ...Typography.caption1, color: Colors.white, fontWeight: '600' },
  tierCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.ms,
  },
  tierCardActive: { borderColor: Colors.primary, borderWidth: 2 },
  tierIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tierInfo: { flex: 1 },
  tierHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  tierName: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  currentBadge: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  currentBadgeText: { ...Typography.caption2, color: Colors.primary, fontWeight: '600' },
  tierLimits: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },
  tierReq: { ...Typography.caption1, color: Colors.textSecondary, marginTop: Spacing.xxxs },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '80%',
    paddingBottom: Spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { ...Typography.title3, color: Colors.textPrimary },
  modalBody: { padding: Spacing.ml },
  tierPreview: {
    alignItems: 'center',
    padding: Spacing.xl,
    borderRadius: BorderRadius.l,
    marginBottom: Spacing.l,
  },
  tierPreviewIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  tierPreviewName: { ...Typography.title2, fontWeight: '700', marginBottom: Spacing.xs },
  tierPreviewLimits: { ...Typography.subhead, color: Colors.textSecondary },
  modalSectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  reqItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginBottom: Spacing.s },
  reqText: { ...Typography.callout, color: Colors.textPrimary },
});

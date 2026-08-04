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
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';

const DISPUTE_REASONS = [
  { id: 'wrong_fare', icon: 'cash-outline', label: 'Wrong Fare', desc: 'Charged more than quoted' },
  {
    id: 'wrong_route',
    icon: 'map-outline',
    label: 'Wrong Route',
    desc: 'Driver took unexpected route',
  },
  {
    id: 'driver_behavior',
    icon: 'person-outline',
    label: 'Driver Behavior',
    desc: 'Unprofessional conduct',
  },
  {
    id: 'cancellation',
    icon: 'close-circle-outline',
    label: 'Cancellation Fee',
    desc: 'Charged unfairly for cancellation',
  },
  {
    id: 'lost_item',
    icon: 'cube-outline',
    label: 'Lost Item',
    desc: 'Left something in the vehicle',
  },
  {
    id: 'safety',
    icon: 'shield-outline',
    label: 'Safety Concern',
    desc: 'Felt unsafe during ride',
  },
  { id: 'other', icon: 'ellipsis-horizontal-outline', label: 'Other', desc: 'Something else' },
];

const RECENT_DISPUTES = [
  { id: 'd1', type: 'Wrong Fare', status: 'resolved' as const, date: '18 Jul 2026', amount: 5.0 },
  {
    id: 'd2',
    type: 'Driver Behavior',
    status: 'reviewing' as const,
    date: '22 Jul 2026',
    amount: 0,
  },
];

const STATUS_CONFIG = {
  open: { label: 'Open', color: Colors.warning, bg: Colors.warningLight },
  reviewing: { label: 'Reviewing', color: Colors.info, bg: Colors.infoLight },
  resolved: { label: 'Resolved', color: Colors.success, bg: Colors.successLight },
  closed: { label: 'Closed', color: Colors.textTertiary, bg: Colors.surfaceSecondary },
};

export default function DisputeScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'select' | 'form' | 'submitted'>('select');
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [rideId, setRideId] = useState('');
  const [selectedTab, setSelectedTab] = useState<'new' | 'history'>('new');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = () => {
    setStep('submitted');
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} />
          <View style={s.headerBtn} />
        </View>
        <View style={s.tabBar}>
          <SkeletonLoader width="50%" height={36} borderRadius={4} />
          <SkeletonLoader width="50%" height={36} borderRadius={4} />
        </View>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={200} borderRadius={8} />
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
          <Text style={s.headerTitle}>Report Issue</Text>
          <View style={s.headerBtn} />
        </View>

        <View style={s.tabBar}>
          <TouchableOpacity
            style={[s.tab, selectedTab === 'new' && s.tabActive]}
            onPress={() => setSelectedTab('new')}
            activeOpacity={0.7}
          >
            <Text style={[s.tabText, selectedTab === 'new' && s.tabTextActive]}>New Issue</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.tab, selectedTab === 'history' && s.tabActive]}
            onPress={() => setSelectedTab('history')}
            activeOpacity={0.7}
          >
            <Text style={[s.tabText, selectedTab === 'history' && s.tabTextActive]}>
              My Reports
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {selectedTab === 'history' && (
            <View style={s.section}>
              {RECENT_DISPUTES.length === 0 ? (
                <View style={s.emptyState}>
                  <Icon name="shield-checkmark-outline" size={48} color={Colors.textTertiary} />
                  <Text style={s.emptyTitle}>No reports yet</Text>
                  <Text style={s.emptyDesc}>Your issue reports will appear here</Text>
                </View>
              ) : (
                RECENT_DISPUTES.map((d) => {
                  const cfg = STATUS_CONFIG[d.status];
                  return (
                    <View key={d.id} style={s.disputeCard}>
                      <View style={s.disputeTop}>
                        <View style={[s.disputeBadge, { backgroundColor: cfg.bg }]}>
                          <Text style={[s.disputeBadgeText, { color: cfg.color }]}>
                            {cfg.label}
                          </Text>
                        </View>
                        <Text style={s.disputeDate}>{d.date}</Text>
                      </View>
                      <Text style={s.disputeType}>{d.type}</Text>
                      {d.amount > 0 && (
                        <Text style={s.disputeAmount}>Disputed: ${d.amount.toFixed(2)}</Text>
                      )}
                      {d.status === 'resolved' && (
                        <Text style={s.disputeResolution}>Resolved in your favor</Text>
                      )}
                      {d.status === 'reviewing' && (
                        <View style={s.progressBar}>
                          <View style={s.progressFill} />
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          )}

          {selectedTab === 'new' && step === 'select' && (
            <>
              <View style={s.section}>
                <Text style={s.sectionTitle}>What's the issue?</Text>
                <View style={s.reasonsGrid}>
                  {DISPUTE_REASONS.map((reason) => (
                    <TouchableOpacity
                      key={reason.id}
                      style={[s.reasonCard, selectedReason === reason.id && s.reasonCardActive]}
                      onPress={() => setSelectedReason(reason.id)}
                      activeOpacity={0.7}
                    >
                      <View
                        style={[s.reasonIcon, selectedReason === reason.id && s.reasonIconActive]}
                      >
                        <Icon
                          name={reason.icon}
                          size={22}
                          color={
                            selectedReason === reason.id ? Colors.primary : Colors.textSecondary
                          }
                        />
                      </View>
                      <Text style={s.reasonLabel}>{reason.label}</Text>
                      <Text style={s.reasonDesc}>{reason.desc}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={s.section}>
                <Button
                  title="Continue"
                  onPress={() => setStep('form')}
                  variant="primary"
                  disabled={!selectedReason}
                />
              </View>
            </>
          )}

          {selectedTab === 'new' && step === 'form' && (
            <>
              <View style={s.section}>
                <Text style={s.fieldLabel}>Ride ID (optional)</Text>
                <TextInput
                  style={s.input}
                  value={rideId}
                  onChangeText={setRideId}
                  placeholder="e.g. RIDE-7XK92M"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>

              <View style={s.section}>
                <Text style={s.fieldLabel}>Describe what happened</Text>
                <TextInput
                  style={s.textArea}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Tell us the details..."
                  placeholderTextColor={Colors.textTertiary}
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                />
                <Text style={s.charCount}>{description.length}/500</Text>
              </View>

              <View style={s.section}>
                <Text style={s.fieldLabel}>Attach Evidence (optional)</Text>
                <TouchableOpacity style={s.uploadBtn} activeOpacity={0.7}>
                  <Icon name="cloud-upload-outline" size={24} color={Colors.primary} />
                  <Text style={s.uploadText}>Tap to upload screenshots</Text>
                  <Text style={s.uploadHint}>PNG, JPG up to 5MB each</Text>
                </TouchableOpacity>
              </View>

              <View style={s.section}>
                <View style={s.notice}>
                  <Icon name="information-circle-outline" size={18} color={Colors.info} />
                  <Text style={s.noticeText}>
                    We review all reports within 24 hours. You'll be notified of the outcome.
                  </Text>
                </View>
              </View>

              <View style={s.section}>
                <Button
                  title="Submit Report"
                  onPress={handleSubmit}
                  variant="primary"
                  disabled={description.length < 10}
                />
              </View>
              <View style={s.section}>
                <Button title="Back" onPress={() => setStep('select')} variant="ghost" />
              </View>
            </>
          )}

          {selectedTab === 'new' && step === 'submitted' && (
            <View style={s.successSection}>
              <View style={s.successIcon}>
                <Icon name="checkmark-circle" size={64} color={Colors.success} />
              </View>
              <Text style={s.successTitle}>Report Submitted</Text>
              <Text style={s.successDesc}>
                Your issue has been received. We'll review it and get back to you within 24 hours.
              </Text>
              <Text style={s.successRef}>
                Ref: DISP-{Math.random().toString(36).substring(2, 8).toUpperCase()}
              </Text>
              <View style={s.successActions}>
                <Button title="Done" onPress={() => safeBack()} variant="primary" />
                <View style={{ height: Spacing.s }} />
                <Button
                  title="View My Reports"
                  onPress={() => setSelectedTab('history')}
                  variant="outline"
                />
              </View>
            </View>
          )}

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
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyTitle: { ...Typography.title3, color: Colors.textPrimary, marginTop: Spacing.l },
  emptyDesc: { ...Typography.body, color: Colors.textTertiary, marginTop: Spacing.s },
  disputeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  disputeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  disputeBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
  },
  disputeBadgeText: { ...Typography.caption1, fontWeight: '600' },
  disputeDate: { ...Typography.caption1, color: Colors.textTertiary },
  disputeType: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xxs },
  disputeAmount: { ...Typography.subhead, color: Colors.warning, marginBottom: Spacing.xxs },
  disputeResolution: { ...Typography.footnote, color: Colors.success, marginTop: Spacing.xs },
  progressBar: {
    height: 4,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 2,
    marginTop: Spacing.s,
    overflow: 'hidden',
  },
  progressFill: { width: '60%', height: '100%', backgroundColor: Colors.info, borderRadius: 2 },
  reasonsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  reasonCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  reasonCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '06' },
  reasonIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  reasonIconActive: { backgroundColor: Colors.primary + '15' },
  reasonLabel: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xxs },
  reasonDesc: { ...Typography.caption1, color: Colors.textTertiary },
  fieldLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: Spacing.s,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    ...Typography.body,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    ...Typography.body,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 120,
  },
  charCount: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: Spacing.xxs,
  },
  uploadBtn: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  uploadText: { ...Typography.headline, color: Colors.primary, marginTop: Spacing.s },
  uploadHint: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    padding: Spacing.m,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
  },
  noticeText: { ...Typography.footnote, color: Colors.info, flex: 1 },
  successSection: { alignItems: 'center', paddingHorizontal: Spacing.l, paddingTop: Spacing.xxl },
  successIcon: { marginBottom: Spacing.l },
  successTitle: { ...Typography.title1, color: Colors.textPrimary, marginBottom: Spacing.m },
  successDesc: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.l,
  },
  successRef: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.xl,
  },
  successActions: { width: '100%' },
});

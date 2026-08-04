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
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { Button } from '../../src/components/Button';
import { useApp } from '../../src/store/AppContext';

const REPORT_REASONS = [
  {
    id: 'intoxication',
    icon: 'beer',
    label: 'Intoxication',
    desc: 'Driver appears drunk or high',
    family: 'material-community' as const,
  },
  {
    id: 'reckless_driving',
    icon: 'speedometer',
    label: 'Reckless Driving',
    desc: 'Speeding or dangerous driving',
    family: 'ionicons' as const,
  },
  {
    id: 'misconduct',
    icon: 'hand-left',
    label: 'Misconduct',
    desc: 'Inappropriate behavior',
    family: 'ionicons' as const,
  },
  {
    id: 'other',
    icon: 'ellipsis-horizontal',
    label: 'Other',
    desc: 'Something else',
    family: 'ionicons' as const,
  },
];

const REPORTED_DRIVERS = [
  {
    id: 'drv_001',
    name: 'Tinashe M.',
    vehicle: '2024 Mercedes C-Class',
    plate: 'ABC 1234',
    rating: '4.9',
  },
  {
    id: 'drv_002',
    name: 'Tendai R.',
    vehicle: '2023 Toyota Corolla',
    plate: 'DEF 5678',
    rating: '4.7',
  },
  { id: 'drv_003', name: 'Farai M.', vehicle: '2022 Honda Fit', plate: 'GHI 9012', rating: '4.5' },
];

export default function ReportDriverScreen() {
  const safeBack = useSafeBack();
  const { user, reportDriverForIntoxication } = useApp();

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'select' | 'form' | 'submitted'>('select');
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [rideId, setRideId] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = () => {
    const driver = REPORTED_DRIVERS.find((d) => d.id === selectedDriver);
    if (driver) {
      reportDriverForIntoxication(
        driver.id,
        driver.name,
        user.name || 'Passenger',
        selectedReason === 'intoxication' ? description : undefined
      );
    }
    setStep('submitted');
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={140} height={20} />
          <View style={s.headerBtn} />
        </View>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={200} borderRadius={8} style={{ marginBottom: Spacing.m }} />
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
          <Text style={s.headerTitle}>Report Driver</Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {step === 'select' && (
            <>
              <View style={s.section}>
                <View style={s.notice}>
                  <Icon name="shield-checkmark" size={18} color={Colors.error} />
                  <Text style={[s.noticeText, { color: Colors.error }]}>
                    Reporting a driver is serious. False reports may result in account action.
                  </Text>
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Select your driver</Text>
                {REPORTED_DRIVERS.map((driver) => (
                  <TouchableOpacity
                    key={driver.id}
                    style={[s.driverCard, selectedDriver === driver.id && s.driverCardActive]}
                    onPress={() => setSelectedDriver(driver.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[s.driverAvatar, { backgroundColor: SemanticColors.rideLight }]}>
                      <Text style={[s.driverInitial, { color: SemanticColors.ride }]}>
                        {driver.name.charAt(0)}
                      </Text>
                    </View>
                    <View style={s.driverInfo}>
                      <Text style={s.driverName}>{driver.name}</Text>
                      <Text style={s.driverMeta}>
                        {driver.vehicle} • {driver.plate}
                      </Text>
                      <View style={s.ratingRow}>
                        <Icon name="star" size={12} color={Colors.star} />
                        <Text style={s.driverRating}>{driver.rating}</Text>
                      </View>
                    </View>
                    <View
                      style={[s.radioOuter, selectedDriver === driver.id && s.radioOuterActive]}
                    >
                      {selectedDriver === driver.id && <View style={s.radioInner} />}
                    </View>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>What happened?</Text>
                <View style={s.reasonsGrid}>
                  {REPORT_REASONS.map((reason) => (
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
                          color={selectedReason === reason.id ? Colors.error : Colors.textSecondary}
                          family={reason.family}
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
                  disabled={!selectedReason || !selectedDriver}
                />
              </View>
            </>
          )}

          {step === 'form' && (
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
                <View style={s.notice}>
                  <Icon name="information-circle" size={18} color={Colors.info} />
                  <Text style={s.noticeText}>
                    The driver will be blocked from driving for 24 hours while we investigate.
                    You'll be notified of the outcome.
                  </Text>
                </View>
              </View>

              <View style={s.section}>
                <Button
                  title="Submit Report"
                  onPress={handleSubmit}
                  variant="danger"
                  disabled={description.length < 10}
                />
              </View>
              <View style={s.section}>
                <Button title="Back" onPress={() => setStep('select')} variant="ghost" />
              </View>
            </>
          )}

          {step === 'submitted' && (
            <View style={s.successSection}>
              <View style={s.successIcon}>
                <Icon name="checkmark-circle" size={64} color={Colors.success} />
              </View>
              <Text style={s.successTitle}>Report Submitted</Text>
              <Text style={s.successDesc}>
                Your report has been received. The driver has been blocked from driving while we
                investigate. We'll get back to you within 24 hours.
              </Text>
              <Text style={s.successRef}>
                Ref: RPT-{Math.random().toString(36).substring(2, 8).toUpperCase()}
              </Text>
              <View style={s.successActions}>
                <Button title="Done" onPress={() => safeBack()} variant="primary" />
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
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    padding: Spacing.m,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
  },
  noticeText: { ...Typography.footnote, color: Colors.error, flex: 1 },
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  driverCardActive: { borderColor: SemanticColors.ride, backgroundColor: SemanticColors.rideLight },
  driverAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverInitial: { ...Typography.headline, fontSize: 16 },
  driverInfo: { flex: 1 },
  driverName: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  driverMeta: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    marginTop: Spacing.xxxs,
  },
  driverRating: { ...Typography.caption1, color: Colors.textSecondary },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: { borderColor: SemanticColors.ride },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: SemanticColors.ride },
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
  reasonCardActive: { borderColor: Colors.error, backgroundColor: Colors.errorLight },
  reasonIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  reasonIconActive: { backgroundColor: Colors.errorLight },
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

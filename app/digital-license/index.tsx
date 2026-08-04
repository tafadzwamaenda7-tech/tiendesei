import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { StatusBadge } from '../../src/components/Badge';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const LICENSE_TYPES = [
  { key: 'car', label: 'Class 4 — Car', icon: 'car', price: 25 },
  { key: 'motorcycle', label: 'Class 6 — Motorcycle', icon: 'bicycle', price: 20 },
  { key: 'heavy', label: 'Class 2 — Heavy Vehicle', icon: 'truck', price: 40 },
  { key: 'psv', label: 'Class 1 — PSV (Taxi/Bus)', icon: 'bus', price: 50 },
];

const APPLICATION_STEPS = [
  { key: 'personal', label: 'Personal Details', icon: 'person', done: true },
  { key: 'id', label: 'National ID Upload', icon: 'card', done: true },
  { key: 'medical', label: 'Medical Certificate', icon: 'pulse', done: false },
  { key: 'test', label: 'Driving Test Booking', icon: 'calendar', done: false },
  { key: 'payment', label: 'Payment', icon: 'card', done: false },
];

export default function DigitalLicenseScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<'active' | 'apply' | 'renew'>('active');
  const [selectedLicense, setSelectedLicense] = useState<string | null>(null);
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
          <Text style={s.headerTitle}>Digital License</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── LICENSE CARD ── */}
          <View style={s.licenseCard}>
            <View style={s.licenseHeader}>
              <View style={s.licenseIconWrap}>
                <Icon name="card" size={28} color={Colors.white} />
              </View>
              <View style={s.licenseHeaderText}>
                <Text style={s.licenseTitle}>National Driver's License</Text>
                <StatusBadge status="active" />
              </View>
            </View>
            <View style={s.licenseBody}>
              <View style={s.licenseField}>
                <Text style={s.licenseFieldLabel}>Full Name</Text>
                <Text style={s.licenseFieldValue}>James Tafadzwa</Text>
              </View>
              <View style={s.licenseRow}>
                <View style={[s.licenseField, { flex: 1 }]}>
                  <Text style={s.licenseFieldLabel}>Class</Text>
                  <Text style={s.licenseFieldValue}>Class 4</Text>
                </View>
                <View style={[s.licenseField, { flex: 1 }]}>
                  <Text style={s.licenseFieldLabel}>License No.</Text>
                  <Text style={s.licenseFieldValue}>ZW-48291-7</Text>
                </View>
              </View>
              <View style={s.licenseRow}>
                <View style={[s.licenseField, { flex: 1 }]}>
                  <Text style={s.licenseFieldLabel}>Issue Date</Text>
                  <Text style={s.licenseFieldValue}>15 Jan 2024</Text>
                </View>
                <View style={[s.licenseField, { flex: 1 }]}>
                  <Text style={s.licenseFieldLabel}>Expiry</Text>
                  <Text style={s.licenseFieldValue}>14 Jan 2029</Text>
                </View>
              </View>
            </View>
            <View style={s.licenseFooter}>
              <Icon name="shield-checkmark" size={14} color={Colors.success} />
              <Text style={s.licenseVerified}>Digitally verified — CMVZ | Zimbabwe</Text>
            </View>
          </View>

          {/* ── TABS ── */}
          <View style={s.tabRow}>
            {(['active', 'apply', 'renew'] as const).map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[s.tab, activeTab === tab && s.tabActive]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.7}
              >
                <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
                  {tab === 'active' ? 'My License' : tab === 'apply' ? 'Apply New' : 'Renew'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {activeTab === 'active' && (
            <>
              {/* ── LICENSE BENEFITS ── */}
              <View style={s.section}>
                <Text style={s.sectionTitle}>Digital Benefits</Text>
                <View style={s.benefitsGrid}>
                  {[
                    {
                      icon: 'phone-portrait',
                      label: 'Always on phone',
                      desc: 'No need to carry physical card',
                    },
                    { icon: 'refresh', label: 'Easy renewal', desc: 'Renew online in minutes' },
                    {
                      icon: 'share-social',
                      label: 'Instant share',
                      desc: 'Share with authorities via QR',
                    },
                    {
                      icon: 'shield-checkmark',
                      label: 'Tamper-proof',
                      desc: 'Blockchain-verified digital seal',
                    },
                  ].map((ben) => (
                    <View key={ben.label} style={s.benefitTile}>
                      <Icon name={ben.icon} size={20} color={Colors.primary} />
                      <Text style={s.benefitLabel}>{ben.label}</Text>
                      <Text style={s.benefitDesc}>{ben.desc}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* ── QUICK ACTIONS ── */}
              <View style={s.section}>
                <Text style={s.sectionTitle}>Quick Actions</Text>
                <TouchableOpacity
                  style={s.actionCard}
                  activeOpacity={0.7}
                  onPress={() => setActiveTab('renew')}
                >
                  <IconCircle
                    iconName="refresh"
                    backgroundColor={Colors.infoLight}
                    iconColor={Colors.info}
                    size={40}
                    iconSize={20}
                  />
                  <View style={s.actionInfo}>
                    <Text style={s.actionTitle}>Renew License</Text>
                    <Text style={s.actionSub}>Your license expires in 912 days</Text>
                  </View>
                  <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
                <TouchableOpacity style={s.actionCard} activeOpacity={0.7}>
                  <IconCircle
                    iconName="add"
                    backgroundColor={Colors.successLight}
                    iconColor={Colors.success}
                    size={40}
                    iconSize={20}
                  />
                  <View style={s.actionInfo}>
                    <Text style={s.actionTitle}>Add Endorsement</Text>
                    <Text style={s.actionSub}>Apply for additional vehicle classes</Text>
                  </View>
                  <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
                <TouchableOpacity style={s.actionCard} activeOpacity={0.7}>
                  <IconCircle
                    iconName="share-social"
                    backgroundColor={Colors.primarySurface}
                    iconColor={Colors.primary}
                    size={40}
                    iconSize={20}
                  />
                  <View style={s.actionInfo}>
                    <Text style={s.actionTitle}>Share License</Text>
                    <Text style={s.actionSub}>Generate QR code for verification</Text>
                  </View>
                  <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
                </TouchableOpacity>
              </View>
            </>
          )}

          {activeTab === 'apply' && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Choose License Type</Text>
              {LICENSE_TYPES.map((lt) => {
                const isSelected = selectedLicense === lt.key;
                return (
                  <TouchableOpacity
                    key={lt.key}
                    style={[s.licenseTypeCard, isSelected && s.licenseTypeCardActive]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedLicense(lt.key)}
                  >
                    <View
                      style={[
                        s.licenseTypeIcon,
                        {
                          backgroundColor: isSelected
                            ? Colors.primarySurface
                            : Colors.surfaceSecondary,
                        },
                      ]}
                    >
                      <Icon
                        name={lt.icon}
                        size={22}
                        color={isSelected ? Colors.primary : Colors.textSecondary}
                      />
                    </View>
                    <View style={s.licenseTypeInfo}>
                      <Text style={[s.licenseTypeLabel, isSelected && s.licenseTypeLabelActive]}>
                        {lt.label}
                      </Text>
                      <Text style={s.licenseTypePrice}>Application fee: ${lt.price}</Text>
                    </View>
                    <View style={[s.radio, isSelected && s.radioActive]}>
                      {isSelected && <View style={s.radioInner} />}
                    </View>
                  </TouchableOpacity>
                );
              })}

              {selectedLicense && (
                <View style={s.applicationProgress}>
                  <Text style={s.sectionTitle}>Application Progress</Text>
                  {APPLICATION_STEPS.map((step, i) => (
                    <View key={step.key} style={s.stepRow}>
                      <View style={s.stepIconCol}>
                        <View style={[s.stepCircle, step.done && s.stepCircleDone]}>
                          {step.done ? (
                            <Icon name="checkmark" size={14} color={Colors.white} />
                          ) : (
                            <Icon name={step.icon} size={14} color={Colors.textTertiary} />
                          )}
                        </View>
                        {i < APPLICATION_STEPS.length - 1 && <View style={s.stepLine} />}
                      </View>
                      <View style={s.stepContent}>
                        <Text style={[s.stepLabel, step.done && s.stepLabelDone]}>
                          {step.label}
                        </Text>
                        <Text style={s.stepStatus}>{step.done ? 'Completed' : 'Pending'}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {selectedLicense && (
                <View style={s.applyActions}>
                  <Button title="Continue Application" onPress={() => {}} variant="primary" />
                </View>
              )}
            </View>
          )}

          {activeTab === 'renew' && (
            <View style={s.section}>
              <View style={s.renewInfo}>
                <Icon name="information-circle" size={20} color={Colors.info} />
                <Text style={s.renewInfoText}>
                  Renew your license before it expires on 14 Jan 2029. Early renewal discount
                  available.
                </Text>
              </View>

              <Text style={s.sectionTitle}>Renewal Options</Text>
              {[
                { term: '1 Year', fee: 10, discount: 0 },
                { term: '3 Years', fee: 25, discount: 'Save 17%' },
                { term: '5 Years', fee: 35, discount: 'Save 30%' },
              ].map((opt) => (
                <TouchableOpacity key={opt.term} style={s.renewOption} activeOpacity={0.7}>
                  <View style={s.renewOptionLeft}>
                    <Text style={s.renewTerm}>{opt.term}</Text>
                    {opt.discount && (
                      <View style={s.renewDiscountBadge}>
                        <Text style={s.renewDiscountText}>{opt.discount}</Text>
                      </View>
                    )}
                  </View>
                  <View style={s.renewOptionRight}>
                    <Text style={s.renewFee}>${opt.fee}</Text>
                    <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                  </View>
                </TouchableOpacity>
              ))}

              <View style={s.renewActions}>
                <Button title="Proceed to Renew" onPress={() => {}} variant="primary" />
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
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  headerSpacer: { width: 44 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  /* License Card */
  licenseCard: {
    margin: Spacing.l,
    backgroundColor: '#212121',
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    ...Shadow.md,
  },
  licenseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    padding: Spacing.m,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  licenseIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  licenseHeaderText: { flex: 1, gap: 4 },
  licenseTitle: { fontSize: 16, fontWeight: '800', color: Colors.white, letterSpacing: -0.2 },
  licenseBody: { padding: Spacing.m, gap: Spacing.s },
  licenseField: { gap: 2 },
  licenseFieldLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  licenseFieldValue: { fontSize: 14, fontWeight: '700', color: Colors.white },
  licenseRow: { flexDirection: 'row', gap: Spacing.m },
  licenseFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    padding: Spacing.s,
    backgroundColor: 'rgba(22,163,74,0.1)',
    marginTop: Spacing.s,
  },
  licenseVerified: { fontSize: 11, fontWeight: '600', color: Colors.success },

  /* Tabs */
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.l,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
    marginBottom: Spacing.m,
  },
  tab: { flex: 1, paddingVertical: Spacing.sm, alignItems: 'center', borderRadius: BorderRadius.s },
  tabActive: { backgroundColor: Colors.surface, ...Shadow.xs },
  tabText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '500' },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '600' },

  /* Section */
  section: { paddingHorizontal: Spacing.l, marginBottom: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },

  /* Benefits */
  benefitsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  benefitTile: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.xs,
    ...Shadow.xs,
  },
  benefitLabel: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  benefitDesc: { fontSize: 11, color: Colors.textTertiary, lineHeight: 14 },

  /* Actions */
  actionCard: {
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
  actionInfo: { flex: 1, marginLeft: Spacing.ms },
  actionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  actionSub: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },

  /* License Type Selection */
  licenseTypeCard: {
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
  licenseTypeCardActive: { borderColor: Colors.primary, borderWidth: 1.5 },
  licenseTypeIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  licenseTypeInfo: { flex: 1, marginLeft: Spacing.ms },
  licenseTypeLabel: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  licenseTypeLabelActive: { color: Colors.primary },
  licenseTypePrice: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { borderColor: Colors.primary },
  radioInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.primary },

  /* Application Progress */
  applicationProgress: { marginTop: Spacing.m },
  stepRow: { flexDirection: 'row', marginBottom: 0 },
  stepIconCol: { alignItems: 'center', width: 28 },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  stepCircleDone: { backgroundColor: Colors.success, borderColor: Colors.success },
  stepLine: { width: 2, flex: 1, backgroundColor: Colors.borderLight, minHeight: 24 },
  stepContent: { flex: 1, marginLeft: Spacing.ms, paddingBottom: Spacing.m },
  stepLabel: { fontSize: 14, fontWeight: '600', color: Colors.textTertiary },
  stepLabelDone: { color: Colors.textPrimary, fontWeight: '700' },
  stepStatus: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  applyActions: { marginTop: Spacing.m },

  /* Renew */
  renewInfo: {
    flexDirection: 'row',
    gap: Spacing.s,
    backgroundColor: Colors.infoLight,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.m,
  },
  renewInfoText: { flex: 1, fontSize: 13, color: Colors.info, lineHeight: 18 },
  renewOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  renewOptionLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  renewTerm: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  renewDiscountBadge: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.s,
  },
  renewDiscountText: { fontSize: 10, fontWeight: '800', color: Colors.success },
  renewOptionRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  renewFee: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  renewActions: { marginTop: Spacing.m },
});

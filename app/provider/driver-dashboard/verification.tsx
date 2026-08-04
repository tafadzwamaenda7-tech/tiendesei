import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon, IconCircle } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useApp } from '../../../src/store/AppContext';
import { getComplianceItems } from '../../../src/services/driverSafety';

export default function DriverVerificationScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { driverVerification } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={30} width="50%" style={{ marginBottom: Spacing.l }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  if (!driverVerification) return null;

  const complianceItems = getComplianceItems(driverVerification);
  const allVerified = complianceItems.every((item) => item.status === 'verified');
  const soprietyActive =
    driverVerification.sobrietyStatus === 'clear' ||
    driverVerification.sobrietyStatus === 'under_review';

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => safeBack('/provider/driver-dashboard')}
            style={s.backBtn}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Verification Status</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* DRIVER INFO */}
          <View style={s.driverCard}>
            <IconCircle
              iconName="account"
              iconFamily="material-community"
              iconColor={Colors.white}
              backgroundColor={Colors.primary}
              size={56}
              iconSize={28}
            />
            <View style={s.driverInfo}>
              <Text style={s.driverName}>{driverVerification.driverName}</Text>
              <Text style={s.driverPhone}>{driverVerification.driverPhone}</Text>
            </View>
            <StatusBadge
              status={allVerified && soprietyActive ? 'Approved' : 'Pending'}
              size="medium"
            />
          </View>

          {/* COMPLIANCE STATUS */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Compliance Status</Text>
            <View style={s.card}>
              {complianceItems.map((item, index) => (
                <React.Fragment key={item.label}>
                  <View style={s.complianceRow}>
                    <View
                      style={[
                        s.complianceIcon,
                        {
                          backgroundColor:
                            item.status === 'verified' ? Colors.successLight : Colors.warningLight,
                        },
                      ]}
                    >
                      <Icon
                        name={item.iconName}
                        family="material-community"
                        size={20}
                        color={item.status === 'verified' ? Colors.success : Colors.warning}
                      />
                    </View>
                    <View style={s.complianceInfo}>
                      <Text style={s.complianceLabel}>{item.label}</Text>
                      <Text style={s.complianceDetail}>{item.detail}</Text>
                    </View>
                    <Icon
                      name={item.status === 'verified' ? 'checkmark-circle' : 'time-outline'}
                      size={22}
                      color={item.status === 'verified' ? Colors.success : Colors.warning}
                    />
                  </View>
                  {index < complianceItems.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
              <View style={s.complianceRow}>
                <View
                  style={[
                    s.complianceIcon,
                    { backgroundColor: soprietyActive ? Colors.successLight : Colors.errorLight },
                  ]}
                >
                  <Icon
                    name="shield-check"
                    family="material-community"
                    size={20}
                    color={soprietyActive ? Colors.success : Colors.error}
                  />
                </View>
                <View style={s.complianceInfo}>
                  <Text style={s.complianceLabel}>Sobriety Status</Text>
                  <Text style={s.complianceDetail}>
                    {driverVerification.sobrietyStatus === 'clear'
                      ? 'Clear (No violations)'
                      : driverVerification.sobrietyStatus === 'under_review'
                        ? 'Under Review'
                        : 'Blocked'}
                  </Text>
                </View>
                <Icon
                  name={soprietyActive ? 'shield-checkmark' : 'alert-circle'}
                  size={22}
                  color={soprietyActive ? Colors.success : Colors.error}
                />
              </View>
            </View>
          </View>

          {/* OVERALL STATUS */}
          <View
            style={[
              s.overallCard,
              { backgroundColor: allVerified ? Colors.successLight : Colors.warningLight },
            ]}
          >
            <Icon
              name={allVerified ? 'checkmark-done' : 'time-outline'}
              family="material-community"
              size={28}
              color={allVerified ? Colors.success : Colors.warning}
            />
            <View style={s.overallInfo}>
              <Text
                style={[s.overallTitle, { color: allVerified ? Colors.success : Colors.warning }]}
              >
                {allVerified ? 'All verified and compliant' : 'Verification pending'}
              </Text>
              <Text style={s.overallSubtitle}>
                {allVerified
                  ? 'You are eligible to drive.'
                  : 'Complete all steps to start driving.'}
              </Text>
            </View>
          </View>

          {/* DOCUMENTS */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Uploaded Documents</Text>
            <View style={s.card}>
              {driverVerification.documents.map((doc, index) => (
                <React.Fragment key={doc.id}>
                  <View style={s.docRow}>
                    <Icon name="document-text" size={18} color={Colors.textSecondary} />
                    <View style={s.docInfo}>
                      <Text style={s.docName}>{doc.fileName}</Text>
                      <Text style={s.docMeta}>
                        {doc.status} ·{' '}
                        {new Date(doc.uploadedAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    <StatusBadge status={doc.status} />
                  </View>
                  {index < driverVerification.documents.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Button
              title="Go to Vehicle Documents"
              variant="secondary"
              onPress={() => router.push('/provider/driver-dashboard/vehicle-documents')}
              leftIcon={<Icon name="car" size={18} color={Colors.primary} />}
            />
            <Button
              title="Sign Sobriety Declaration"
              variant="primary"
              onPress={() => router.push('/provider/driver-dashboard/sobriety-declaration')}
              style={{ marginTop: Spacing.s }}
              leftIcon={<Icon name="shield-checkmark" size={18} color={Colors.white} />}
            />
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
  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    gap: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  driverPhone: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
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
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  complianceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    gap: Spacing.s,
  },
  complianceIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  complianceInfo: {
    flex: 1,
  },
  complianceLabel: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  complianceDetail: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  overallCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  overallInfo: {
    flex: 1,
  },
  overallTitle: {
    ...Typography.headline,
    fontWeight: '700',
  },
  overallSubtitle: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    minHeight: 52,
  },
  docInfo: {
    flex: 1,
  },
  docName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  docMeta: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
});

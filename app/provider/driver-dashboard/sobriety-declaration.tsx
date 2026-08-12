import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon, IconCircle } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { useApp } from '../../../src/store/AppContext';

const DECLARATIONS = [
  { id: 'age', text: 'I am over 18 years old.', iconName: 'fingerprint' },
  { id: 'license', text: "I hold a valid driver's license.", iconName: 'card-account-details' },
  {
    id: 'sober',
    text: 'I have not consumed any alcohol or drugs in the last 12 hours.',
    iconName: 'shield-check',
  },
  { id: 'vehicle', text: 'My vehicle is roadworthy and insured.', iconName: 'car' },
];

export default function SobrietyDeclarationScreen() {
  const safeBack = useSafeBack();
  const router = useRouter();
  const { recordSobrietyDeclaration, sobrietyDeclaration, isDriverBlocked } = useApp();
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const allConfirmed = DECLARATIONS.every((d) => confirmed[d.id]);
  const blocked = isDriverBlocked();

  const toggleConfirm = (id: string) => {
    setConfirmed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = () => {
    if (!allConfirmed || blocked) return;
    recordSobrietyDeclaration();
    setSubmitted(true);
  };

  if (blocked) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => safeBack('/provider/driver-dashboard')}
            style={s.backBtn}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Sobriety Declaration</Text>
          <View style={s.headerSpacer} />
        </View>
        <View style={s.centerContent}>
          <View style={[s.blockedBadge, { backgroundColor: Colors.errorLight }]}>
            <Icon name="lock-closed" size={48} color={Colors.error} />
          </View>
          <Text style={[s.blockedTitle, { color: Colors.error }]}>DRIVING BLOCKED</Text>
          <Text style={s.blockedSubtitle}>
            You are currently blocked from driving due to a failed sobriety check or a passenger
            report.
          </Text>
          <Text style={s.blockedHint}>Please rest and try again later.</Text>
          <Button
            title="Contact Support"
            variant="outline"
            onPress={() => router.push('/support')}
            leftIcon={<Icon name="headset" size={18} color={Colors.primary} />}
            style={{ marginTop: Spacing.xl }}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (submitted) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => safeBack('/provider/driver-dashboard')}
            style={s.backBtn}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Sobriety Declaration</Text>
          <View style={s.headerSpacer} />
        </View>
        <View style={s.centerContent}>
          <View style={[s.blockedBadge, { backgroundColor: Colors.successLight }]}>
            <Icon name="checkmark-circle" size={48} color={Colors.success} />
          </View>
          <Text style={[s.blockedTitle, { color: Colors.success }]}>DECLARATION RECORDED</Text>
          <Text style={s.blockedSubtitle}>
            Thank you for confirming. Your sobriety declaration is valid for 12 hours.
          </Text>
          <View style={s.expiryCard}>
            <Icon name="time-outline" size={20} color={Colors.primary} />
            <Text style={s.expiryText}>
              {sobrietyDeclaration
                ? 'Valid until ' +
                  new Date(sobrietyDeclaration.expiresAt).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Valid for the next 12 hours'}
            </Text>
          </View>
          <Button
            title="GO ONLINE"
            variant="primary"
            size="large"
            onPress={() => safeBack('/provider/driver-dashboard')}
            leftIcon={<Icon name="power" size={20} color={Colors.white} />}
            style={{ marginTop: Spacing.xl }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => safeBack('/provider/driver-dashboard')}
          style={s.backBtn}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Sobriety Declaration</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.infoCard}>
          <IconCircle
            iconName="shield-checkmark"
            iconColor={Colors.white}
            backgroundColor={Colors.primary}
            size={52}
            iconSize={26}
          />
          <View style={s.infoTextWrap}>
            <Text style={s.infoTitle}>Safety First</Text>
            <Text style={s.infoSubtitle}>
              Tiendesei has zero tolerance for drinking and driving.
            </Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>Please confirm:</Text>

        <View style={s.card}>
          {DECLARATIONS.map((item, index) => {
            const isChecked = confirmed[item.id];
            return (
              <React.Fragment key={item.id}>
                <TouchableOpacity
                  style={s.declarationRow}
                  activeOpacity={0.7}
                  onPress={() => toggleConfirm(item.id)}
                >
                  <View
                    style={[
                      s.checkCircle,
                      { backgroundColor: isChecked ? Colors.success : Colors.surfaceSecondary },
                    ]}
                  >
                    {isChecked && <Icon name="checkmark" size={16} color={Colors.white} />}
                  </View>
                  <View style={s.declarationIcon}>
                    <Icon
                      name={item.iconName}
                      family="material-community"
                      size={20}
                      color={Colors.primary}
                    />
                  </View>
                  <Text style={[s.declarationText, isChecked && s.declarationTextChecked]}>
                    {item.text}
                  </Text>
                </TouchableOpacity>
                {index < DECLARATIONS.length - 1 && <View style={s.divider} />}
              </React.Fragment>
            );
          })}
        </View>

        <View style={s.section}>
          <Button
            title="GO ONLINE"
            variant="primary"
            size="large"
            disabled={!allConfirmed}
            onPress={handleSubmit}
            leftIcon={<Icon name="power" size={20} color={Colors.white} />}
          />
          {!allConfirmed && (
            <Text style={s.hintText}>Please confirm all declarations to go online.</Text>
          )}
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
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
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  infoSubtitle: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.xl,
    marginBottom: Spacing.m,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    marginHorizontal: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  declarationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    minHeight: 64,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declarationIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declarationText: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  declarationTextChecked: {
    color: Colors.success,
  },
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.xl,
  },
  hintText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.m,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  blockedBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  blockedTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: Spacing.m,
  },
  blockedSubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  blockedHint: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginTop: Spacing.m,
    textAlign: 'center',
  },
  expiryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    marginTop: Spacing.xl,
  },
  expiryText: {
    ...Typography.footnote,
    color: Colors.primary,
    fontWeight: '600',
  },
});

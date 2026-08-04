import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const EMERGENCY_CONTACTS = [
  { id: '1', name: 'Sarah Moyo', role: 'Sister', phone: '+263 77 987 6543' },
  { id: '2', name: 'David Moyo', role: 'Brother', phone: '+263 78 123 4567' },
];

const RECENT_ACTIONS = [
  {
    id: '1',
    text: 'Location shared with Sarah Moyo',
    time: '2 hours ago',
    icon: 'location-outline',
  },
  { id: '2', text: 'Emergency contacts updated', time: '1 day ago', icon: 'people-outline' },
  {
    id: '3',
    text: 'Safety check-in completed',
    time: '3 days ago',
    icon: 'checkmark-circle-outline',
  },
];

export default function SafetyScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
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
          <View style={s.headerCenter}>
            <Icon name="shield-checkmark-outline" size={20} color={Colors.success} />
            <Text style={s.headerTitle}>Safety Center</Text>
          </View>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.section}>
            <View style={s.scoreCard}>
              <View style={s.scoreBadge}>
                <Icon name="shield-checkmark" size={24} color={Colors.white} />
              </View>
              <Text style={s.scoreValue}>87/100</Text>
              <Text style={s.scoreLabel}>Your safety score</Text>
              <View style={s.scoreBar}>
                <View style={[s.scoreBarFill, { width: '87%' }]} />
              </View>
              <Text style={s.scoreHint}>Your account is well protected</Text>
            </View>
          </View>

          <View style={s.sosSection}>
            <TouchableOpacity style={s.sosOuter} activeOpacity={0.7}>
              <View style={s.sosInner}>
                <Icon name="alert-circle" size={32} color={Colors.white} />
                <Text style={s.sosText}>Emergency</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Emergency Contacts</Text>
            <View style={s.card}>
              {EMERGENCY_CONTACTS.map((contact, index) => (
                <React.Fragment key={contact.id}>
                  <View style={s.contactRow}>
                    <IconCircle
                      iconName="person"
                      backgroundColor={Colors.primarySurface}
                      iconColor={Colors.primary}
                      size={44}
                      iconSize={22}
                    />
                    <View style={s.contactInfo}>
                      <Text style={s.contactName}>{contact.name}</Text>
                      <Text style={s.contactRole}>{contact.role}</Text>
                      <Text style={s.contactPhone}>{contact.phone}</Text>
                    </View>
                    <TouchableOpacity style={s.callBtn} activeOpacity={0.7}>
                      <Icon name="call-outline" size={18} color={Colors.success} />
                    </TouchableOpacity>
                  </View>
                  {index < EMERGENCY_CONTACTS.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
              <TouchableOpacity style={s.addContactBtn} activeOpacity={0.7}>
                <Icon name="add-circle-outline" size={18} color={Colors.primary} />
                <Text style={s.addContactText}>Add Emergency Contact</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Recent Safety Actions</Text>
            <View style={s.card}>
              {RECENT_ACTIONS.map((action, index) => (
                <React.Fragment key={action.id}>
                  <View style={s.actionRow}>
                    <View style={s.actionIconWrap}>
                      <Icon name={action.icon} size={18} color={Colors.primary} />
                    </View>
                    <View style={s.actionInfo}>
                      <Text style={s.actionText}>{action.text}</Text>
                      <Text style={s.actionTime}>{action.time}</Text>
                    </View>
                  </View>
                  {index < RECENT_ACTIONS.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Button
              title="Report Issue"
              onPress={() => {}}
              variant="danger"
              leftIcon={<Icon name="flag-outline" size={18} color={Colors.white} />}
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
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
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
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  scoreCard: {
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.successMuted,
  },
  scoreBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  scoreValue: {
    fontSize: 40,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -1,
  },
  scoreLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginTop: Spacing.xxs,
    fontWeight: '500',
  },
  scoreBar: {
    width: '100%',
    height: 6,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 3,
    marginTop: Spacing.m,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 3,
  },
  scoreHint: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.s,
  },
  sosSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  sosOuter: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Colors.errorMuted,
  },
  sosInner: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
    marginTop: Spacing.xs,
    letterSpacing: 0.5,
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
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
  },
  contactInfo: {
    flex: 1,
    marginLeft: Spacing.ms,
  },
  contactName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  contactRole: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
  },
  contactPhone: {
    ...Typography.caption1,
    color: Colors.info,
    marginTop: Spacing.xxxs,
  },
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addContactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.s,
    gap: Spacing.s,
    marginTop: Spacing.s,
    minHeight: 44,
  },
  addContactText: {
    ...Typography.footnote,
    color: Colors.primary,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
  },
  actionIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  actionInfo: {
    flex: 1,
  },
  actionText: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
  actionTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
});

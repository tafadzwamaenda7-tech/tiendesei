import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

const MOCK_CONTACTS: Contact[] = [
  { id: '1', name: 'Grace M.', phone: '+263 77 123 4567', relationship: 'Sister' },
  { id: '2', name: 'Peter K.', phone: '+263 78 234 5678', relationship: 'Friend' },
  { id: '3', name: 'Sarah N.', phone: '+263 71 345 6789', relationship: 'Partner' },
];

function CustomToggle({
  value,
  onToggle,
  activeColor,
}: {
  value: boolean;
  onToggle: () => void;
  activeColor?: string;
}) {
  const color = activeColor ?? Colors.info;
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onToggle}
      style={[toggleStyles.track, { backgroundColor: value ? color : Colors.border }]}
    >
      <View
        style={[
          toggleStyles.knob,
          {
            backgroundColor: Colors.white,
            marginLeft: value ? 22 : 2,
          },
        ]}
      />
    </TouchableOpacity>
  );
}

function ToggleRow({
  label,
  icon,
  iconColor,
  value,
  onToggle,
  subtitle,
}: {
  label: string;
  icon: string;
  iconColor: string;
  value: boolean;
  onToggle: () => void;
  subtitle?: string;
}) {
  return (
    <View style={s.toggleRow}>
      <View style={s.toggleRowLeft}>
        <View style={[s.toggleIconBg, { backgroundColor: Colors.surfaceSecondary }]}>
          <Icon name={icon} size={18} color={iconColor} />
        </View>
        <View style={s.toggleTextGroup}>
          <Text style={s.toggleLabel}>{label}</Text>
          {subtitle ? <Text style={s.toggleSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      <CustomToggle value={value} onToggle={onToggle} activeColor={iconColor} />
    </View>
  );
}

export default function SafetyScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [sosHeld, setSosHeld] = useState(false);
  const sosTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [shareLiveTrip, setShareLiveTrip] = useState(true);
  const [contacts, setContacts] = useState<Contact[]>(MOCK_CONTACTS);

  const [routeDeviation, setRouteDeviation] = useState(true);
  const [speedAlerts, setSpeedAlerts] = useState(false);
  const [audioRecording, setAudioRecording] = useState(false);

  const handleSosPressIn = useCallback(() => {
    setSosHeld(true);
    sosTimer.current = setTimeout(() => {
      Alert.alert('Emergency SOS', 'Connecting to emergency services...');
    }, 3000);
  }, []);

  const handleSosPressOut = useCallback(() => {
    setSosHeld(false);
    if (sosTimer.current) {
      clearTimeout(sosTimer.current);
      sosTimer.current = null;
    }
  }, []);

  const handleRemoveContact = useCallback((id: string) => {
    Alert.alert('Remove Contact', 'Are you sure you want to remove this trusted contact?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setContacts((prev) => prev.filter((c) => c.id !== id)),
      },
    ]);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={80} height={22} />
          <View style={{ width: 44 }} />
        </View>
        <View style={s.scrollContent}>
          <SkeletonLoader
            width={96}
            height={96}
            borderRadius={48}
            style={{ alignSelf: 'center', marginVertical: Spacing.xl }}
          />
          <SkeletonLoader height={200} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={200} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={160} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Safety</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* SOS Button */}
        <View style={s.sosContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPressIn={handleSosPressIn}
            onPressOut={handleSosPressOut}
            style={[s.sosButton, sosHeld && s.sosButtonActive]}
          >
            <Icon name="alert" size={36} color={Colors.surface} />
          </TouchableOpacity>
          <Text style={s.sosLabel}>Emergency SOS</Text>
          <Text style={s.sosSubtitle}>Hold for 3 seconds</Text>
        </View>

        {/* Share Trip */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Share Trip</Text>

          <ToggleRow
            label="Share Live Trip"
            icon="people"
            iconColor={Colors.info}
            value={shareLiveTrip}
            onToggle={() => setShareLiveTrip((v) => !v)}
          />

          <View style={s.contactsHeader}>
            <Text style={s.contactsHeaderText}>Trusted Contacts</Text>
            <View style={s.contactsCountBadge}>
              <Text style={s.contactsCountText}>{contacts.length}</Text>
            </View>
          </View>

          {contacts.map((contact) => (
            <View key={contact.id} style={s.contactCard}>
              <View style={s.contactAvatar}>
                <Text style={s.contactInitial}>{contact.name.charAt(0)}</Text>
              </View>
              <View style={s.contactInfo}>
                <Text style={s.contactName}>{contact.name}</Text>
                <Text style={s.contactDetail}>
                  {contact.relationship} · {contact.phone}
                </Text>
              </View>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleRemoveContact(contact.id)}
                style={s.removeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={s.removeBtnText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}

          <TouchableOpacity activeOpacity={0.7} style={s.addContactBtn}>
            <Icon name="add-circle-outline" size={20} color={Colors.info} />
            <Text style={s.addContactText}>Add Contact</Text>
          </TouchableOpacity>
        </View>

        {/* Trip Monitoring */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Trip Monitoring</Text>

          <ToggleRow
            label="Route Deviation Alerts"
            icon="information-circle"
            iconColor={Colors.info}
            value={routeDeviation}
            onToggle={() => setRouteDeviation((v) => !v)}
            subtitle="Alerts if driver deviates from route"
          />

          <View style={s.divider} />

          <ToggleRow
            label="Speed Alerts"
            icon="speedometer"
            iconColor={Colors.warning}
            value={speedAlerts}
            onToggle={() => setSpeedAlerts((v) => !v)}
            subtitle="Alerts for excessive speed"
          />

          <View style={s.divider} />

          <ToggleRow
            label="Audio Recording"
            icon="mic"
            iconColor={SemanticColors.ride}
            value={audioRecording}
            onToggle={() => setAudioRecording((v) => !v)}
            subtitle="Record trip audio for safety"
          />
        </View>

        {/* Safety Resources */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Safety Resources</Text>

          <TouchableOpacity activeOpacity={0.7} style={s.resourceRow}>
            <View style={[s.resourceIcon, { backgroundColor: Colors.errorLight }]}>
              <Icon name="call" size={18} color={Colors.error} />
            </View>
            <View style={s.resourceInfo}>
              <Text style={s.resourceLabel}>Emergency Services</Text>
              <Text style={s.resourceValue}>Call 999</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>

          <View style={s.divider} />

          <TouchableOpacity activeOpacity={0.7} style={s.resourceRow}>
            <View style={[s.resourceIcon, { backgroundColor: Colors.warningLight }]}>
              <Icon name="car" size={18} color={Colors.warning} />
            </View>
            <View style={s.resourceInfo}>
              <Text style={s.resourceLabel}>Roadside Assistance</Text>
              <Text style={s.resourceValue}>Call 0800-SAFE</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>

          <View style={s.divider} />

          <TouchableOpacity
            activeOpacity={0.7}
            style={s.resourceRow}
            onPress={() => router.push('/ride/report-driver')}
          >
            <View style={[s.resourceIcon, { backgroundColor: Colors.errorLight }]}>
              <Icon name="flag" size={18} color={Colors.error} />
            </View>
            <View style={s.resourceInfo}>
              <Text style={[s.resourceLabel, { color: Colors.error }]}>Report Issue</Text>
            </View>
            <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const toggleStyles = StyleSheet.create({
  track: {
    width: 51,
    height: 31,
    borderRadius: 16,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  knob: {
    width: 27,
    height: 27,
    borderRadius: BorderRadius.full,
    ...Shadow.xs,
  },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  headerTitle: { ...Typography.title2 },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingTop: Spacing.m, gap: Spacing.m },

  sosContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  sosButton: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
    ...Shadow.lg,
  },
  sosButtonActive: {
    opacity: 0.8,
  },
  sosLabel: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  sosSubtitle: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  sectionTitle: {
    ...Typography.headline,
    marginBottom: Spacing.ms,
  },

  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    minHeight: 56,
  },
  toggleRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: Spacing.m,
  },
  toggleIconBg: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTextGroup: {
    flex: 1,
  },
  toggleLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  toggleSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },

  contactsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: Spacing.m,
    marginBottom: Spacing.ms,
  },
  contactsHeaderText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  contactsCountBadge: {
    backgroundColor: Colors.textTertiary,
    width: 22,
    height: 22,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactsCountText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textInverse,
  },

  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.s,
    gap: Spacing.m,
    minHeight: 60,
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.infoMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactInitial: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.info,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  contactDetail: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  removeBtn: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnText: {
    ...Typography.footnote,
    color: Colors.error,
    fontWeight: '500',
  },

  addContactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.m,
    marginTop: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.m,
    minHeight: 52,
  },
  addContactText: {
    ...Typography.subhead,
    color: Colors.info,
    fontWeight: '500',
  },

  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.xs,
  },

  resourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    paddingVertical: Spacing.ms,
    minHeight: 56,
  },
  resourceIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resourceInfo: {
    flex: 1,
  },
  resourceLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  resourceValue: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
});

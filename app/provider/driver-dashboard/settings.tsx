import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Switch,
} from 'react-native';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';

export default function DriverSettingsScreen() {
  const safeBack = useSafeBack();
  const { user, addDriverAvailability, ridePreferences, setRidePreferences } = useApp();
  const [available, setAvailable] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);
  const [quietRide, setQuietRide] = useState(ridePreferences.quietRide);
  const [petFriendly, setPetFriendly] = useState(false);

  const persistAvailability = () => {
    addDriverAvailability({
      id: `DAVL-${Date.now()}`,
      driverId: user.id,
      days: [1, 2, 3, 4, 5, 6],
      startTime: '09:00',
      endTime: '18:00',
      routes: [],
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Driver Settings</Text>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: Spacing.l, paddingBottom: Spacing.xxl }}
      >
        <View style={s.card}>
          <Text style={s.sectionTitle}>Availability</Text>
          <ToggleRow
            icon="power"
            label="Available for rides"
            value={available}
            onChange={(v) => {
              setAvailable(v);
              persistAvailability();
            }}
          />
          <ToggleRow
            icon="flash"
            label="Auto-accept nearby rides"
            value={autoAccept}
            onChange={setAutoAccept}
            last
          />
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Preferences</Text>
          <ToggleRow
            icon="volume-mute"
            label="Quiet ride mode"
            value={quietRide}
            onChange={(v) => {
              setQuietRide(v);
              setRidePreferences({ ...ridePreferences, quietRide: v });
            }}
          />
          <ToggleRow
            icon="paw"
            label="Pet friendly"
            value={petFriendly}
            onChange={setPetFriendly}
            last
          />
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Vehicle</Text>
          <InfoRow icon="car" label="Vehicle" value="Toyota Prius 2022 · Silver" />
          <InfoRow icon="speedometer" label="License plate" value="ABC 123" last />
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Rates</Text>
          <InfoRow icon="cash" label="Base fare" value="$2.50" />
          <InfoRow icon="trending-up" label="Per km" value="$1.20" />
          <InfoRow icon="time" label="Per minute" value="$0.35" last />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ToggleRow({
  icon,
  label,
  value,
  onChange,
  last = false,
}: {
  icon: string;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[s.row, !last && s.rowBorder]}>
      <Icon name={icon} size={18} color={Colors.textSecondary} />
      <Text style={s.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
        thumbColor={value ? Colors.primary : Colors.white}
      />
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
  last = false,
}: {
  icon: string;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[s.row, !last && s.rowBorder]}>
      <Icon name={icon} size={18} color={Colors.textSecondary} />
      <Text style={s.rowLabel}>{label}</Text>
      <Text style={s.rowValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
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
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  sectionTitle: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    marginBottom: Spacing.s,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.s, gap: Spacing.ms },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  rowLabel: { flex: 1, ...Typography.subhead, color: Colors.textPrimary },
  rowValue: { ...Typography.subhead, color: Colors.textSecondary },
});

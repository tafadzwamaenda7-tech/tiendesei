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
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';

export default function RestaurantSettingsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [open, setOpen] = useState(true);
  const [autoConfirm, setAutoConfirm] = useState(true);
  const [prepAlerts, setPrepAlerts] = useState(true);
  const [pickupOnly, setPickupOnly] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Restaurant Settings</Text>
        <View style={{ width: 44 }} />
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: Spacing.l, paddingBottom: Spacing.xxl }}
      >
        <View style={s.card}>
          <Text style={s.sectionTitle}>Operations</Text>
          <ToggleRow icon="power" label="Restaurant open" value={open} onChange={setOpen} />
          <ToggleRow
            icon="checkmark-circle"
            label="Auto-confirm orders"
            value={autoConfirm}
            onChange={setAutoConfirm}
          />
          <ToggleRow
            icon="alarm"
            label="Prep time alerts"
            value={prepAlerts}
            onChange={setPrepAlerts}
          />
          <ToggleRow
            icon="walk"
            label="Pickup only"
            value={pickupOnly}
            onChange={setPickupOnly}
            last
          />
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Hours</Text>
          <InfoRow icon="time" label="Mon-Fri" value="08:00 - 22:00" />
          <InfoRow icon="time" label="Sat" value="09:00 - 23:00" />
          <InfoRow icon="time" label="Sun" value="10:00 - 21:00" last />
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Menu</Text>
          <InfoRow icon="restaurant" label="Active items" value="24" />
          <InfoRow icon="trending-up" label="Best seller" value="Grilled Chicken Bowl" last />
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
      <Icon name={icon} size={18} color={SemanticColors.eat} />
      <Text style={s.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: Colors.border, true: SemanticColors.eat + '40' }}
        thumbColor={value ? SemanticColors.eat : Colors.white}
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

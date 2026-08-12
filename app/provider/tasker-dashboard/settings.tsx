import React, { useState, useCallback } from 'react';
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
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';

const SKILLS = ['Delivery', 'Shopping', 'Assembly', 'Cleaning', 'Moving', 'Tech Support'];

const TASKER_ID = 'tsk_001';

export default function TaskerSettingsScreen() {
  const safeBack = useSafeBack();
  const { addTaskerAvailability } = useApp();
  const [available, setAvailable] = useState(true);
  const [autoBid, setAutoBid] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['Delivery', 'Shopping']);

  const persistAvailability = useCallback(
    (skills: string[]) => {
      addTaskerAvailability({
        id: `AVAIL-${Date.now()}`,
        taskerId: TASKER_ID,
        days: [1, 2, 3, 4, 5, 6],
        startTime: '09:00',
        endTime: '18:00',
        categories: skills,
      });
    },
    [addTaskerAvailability]
  );

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) => {
      const next = prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill];
      persistAvailability(next);
      return next;
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Tasker Settings</Text>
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
            label="Available for tasks"
            value={available}
            onChange={(v) => {
              setAvailable(v);
              persistAvailability(selectedSkills);
            }}
          />
          <ToggleRow
            icon="flash"
            label="Auto-bid on nearby tasks"
            value={autoBid}
            onChange={setAutoBid}
          />
          <ToggleRow
            icon="notifications"
            label="Task notifications"
            value={notifications}
            onChange={setNotifications}
            last
          />
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Skills</Text>
          <View style={s.skillRow}>
            {SKILLS.map((skill) => (
              <TouchableOpacity
                key={skill}
                style={[s.skillPill, selectedSkills.includes(skill) && s.skillPillActive]}
                onPress={() => toggleSkill(skill)}
              >
                <Text style={[s.skillText, selectedSkills.includes(skill) && s.skillTextActive]}>
                  {skill}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={s.card}>
          <Text style={s.sectionTitle}>Pricing</Text>
          <InfoRow icon="cash" label="Hourly rate" value="$15.00/hr" />
          <InfoRow icon="trending-up" label="Minimum bid" value="$5.00" last />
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
      <Icon name={icon} size={18} color={SemanticColors.errands} />
      <Text style={s.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: Colors.border, true: SemanticColors.errands + '40' }}
        thumbColor={value ? SemanticColors.errands : Colors.white}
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
  skillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  skillPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  skillPillActive: { backgroundColor: SemanticColors.errands, borderColor: SemanticColors.errands },
  skillText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  skillTextActive: { color: Colors.white },
});

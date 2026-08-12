import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';
import { Typography } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { Icon } from './Icon';

export interface StatusTimelineStep {
  label: string;
  time?: string;
  done: boolean;
}

interface UnifiedStatusBarProps {
  statusLabel: string;
  statusIcon: string;
  accent: string;
  timeline: StatusTimelineStep[];
  currentEtaMin?: number;
}

export function UnifiedStatusBar({
  statusLabel,
  statusIcon,
  accent,
  timeline,
  currentEtaMin,
}: UnifiedStatusBarProps) {
  const [expanded, setExpanded] = useState(false);
  const doneCount = timeline.filter((t) => t.done).length;

  return (
    <View style={s.wrap}>
      <TouchableOpacity
        style={[s.bar, { borderLeftColor: accent }]}
        activeOpacity={0.8}
        onPress={() => setExpanded((prev) => !prev)}
      >
        <View style={[s.iconWrap, { backgroundColor: accent + '1A' }]}>
          <Icon name={statusIcon} size={16} color={accent} />
        </View>
        <View style={s.info}>
          <Text style={s.status}>{statusLabel}</Text>
          <Text style={s.meta}>
            {doneCount}/{timeline.length} steps done
            {typeof currentEtaMin === 'number' ? ` · ETA ${currentEtaMin} min` : ''}
          </Text>
        </View>
        <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={Colors.textTertiary}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={s.timeline}>
          {timeline.map((step, i) => (
            <View key={`${step.label}-${i}`} style={s.stepRow}>
              <View style={s.stepCol}>
                <View
                  style={[
                    s.stepDot,
                    {
                      backgroundColor: step.done ? accent : Colors.border,
                      borderColor: step.done ? accent : Colors.border,
                    },
                  ]}
                >
                  {step.done && <Icon name="checkmark" size={10} color={Colors.white} />}
                </View>
                {i < timeline.length - 1 && (
                  <View
                    style={[s.stepLine, { backgroundColor: step.done ? accent : Colors.border }]}
                  />
                )}
              </View>
              <View style={s.stepInfo}>
                <Text style={[s.stepLabel, step.done && { color: Colors.textPrimary }]}>
                  {step.label}
                </Text>
                {step.time ? (
                  <Text style={s.stepTime}>{step.time}</Text>
                ) : step.done ? (
                  <Text style={s.stepTime}>Complete</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    marginBottom: Spacing.m,
    ...Shadow.sm,
    borderRadius: BorderRadius.l,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.m,
    gap: Spacing.s,
    borderLeftWidth: 3,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1 },
  status: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  meta: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
  timeline: {
    paddingHorizontal: Spacing.m,
    paddingBottom: Spacing.m,
    paddingTop: Spacing.xs,
  },
  stepRow: { flexDirection: 'row' },
  stepCol: { alignItems: 'center', width: 18 },
  stepDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLine: { width: 2, flex: 1, minHeight: 22, marginVertical: 2 },
  stepInfo: { flex: 1, paddingLeft: Spacing.s, paddingBottom: Spacing.m },
  stepLabel: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  stepTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 1 },
});

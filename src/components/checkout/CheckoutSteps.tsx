import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Icon } from '../Icon';

interface CheckoutStepsProps {
  steps: string[];
  current: number;
  accent: string;
}

export function CheckoutSteps({ steps, current, accent }: CheckoutStepsProps) {
  return (
    <View style={s.row}>
      {steps.map((label, index) => {
        const isDone = index < current;
        const isActive = index === current;
        return (
          <React.Fragment key={label}>
            <View style={s.item}>
              <View
                style={[
                  s.dot,
                  { backgroundColor: isDone || isActive ? accent : Colors.surfaceSecondary },
                ]}
              >
                {isDone ? (
                  <Icon name="checkmark" size={12} color={Colors.white} />
                ) : (
                  <Text style={[s.num, { color: isActive ? Colors.white : Colors.textTertiary }]}>
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text
                numberOfLines={1}
                style={[
                  s.label,
                  {
                    color: isActive ? accent : isDone ? Colors.textPrimary : Colors.textTertiary,
                    fontWeight: isActive ? '600' : '400',
                  },
                ]}
              >
                {label}
              </Text>
            </View>
            {index < steps.length - 1 && (
              <View style={[s.line, { backgroundColor: isDone ? accent : Colors.border }]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.l,
    backgroundColor: Colors.surface,
  },
  item: { alignItems: 'center', flex: 1 },
  dot: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  num: { ...Typography.caption2, fontWeight: '600' },
  label: { ...Typography.caption2, textAlign: 'center', textTransform: 'none' },
  line: { flex: 1, height: 2, marginBottom: 22 },
});

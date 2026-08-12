import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Icon } from '../Icon';
import type { CheckoutPaymentMethod, CheckoutAccent } from '../../config/checkoutConfig';

interface CheckoutPaymentMethodsProps {
  methods: CheckoutPaymentMethod[];
  selected: string;
  onSelect: (id: string) => void;
  accent: CheckoutAccent;
}

export function CheckoutPaymentMethods({
  methods,
  selected,
  onSelect,
  accent,
}: CheckoutPaymentMethodsProps) {
  return (
    <>
      {methods.map((pm) => {
        const active = selected === pm.id;
        return (
          <TouchableOpacity
            key={pm.id}
            style={[
              s.optionCard,
              active && { borderColor: accent.color, backgroundColor: accent.light },
            ]}
            onPress={() => onSelect(pm.id)}
            activeOpacity={0.7}
          >
            <View style={[s.radioOuter, active && { borderColor: accent.color }]}>
              {active && <View style={[s.radioInner, { backgroundColor: accent.color }]} />}
            </View>
            <View style={[s.pmIconCircle, { backgroundColor: accent.light }]}>
              <Icon name={pm.icon} size={16} color={accent.color} />
            </View>
            <View style={s.optionContent}>
              <Text style={s.optionLabel}>{pm.label}</Text>
              <Text style={s.optionDesc}>{pm.detail}</Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </>
  );
}

const s = StyleSheet.create({
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  optionContent: { flex: 1 },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: BorderRadius.full,
  },
  pmIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  optionLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  optionDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
});

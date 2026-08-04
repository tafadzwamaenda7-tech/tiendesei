import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, SemanticColors } from '../theme/colors';
import { BorderRadius, Spacing, Shadow } from '../theme/spacing';
import { Mode } from '../types';
import { Icon } from './Icon';

interface Props {
  activeMode: Mode;
  onModeChange: (mode: Mode) => void;
}

const modes: { key: Mode; iconName: string; label: string; color: string }[] = [
  { key: 'ride', iconName: 'car', label: 'Ride', color: SemanticColors.ride },
  { key: 'shop', iconName: 'bag-handle', label: 'Shop', color: SemanticColors.shop },
  { key: 'eat', iconName: 'restaurant', label: 'Eat', color: SemanticColors.eat },
  { key: 'errands', iconName: 'clipboard-list', label: 'Errands', color: SemanticColors.errands },
];

export function ModeSwitcher({ activeMode, onModeChange }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.segmentedControl}>
        {modes.map((mode) => {
          const active = activeMode === mode.key;
          return (
            <TouchableOpacity
              key={mode.key}
              onPress={() => onModeChange(mode.key)}
              style={[
                styles.segmentTab,
                active && [styles.activeTab, { backgroundColor: mode.color }],
              ]}
              activeOpacity={0.8}
            >
              <Icon
                name={mode.iconName}
                size={16}
                color={active ? Colors.white : Colors.textSecondary}
                family={mode.key === 'errands' ? 'material-community' : 'ionicons'}
              />
              <Text style={[styles.tabLabel, active && styles.activeTabLabel]}>{mode.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xl,
    padding: 4,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: BorderRadius.l,
  },
  activeTab: {
    ...Shadow.sm,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  activeTabLabel: {
    color: Colors.white,
    fontWeight: '700',
  },
});

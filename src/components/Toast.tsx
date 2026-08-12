import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors } from '../theme/colors';
import { Typography } from '../theme/typography';
import { BorderRadius, Shadow } from '../theme/spacing';
import { Icon } from './Icon';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

interface ToastProps {
  message: string;
  visible: boolean;
  onHide: () => void;
  type?: 'success' | 'error' | 'info';
}

const TOAST_CONFIG = {
  success: { icon: 'checkmark-circle', bg: Colors.success },
  error: { icon: 'close-circle', bg: Colors.error },
  info: { icon: 'information-circle', bg: Colors.info },
} as const;

export function Toast({ message, visible, onHide, type = 'success' }: ToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;
  const config = TOAST_CONFIG[type];

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();

      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 200,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(translateY, {
            toValue: -20,
            duration: 200,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]).start(() => onHide());
      }, 1800);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[s.container, { opacity, transform: [{ translateY }] }]}
      pointerEvents="none"
    >
      <View style={[s.toast, { borderLeftColor: config.bg }]}>
        <Icon name={config.icon} size={18} color={config.bg} />
        <Text style={s.message} numberOfLines={1}>
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderLeftWidth: 3,
    ...Shadow.md,
  },
  message: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    flex: 1,
    fontWeight: '500',
  },
});

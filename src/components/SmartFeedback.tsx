import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import Colors from '../theme/colors';
import { Typography } from '../theme/typography';
import { Spacing, BorderRadius } from '../theme/spacing';
import { Icon } from './Icon';

export type FeedbackType = 'success' | 'error' | 'warning' | 'info' | 'offline';

interface SmartFeedbackProps {
  type: FeedbackType;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  visible?: boolean;
  autoHide?: boolean;
  duration?: number;
}

/**
 * Senior-Level Feedback Component
 * Displays contextual toasts, banners, and inline messages with animations.
 */
export const SmartFeedback: React.FC<SmartFeedbackProps> = ({
  type,
  message,
  actionLabel,
  onAction,
  visible = true,
  autoHide = true,
  duration = 4000,
}) => {
  const [isVisible, setIsVisible] = useState(visible);
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (visible) {
      setIsVisible(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      if (autoHide && type !== 'error') {
        const timer = setTimeout(() => {
          hide();
        }, duration);
        return () => clearTimeout(timer);
      }
    } else {
      hide();
    }
  }, [visible]);

  const hide = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setIsVisible(false));
  };

  if (!isVisible) return null;

  const config = {
    success: { icon: 'checkmark-circle', color: Colors.success, bg: Colors.successLight },
    error: { icon: 'alert-circle', color: Colors.error, bg: Colors.errorLight },
    warning: { icon: 'warning', color: Colors.warning, bg: Colors.warningLight },
    info: { icon: 'information-circle', color: Colors.info, bg: Colors.infoLight },
    offline: { icon: 'wifi-off', color: Colors.textTertiary, bg: Colors.backgroundSecondary },
  };

  const { icon, color, bg } = config[type];

  return (
    <Animated.View style={[s.container, { backgroundColor: bg, opacity: fadeAnim }]}>
      <View style={s.content}>
        <Icon name={icon} size={20} color={color} />
        <Text style={[s.message, { color }]}>{message}</Text>
      </View>
      
      {actionLabel && onAction && (
        <TouchableOpacity onPress={onAction} style={s.actionButton}>
          <Text style={[s.actionText, { color }]}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

const s = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Spacing.xl,
    left: Spacing.l,
    right: Spacing.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.l,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 9999,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  message: {
    ...Typography.subhead,
    marginLeft: Spacing.s,
    flex: 1,
    fontWeight: '500',
  },
  actionButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.s,
  },
  actionText: {
    ...Typography.subhead,
    fontWeight: '600',
  },
});

// Static helper methods
SmartFeedback.showError = (message: string, actionLabel?: string, onAction?: () => void) => {
  // In a real app, this would trigger a global toast manager
  console.log('[Feedback] Error:', message);
};

SmartFeedback.showSuccess = (message: string) => {
  console.log('[Feedback] Success:', message);
};

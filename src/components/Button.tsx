import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import { Colors } from '../theme/colors';
import { BorderRadius, Spacing, Layout } from '../theme/spacing';
import { Typography } from '../theme/typography';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  fullWidth = true,
  leftIcon,
  rightIcon,
}: ButtonProps) {
  const getStyles = (): { container: ViewStyle; text: any } => {
    const sizeMap = {
      small: { container: { height: 36, paddingHorizontal: 14 }, text: Typography.footnote },
      medium: {
        container: { height: Layout.buttonHeight, paddingHorizontal: 20 },
        text: Typography.buttonPrimary,
      },
      large: {
        container: { height: Layout.buttonHeightLarge, paddingHorizontal: 24 },
        text: Typography.buttonPrimary,
      },
    };

    const variantMap: Record<string, { container: ViewStyle; text: any }> = {
      primary: {
        container: { backgroundColor: disabled ? Colors.skeleton : Colors.primary },
        text: { color: Colors.textInverse },
      },
      secondary: {
        container: { backgroundColor: Colors.primarySurface, borderWidth: 0 },
        text: { color: Colors.primary },
      },
      ghost: {
        container: { backgroundColor: 'transparent' },
        text: { color: Colors.primary },
      },
      danger: {
        container: { backgroundColor: disabled ? Colors.skeleton : Colors.error },
        text: { color: Colors.textInverse },
      },
      outline: {
        container: {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: disabled ? Colors.border : Colors.primary,
        },
        text: { color: Colors.primary },
      },
    };

    return {
      container: { ...sizeMap[size].container, ...variantMap[variant].container },
      text: { ...sizeMap[size].text, ...variantMap[variant].text },
    };
  };

  const s = getStyles();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      style={[styles.base, s.container, fullWidth && { width: '100%' }, style]}
    >
      {loading ? (
        <ActivityIndicator color={s.text.color} size="small" />
      ) : (
        <View style={styles.content}>
          {leftIcon}
          <Text style={[styles.text, s.text]}>{title}</Text>
          {rightIcon}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    fontWeight: '600',
  },
});

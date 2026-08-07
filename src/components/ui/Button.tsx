import React, { forwardRef } from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleProp,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { HapticFeedback } from '../../utils/haptics';
import { LightTheme } from '../../theme/designSystem';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button = forwardRef<TouchableOpacity, ButtonProps>(
  (
    {
      title,
      onPress,
      variant = 'primary',
      size = 'medium',
      fullWidth = false,
      loading = false,
      disabled = false,
      icon,
      style,
      textStyle,
    },
    ref
  ) => {
    const theme = LightTheme;
    
    const baseStyle: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.m,
      borderWidth: 1,
      borderColor: 'transparent',
    };

    const variants: Record<string, ViewStyle> = {
      primary: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
      secondary: { backgroundColor: theme.colors.secondary, borderColor: theme.colors.secondary },
      outline: { backgroundColor: 'transparent', borderColor: theme.colors.border },
      ghost: { backgroundColor: 'transparent', borderColor: 'transparent' },
    };

    const sizes: Record<string, ViewStyle & TextStyle> = {
      small: { paddingVertical: 8, paddingHorizontal: 16, minHeight: 36 },
      medium: { paddingVertical: 14, paddingHorizontal: 24, minHeight: 48 },
      large: { paddingVertical: 18, paddingHorizontal: 32, minHeight: 56 },
    };

    const combinedStyle: ViewStyle = [
      baseStyle,
      variants[variant],
      sizes[size],
      fullWidth && { width: '100%' },
      disabled && { opacity: 0.5, backgroundColor: theme.colors.border },
      style,
    ];

    const textStyles: TextStyle = {
      color: variant === 'outline' || variant === 'ghost' 
        ? theme.colors.text 
        : '#FFFFFF',
      fontSize: size === 'small' ? 14 : 16,
      fontWeight: '600',
      marginLeft: icon ? 8 : 0,
    };

    const handlePress = () => {
      if (disabled || loading) return;
      HapticFeedback.selection();
      onPress();
    };

    return (
      <TouchableOpacity
        ref={ref}
        activeOpacity={0.7}
        onPress={handlePress}
        disabled={disabled || loading}
        style={combinedStyle}
        accessibilityRole="button"
        accessibilityState={{ disabled, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator color="#FFF" size="small" />
        ) : (
          <>
            {icon}
            <Text style={[textStyles, textStyle]}>{title}</Text>
          </>
        )}
      </TouchableOpacity>
    );
  }
);

Button.displayName = 'Button';

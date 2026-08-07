import React, { useState } from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Animated } from 'react-native';

interface UniversalButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const UniversalButton: React.FC<UniversalButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const scaleAnim = new Animated.Value(1);

  const handlePressIn = () => {
    if (!disabled && !isLoading) {
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        useNativeDriver: true,
      }).start();
      Haptics.selectionAsync();
      setIsPressed(true);
    }
  };

  const handlePressOut = () => {
    if (!disabled && !isLoading) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
      setIsPressed(false);
    }
  };

  const handlePress = () => {
    if (!disabled && !isLoading) {
      onPress();
    }
  };

  const getBackgroundColor = () => {
    if (disabled || isLoading) return '#E5E7EB';
    switch (variant) {
      case 'secondary': return '#4B5563';
      case 'outline': return 'transparent';
      case 'danger': return '#EF4444';
      default: return '#2563EB'; // Primary Blue
    }
  };

  const getTextColor = () => {
    if (disabled || isLoading) return '#9CA3AF';
    if (variant === 'outline') return '#2563EB';
    if (variant === 'danger') return '#FFFFFF';
    return '#FFFFFF';
  };

  const getBorderColor = () => {
    if (variant === 'outline') return '#2563EB';
    return 'transparent';
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        disabled={disabled || isLoading}
        style={[
          styles.button,
          {
            backgroundColor: getBackgroundColor(),
            borderColor: getBorderColor(),
            borderWidth: variant === 'outline' ? 2 : 0,
          },
          style,
        ]}
      >
        {isLoading ? (
          <ActivityIndicator color={getTextColor()} />
        ) : (
          <View style={styles.content}>
            {icon && <View style={styles.iconContainer}>{icon}</View>}
            <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
              {title}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  iconContainer: {
    marginRight: 8,
  },
});

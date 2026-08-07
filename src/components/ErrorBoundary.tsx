import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Colors from '../theme/colors';
import { Typography } from '../theme/typography';
import { Spacing, BorderRadius } from '../theme/spacing';
import { Icon } from './Icon';
import { ErrorHandler } from '../utils/ErrorTypes';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Senior-Level Error Boundary
 * Catches crashes, logs them professionally, and shows a user-friendly recovery UI.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log to our centralized error handler
    ErrorHandler.log(
      {
        code: 'CRASH_001',
        message: error.message,
        severity: 'critical',
        technicalDetails: info.componentStack,
      },
      'GlobalBoundary'
    );
    
    this.props.onError?.(error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <View style={s.container}>
          <View style={s.iconBg}>
            <Icon name="bug" size={40} color={Colors.error} />
          </View>
          <Text style={s.title}>Something went wrong</Text>
          <Text style={s.message}>
            Don't worry, we've logged the issue. Let's try starting fresh.
          </Text>
          <View style={{ height: Spacing.l }} />
          <TouchableOpacity style={s.retryBtn} onPress={this.handleReset} activeOpacity={0.7}>
            <Text style={s.retryText}>Restart App</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.xl,
  },
  iconBg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  title: { ...Typography.title2, color: Colors.textPrimary, marginBottom: Spacing.s, textAlign: 'center' },
  message: {
    ...Typography.callout,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.l,
    lineHeight: 22,
  },
  retryBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xxl,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.full,
    minWidth: 200,
    alignItems: 'center',
  },
  retryText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
});

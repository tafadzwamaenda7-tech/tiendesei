import { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import Colors from '../theme/colors';
import { Typography } from '../theme/typography';
import { Spacing, BorderRadius } from '../theme/spacing';
import { Icon } from '../components/Icon';

export type UniversalState = 'loading' | 'success' | 'error' | 'empty' | 'degraded';

export interface UniversalStateConfig {
  loading?: { message?: string };
  success?: { message?: string };
  error?: { message?: string; retryLabel?: string };
  empty?: { message?: string; icon?: string; actionLabel?: string; onAction?: () => void };
  degraded?: { message?: string };
}

export function useUniversalState(initial: UniversalState = 'loading') {
  const [state, setState] = useState<UniversalState>(initial);
  const [config, setConfig] = useState<UniversalStateConfig>({});
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const transitionTo = useCallback((newState: UniversalState, cfg?: UniversalStateConfig) => {
    if (mountedRef.current) {
      setState(newState);
      if (cfg) setConfig(cfg);
    }
  }, []);

  return { state, config, transitionTo };
}

export type { UniversalState as default };

export function UniversalStateView({
  state,
  config = {},
  children,
  onRetry,
  fullScreen = false,
}: {
  state: UniversalState;
  config?: UniversalStateConfig;
  children: React.ReactNode;
  onRetry?: () => void;
  fullScreen?: boolean;
}) {
  const mergedConfig: Required<UniversalStateConfig> = {
    loading: { message: 'Loading...', ...config.loading },
    success: { message: 'Success', ...config.success },
    error: { message: 'Something went wrong', ...config.error },
    empty: { message: 'Nothing here yet', icon: 'document-text-outline', ...config.empty },
    degraded: { message: 'Running with limited functionality', ...config.degraded },
  };

  const wrap = (content: React.ReactNode) =>
    fullScreen ? (
      <View style={s.fullScreen}>{content}</View>
    ) : (
      <View style={s.inline}>{content}</View>
    );

  switch (state) {
    case 'loading':
      return wrap(
        <View style={s.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={s.message}>{mergedConfig.loading.message}</Text>
        </View>
      );

    case 'error':
      return wrap(
        <View style={s.center}>
          <View style={s.errorIconBg}>
            <Icon name="alert-circle" size={36} color={Colors.error} />
          </View>
          <Text style={s.message}>{mergedConfig.error.message}</Text>
          {onRetry && (
            <TouchableOpacity style={s.retryBtn} onPress={onRetry} activeOpacity={0.7}>
              <Text style={s.retryText}>{mergedConfig.error.retryLabel || 'Retry'}</Text>
            </TouchableOpacity>
          )}
        </View>
      );

    case 'empty':
      return wrap(
        <View style={s.center}>
          <View style={s.emptyIconBg}>
            <Icon name={mergedConfig.empty.icon!} size={36} color={Colors.textTertiary} />
          </View>
          <Text style={s.message}>{mergedConfig.empty.message}</Text>
          {mergedConfig.empty.onAction && (
            <TouchableOpacity
              style={s.retryBtn}
              onPress={mergedConfig.empty.onAction}
              activeOpacity={0.7}
            >
              <Text style={s.retryText}>{mergedConfig.empty.actionLabel || 'Go'}</Text>
            </TouchableOpacity>
          )}
        </View>
      );

    case 'degraded':
      return (
        <View style={s.container}>
          <View style={s.degradedBanner}>
            <Icon name="warning" size={16} color={Colors.warning} />
            <Text style={s.degradedText}>{mergedConfig.degraded.message}</Text>
          </View>
          {children}
        </View>
      );

    case 'success':
    default:
      return <>{children}</>;
  }
}

const s = StyleSheet.create({
  container: { flex: 1 },
  fullScreen: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  inline: { paddingVertical: Spacing.xxxl },
  center: { alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  errorIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  emptyIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  message: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.s,
  },
  retryBtn: {
    marginTop: Spacing.m,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
  },
  retryText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  degradedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningLight,
    padding: Spacing.s,
    gap: Spacing.s,
  },
  degradedText: { ...Typography.caption1, color: Colors.warning, flex: 1 },
});

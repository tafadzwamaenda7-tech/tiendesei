import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { LightTheme } from '../../theme/designSystem';

interface EmptyStateProps {
  type: 'orders' | 'rides' | 'messages' | 'search' | 'network' | 'generic';
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const illustrations: Record<string, string> = {
  orders: '📦',
  rides: '🚗',
  messages: '💬',
  search: '🔍',
  network: '📡',
  generic: '✨',
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  type,
  title,
  subtitle,
  actionLabel,
  onAction,
}) => {
  const theme = LightTheme;

  const defaultTitles: Record<string, string> = {
    orders: 'No orders yet',
    rides: 'No active rides',
    messages: 'No messages',
    search: 'No results found',
    network: 'Connection lost',
    generic: 'Nothing here yet',
  };

  const defaultSubtitles: Record<string, string> = {
    orders: 'Start exploring restaurants and shops to place your first order.',
    rides: 'Book your first ride to get started.',
    messages: 'Send a message to start a conversation.',
    search: 'Try adjusting your filters or search terms.',
    network: 'Check your internet connection and try again.',
    generic: 'Get started by exploring the app.',
  };

  return (
    <View style={styles.container}>
      <View style={styles.illustrationContainer}>
        <Text style={styles.illustration}>{illustrations[type] || illustrations.generic}</Text>
      </View>
      
      <Text style={styles.title}>{title || defaultTitles[type]}</Text>
      <Text style={styles.subtitle}>
        {subtitle || defaultSubtitles[type]}
      </Text>

      {actionLabel && onAction && (
        <View style={styles.actionContainer}>
          {/* Import Button component here in real app */}
          <View style={styles.fakeButton}>
            <Text style={styles.fakeButtonText}>{actionLabel}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: LightTheme.colors.background,
  },
  illustrationContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  illustration: {
    fontSize: 64,
  },
  title: {
    ...LightTheme.typography.h3,
    color: LightTheme.colors.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    ...LightTheme.typography.body,
    color: LightTheme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  actionContainer: {
    width: '100%',
    alignItems: 'center',
  },
  fakeButton: {
    backgroundColor: LightTheme.colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: LightTheme.radius.m,
  },
  fakeButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

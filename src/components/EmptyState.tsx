import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { UniversalButton } from './UniversalButton';

interface EmptyStateProps {
  type: 'orders' | 'rides' | 'messages' | 'notifications' | 'search' | 'offline' | 'error';
  title?: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type,
  title,
  subtitle,
  actionLabel,
  onAction,
}) => {
  const getConfig = () => {
    switch (type) {
      case 'orders':
        return {
          image: '📦',
          defaultTitle: 'No Orders Yet',
          defaultSubtitle: 'Start exploring restaurants and shops to place your first order!',
          defaultAction: 'Browse Restaurants',
        };
      case 'rides':
        return {
          image: '🚗',
          defaultTitle: 'No Rides',
          defaultSubtitle: 'Ready to go? Book your first ride now.',
          defaultAction: 'Book a Ride',
        };
      case 'messages':
        return {
          image: '💬',
          defaultTitle: 'No Messages',
          defaultSubtitle: 'Start a conversation with drivers, merchants, or support.',
          defaultAction: 'Start Chat',
        };
      case 'notifications':
        return {
          image: '🔔',
          defaultTitle: 'All Caught Up',
          defaultSubtitle: 'You have no new notifications at the moment.',
          defaultAction: undefined,
        };
      case 'search':
        return {
          image: '🔍',
          defaultTitle: 'No Results Found',
          defaultSubtitle: 'Try adjusting your search or filters to find what you\'re looking for.',
          defaultAction: 'Clear Filters',
        };
      case 'offline':
        return {
          image: '📡',
          defaultTitle: 'You\'re Offline',
          defaultSubtitle: 'Some features may be limited. Your actions will sync when you\'re back online.',
          defaultAction: 'Retry Connection',
        };
      case 'error':
        return {
          image: '⚠️',
          defaultTitle: 'Something Went Wrong',
          defaultSubtitle: 'We encountered an error. Please try again.',
          defaultAction: 'Try Again',
        };
      default:
        return {
          image: '🤷',
          defaultTitle: 'Nothing Here',
          defaultSubtitle: 'This section is empty.',
          defaultAction: undefined,
        };
    }
  };

  const config = getConfig();
  const displayTitle = title || config.defaultTitle;
  const displaySubtitle = subtitle || config.defaultSubtitle;
  const displayAction = actionLabel || config.defaultAction;

  return (
    <View style={styles.container}>
      <View style={styles.imageContainer}>
        <Text style={styles.image}>{config.image}</Text>
      </View>
      <Text style={styles.title}>{displayTitle}</Text>
      <Text style={styles.subtitle}>{displaySubtitle}</Text>
      {displayAction && onAction && (
        <View style={styles.buttonContainer}>
          <UniversalButton
            title={displayAction}
            onPress={onAction}
            variant="primary"
            style={styles.button}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
    backgroundColor: '#FFFFFF',
  },
  imageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  image: {
    fontSize: 64,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  buttonContainer: {
    width: '100%',
    maxWidth: 280,
  },
  button: {
    width: '100%',
  },
});

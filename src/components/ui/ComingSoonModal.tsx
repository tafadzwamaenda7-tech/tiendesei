import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { LightTheme } from '../../theme/designSystem';

interface ComingSoonModalProps {
  visible: boolean;
  onClose: () => void;
  featureName?: string;
}

export const ComingSoonModal: React.FC<ComingSoonModalProps> = ({
  visible,
  onClose,
  featureName = 'This feature',
}) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>🚧</Text>
          </View>
          
          <Text style={styles.title}>Under Construction</Text>
          <Text style={styles.subtitle}>
            {featureName} is coming soon! We're building something amazing for you.
          </Text>
          
          <TouchableOpacity 
            onPress={onClose} 
            style={styles.button}
            activeOpacity={0.7}
          >
            <Text style={styles.buttonText}>Got it</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    backgroundColor: LightTheme.colors.surface,
    borderRadius: LightTheme.radius.xl,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFF3CD',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    ...LightTheme.typography.h2,
    color: LightTheme.colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    ...LightTheme.typography.body,
    color: LightTheme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 28,
  },
  button: {
    backgroundColor: LightTheme.colors.primary,
    width: '100%',
    paddingVertical: 14,
    borderRadius: LightTheme.radius.m,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

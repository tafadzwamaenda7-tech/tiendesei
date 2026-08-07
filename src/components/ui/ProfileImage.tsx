import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LightTheme } from '../../theme/designSystem';
import { Button } from './ui/Button';

interface ProfileImageProps {
  uri?: string | null;
  size?: 'small' | 'medium' | 'large';
  editable?: boolean;
  onImageChange?: (uri: string) => void;
}

export const ProfileImage: React.FC<ProfileImageProps> = ({
  uri,
  size = 'medium',
  editable = false,
  onImageChange,
}) => {
  const [loading, setLoading] = useState(false);

  const sizes = {
    small: 40,
    medium: 80,
    large: 120,
  };

  const pickImage = useCallback(async () => {
    if (!editable) return;

    setLoading(true);
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photos to change your profile picture.',
          [{ text: 'OK' }]
        );
        setLoading(false);
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        const newUri = result.assets[0].uri;
        onImageChange?.(newUri);
        // Haptic feedback would go here
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [editable, onImageChange]);

  const takePhoto = useCallback(async () => {
    if (!editable) return;

    setLoading(true);
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert(
          'Permission Required',
          'Please allow camera access to take a photo.',
          [{ text: 'OK' }]
        );
        setLoading(false);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0].uri) {
        onImageChange?.(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [editable, onImageChange]);

  const showOptions = () => {
    if (Platform.OS === 'ios') {
      Alert.alert(
        'Change Profile Photo',
        undefined,
        [
          { text: 'Take Photo', onPress: takePhoto },
          { text: 'Choose from Library', onPress: pickImage },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } else {
      // For Android, could use ActionSheet or bottom sheet
      pickImage();
    }
  };

  return (
    <TouchableOpacity
      onPress={editable ? showOptions : undefined}
      disabled={!editable || loading}
      activeOpacity={editable ? 0.7 : 1}
      style={[
        styles.container,
        { width: sizes[size], height: sizes[size] },
      ]}
    >
      {uri ? (
        <Image
          source={{ uri }}
          style={[styles.image, { borderRadius: sizes[size] / 2 }]}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            { borderRadius: sizes[size] / 2 },
          ]}
        >
          <Text style={[styles.placeholderText, { fontSize: sizes[size] * 0.4 }]}>
            👤
          </Text>
        </View>
      )}
      
      {editable && !loading && (
        <View style={styles.editBadge}>
          <Text style={styles.editIcon}>📷</Text>
        </View>
      )}
      
      {loading && (
        <View style={styles.loadingOverlay}>
          <Text style={styles.loadingText}>⏳</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E5E5',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: LightTheme.colors.border,
  },
  placeholderText: {
    opacity: 0.5,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: LightTheme.colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: LightTheme.colors.surface,
  },
  editIcon: {
    fontSize: 14,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 24,
  },
});

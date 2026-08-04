import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleContinue = () => {
    if (!phoneNumber) return;
    setIsLoading(true);
    router.push('/auth/otp');
  };

  const handleSignUp = () => {
    router.push('/auth/signup');
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 32 }}>
            <SkeletonLoader width={80} height={80} borderRadius={40} />
            <SkeletonLoader width={120} height={24} style={{ marginTop: 12 }} />
            <SkeletonLoader width={200} height={16} style={{ marginTop: 8 }} />
          </View>
          <SkeletonLoader width={250} height={28} />
          <SkeletonLoader width={180} height={16} style={{ marginTop: 8 }} />
          <SkeletonLoader width="100%" height={52} style={{ marginTop: 24 }} />
          <SkeletonLoader width="100%" height={52} style={{ marginTop: 12 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          onPress={() => router.push('/onboarding')}
          style={styles.backButton}
          accessibilityLabel="Go back to onboarding"
          accessibilityRole="button"
        >
          <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.brandingHeader}>
          <View style={styles.logoRing}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoLetter}>T</Text>
            </View>
          </View>
          <Text style={styles.brandName}>Tiendesei</Text>
          <Text style={styles.brandTagline}>Your marketplace, delivered</Text>
        </View>

        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in with your phone number to continue</Text>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Phone Number</Text>
          <View style={styles.phoneRow}>
            <TouchableOpacity style={styles.countryCodeButton} activeOpacity={0.7}>
              <Text style={styles.countryFlag}>ZW</Text>
              <Text style={styles.countryCodeText}>+263</Text>
            </TouchableOpacity>
            <View style={styles.phoneDivider} />
            <TextInput
              style={styles.phoneInput}
              placeholder="77 123 4567"
              placeholderTextColor={Colors.textTertiary}
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              maxLength={12}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.continueButton, isLoading && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={isLoading || !phoneNumber}
          activeOpacity={0.8}
        >
          <Text style={styles.continueButtonText}>{isLoading ? 'Please wait...' : 'Continue'}</Text>
        </TouchableOpacity>

        <View style={styles.signupRow}>
          <Text style={styles.signupText}>New here? </Text>
          <TouchableOpacity onPress={handleSignUp}>
            <Text style={styles.signupLink}>Create an account</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or continue with</Text>
          <View style={styles.dividerLine} />
        </View>

        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
            <View style={[styles.socialIconBg, { backgroundColor: Colors.errorLight }]}>
              <Text style={styles.socialButtonText}>G</Text>
            </View>
            <Text style={styles.socialLabel}>Google</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
            <View style={[styles.socialIconBg, { backgroundColor: Colors.infoLight }]}>
              <Text style={[styles.socialButtonText, { color: Colors.info }]}>f</Text>
            </View>
            <Text style={styles.socialLabel}>Facebook</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footerContainer}>
        <Text style={styles.footerText}>
          By continuing, you agree to our <Text style={styles.footerLink}>Terms of Service</Text>{' '}
          and <Text style={styles.footerLink}>Privacy Policy</Text>
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.xxl + Spacing.l,
    paddingBottom: Spacing.l,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  brandingHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoRing: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    ...Typography.largeTitle,
    color: Colors.white,
    fontSize: 32,
  },
  brandName: {
    ...Typography.title2,
    color: Colors.primary,
    marginBottom: Spacing.xxs,
  },
  brandTagline: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  title: {
    ...Typography.title1,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  inputSection: {
    marginBottom: Spacing.l,
  },
  inputLabel: {
    ...Typography.label,
    marginBottom: Spacing.s,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    height: Layout.inputHeight + 4,
    paddingHorizontal: Spacing.m,
    ...Shadow.xs,
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  countryFlag: {
    fontSize: 20,
  },
  countryCodeText: {
    ...Typography.body,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  phoneDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.m,
  },
  phoneInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    height: '100%',
  },
  continueButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: Layout.buttonHeight + 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
    ...Shadow.sm,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    ...Typography.buttonPrimary,
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  signupText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  signupLink: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginHorizontal: Spacing.m,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.l,
    marginBottom: Spacing.xl,
  },
  socialButton: {
    width: 120,
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surface,
    ...Shadow.xs,
  },
  socialIconBg: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialButtonText: {
    ...Typography.headline,
    color: Colors.error,
    fontSize: 20,
  },
  socialLabel: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  footerContainer: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.s,
  },
  footerText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    lineHeight: 18,
  },
  footerLink: {
    color: Colors.primary,
    fontWeight: '500',
  },
});

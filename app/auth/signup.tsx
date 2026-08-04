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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const STEP_TOTAL = 2;

export default function SignupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleCreateAccount = () => {
    if (!name || !phone || !agreed) return;
    setIsLoading(true);
    router.push('/auth/otp');
  };

  const handleSignIn = () => {
    router.push('/auth/login');
  };

  const handleNextStep = () => {
    if (step === 1 && name) {
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    if (step === 2) {
      setStep(1);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <SkeletonLoader width={56} height={56} borderRadius={28} />
            <SkeletonLoader width={180} height={28} style={{ marginTop: 12 }} />
            <SkeletonLoader width={250} height={16} style={{ marginTop: 8 }} />
          </View>
          <SkeletonLoader width={120} height={4} borderRadius={2} />
          <SkeletonLoader width={200} height={24} style={{ marginTop: 24 }} />
          <SkeletonLoader width="100%" height={100} borderRadius={12} style={{ marginTop: 12 }} />
          <SkeletonLoader width="100%" height={52} style={{ marginTop: 24 }} />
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
          onPress={() => router.back()}
          style={[styles.backButton, { top: insets.top + Spacing.s }]}
        >
          <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoLetter}>T</Text>
          </View>
        </View>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join Tiendesei and start shopping</Text>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${(step / STEP_TOTAL) * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>
            Step {step} of {STEP_TOTAL}
          </Text>
        </View>

        {step === 1 ? (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Personal Info</Text>
            <Text style={styles.stepDescription}>Tell us a bit about yourself</Text>

            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter your full name"
                  placeholderTextColor={Colors.textTertiary}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.nextButton, !name && styles.buttonDisabled]}
              onPress={handleNextStep}
              disabled={!name}
              activeOpacity={0.8}
            >
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.stepContainer}>
            <Text style={styles.stepTitle}>Contact Details</Text>
            <Text style={styles.stepDescription}>How can we reach you?</Text>

            <View style={styles.inputCard}>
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
                  value={phone}
                  onChangeText={setPhone}
                  maxLength={12}
                />
              </View>

              <View style={styles.inputSpacer} />

              <Text style={styles.inputLabel}>
                Email <Text style={styles.optionalBadge}>optional</Text>
              </Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.textInput}
                  placeholder="your@email.com"
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
            </View>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setAgreed(!agreed)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed && <Icon name="checkmark" size={16} color={Colors.white} />}
              </View>
              <Text style={styles.checkboxText}>
                I agree to the Terms of Service and Privacy Policy
              </Text>
            </TouchableOpacity>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.backStepButton}
                onPress={handlePrevStep}
                activeOpacity={0.7}
              >
                <Text style={styles.backStepButtonText}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.createButton,
                  (!name || !phone || !agreed || isLoading) && styles.buttonDisabled,
                ]}
                onPress={handleCreateAccount}
                disabled={!name || !phone || !agreed || isLoading}
                activeOpacity={0.8}
              >
                <Text style={styles.createButtonText}>
                  {isLoading ? 'Please wait...' : 'Create Account'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.signInRow}>
          <Text style={styles.signInText}>Already have an account? </Text>
          <TouchableOpacity onPress={handleSignIn}>
            <Text style={styles.signInLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  backButton: {
    position: 'absolute',
    left: 0,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xxl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    ...Typography.title1,
    color: Colors.white,
    fontSize: 26,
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
    marginBottom: Spacing.l,
  },
  progressContainer: {
    marginBottom: Spacing.xl,
  },
  progressBar: {
    height: 4,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.s,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  progressText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  stepContainer: {
    marginBottom: Spacing.l,
  },
  stepTitle: {
    ...Typography.title3,
    marginBottom: Spacing.xxs,
  },
  stepDescription: {
    ...Typography.body,
    color: Colors.textTertiary,
    marginBottom: Spacing.l,
  },
  inputCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    ...Shadow.xs,
    marginBottom: Spacing.l,
  },
  inputLabel: {
    ...Typography.label,
    marginBottom: Spacing.s,
  },
  inputRow: {
    height: Layout.inputHeight,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
    justifyContent: 'center',
  },
  textInput: {
    ...Typography.body,
    color: Colors.textPrimary,
    height: '100%',
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: Layout.inputHeight,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
  },
  countryCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  countryFlag: {
    fontSize: 18,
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
  inputSpacer: {
    height: Spacing.m,
  },
  optionalBadge: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '400',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.l,
    paddingHorizontal: Spacing.xxs,
    gap: Spacing.s,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.m,
  },
  backStepButton: {
    height: Layout.buttonHeight + 2,
    paddingHorizontal: Spacing.l,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backStepButtonText: {
    ...Typography.buttonSecondary,
  },
  nextButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: Layout.buttonHeight + 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  nextButtonText: {
    ...Typography.buttonPrimary,
  },
  createButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: Layout.buttonHeight + 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  createButtonText: {
    ...Typography.buttonPrimary,
  },
  signInRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.m,
  },
  signInText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  signInLink: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
  },
});

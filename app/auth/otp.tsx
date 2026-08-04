import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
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
import { useSafeBack } from '../../src/utils/navigation';

export default function OTPScreen() {
  const router = useRouter();
  const goBack = useSafeBack();
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOtpChange = (text: string, index: number) => {
    if (text.length > 1) {
      text = text.slice(-1);
    }
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
    }
  };

  const handleVerify = () => {
    const code = otp.join('');
    if (code.length !== 6) return;
    setIsLoading(true);
    router.push('/onboarding');
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setCountdown(30);
    setOtp(['', '', '', '', '', '']);
    inputRefs.current[0]?.focus();
  };

  const handleChangeNumber = () => {
    goBack('/auth/login');
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <View style={{ alignItems: 'center', marginTop: 24, marginBottom: 32 }}>
            <SkeletonLoader width={72} height={72} borderRadius={36} />
          </View>
          <SkeletonLoader width={220} height={28} />
          <SkeletonLoader width={280} height={16} style={{ marginTop: 8 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 24 }}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonLoader key={i} width={48} height={56} borderRadius={8} />
            ))}
          </View>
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
      <View style={styles.content}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => goBack('/auth/login')}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>{'←'}</Text>
        </TouchableOpacity>

        <View style={styles.headerSection}>
          <View style={styles.iconCircle}>
            <Icon name="phone-portrait-outline" size={28} color={Colors.primary} />
          </View>
        </View>

        <Text style={styles.title}>Verify Your Number</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to{'\n'}
          <Text style={styles.phoneHighlight}>+263 77 123 4567</Text>
        </Text>

        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <View
              key={index}
              style={[
                styles.otpBox,
                digit ? styles.otpBoxFilled : null,
                index === otp.findIndex((d) => !d) && styles.otpBoxActive,
              ]}
            >
              <TextInput
                ref={(ref) => {
                  inputRefs.current[index] = ref;
                }}
                style={styles.otpInput}
                value={digit}
                onChangeText={(text) => handleOtpChange(text, index)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
              />
            </View>
          ))}
        </View>

        <View style={styles.timerContainer}>
          {countdown > 0 ? (
            <View style={styles.countdownPill}>
              <Text style={styles.countdownText}>{countdown}s</Text>
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          style={styles.resendButton}
          onPress={handleResend}
          disabled={countdown > 0}
          activeOpacity={0.7}
        >
          <Text style={[styles.resendText, countdown > 0 && styles.resendTextDisabled]}>
            {countdown > 0 ? `Resend code in ${countdown}s` : 'Resend Code'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.verifyButton,
            (otp.join('').length !== 6 || isLoading) && styles.buttonDisabled,
          ]}
          onPress={handleVerify}
          disabled={otp.join('').length !== 6 || isLoading}
          activeOpacity={0.8}
        >
          <Text style={styles.verifyButtonText}>{isLoading ? 'Verifying...' : 'Verify'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.changeNumberRow}
          onPress={handleChangeNumber}
          activeOpacity={0.7}
        >
          <Text style={styles.changeNumberText}>Wrong number? Change it</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.xxl,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    ...Shadow.xs,
  },
  backButtonText: {
    ...Typography.headline,
    color: Colors.textPrimary,
    fontSize: 20,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
    borderWidth: 2,
    borderColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.title1,
    textAlign: 'center',
    marginBottom: Spacing.s,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.xxl,
    lineHeight: 24,
  },
  phoneHighlight: {
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.l,
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: BorderRadius.m,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  otpBoxFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  otpBoxActive: {
    borderColor: Colors.primary,
  },
  otpInput: {
    ...Typography.title1,
    color: Colors.textPrimary,
    textAlign: 'center',
    width: '100%',
    height: '100%',
    fontSize: 24,
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: Spacing.m,
    height: 28,
    justifyContent: 'center',
  },
  countdownPill: {
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  countdownText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '600',
  },
  resendButton: {
    alignItems: 'center',
    paddingVertical: Spacing.m,
    marginBottom: Spacing.l,
  },
  resendText: {
    ...Typography.body,
    color: Colors.primary,
    fontWeight: '600',
  },
  resendTextDisabled: {
    color: Colors.textTertiary,
  },
  verifyButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: Layout.buttonHeight + 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
    ...Shadow.sm,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  verifyButtonText: {
    ...Typography.buttonPrimary,
  },
  changeNumberRow: {
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  changeNumberText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import Colors, { SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';

type DeletionStep = 'reason' | 'feedback' | 'confirm' | 'success';

const REASONS = [
  "I don't use this app anymore",
  'I found a better alternative',
  'Privacy concerns',
  'Too many notifications',
  'Billing issues',
  'Account security concerns',
  'Other',
];

export default function AccountDeletionScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user, requestAccountDeletion, deletionRequests } = useApp();

  const [step, setStep] = useState<DeletionStep>('reason');
  const [selectedReason, setSelectedReason] = useState('');
  const [feedback, setFeedback] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const existingRequest = deletionRequests.find(
    (r) => r.userId === user.id && r.status === 'pending'
  );
  if (existingRequest) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack('/')} style={s.backBtn}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Account Deletion</Text>
          <View style={{ width: 44 }} />
        </View>
        <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
          <View style={s.infoCard}>
            <View style={s.infoIconWrap}>
              <Icon name="alert-circle" size={28} color={Colors.warning} />
            </View>
            <Text style={s.infoTitle}>Deletion Request Submitted</Text>
            <Text style={s.infoText}>
              Your account deletion is pending. It will be permanently deleted on{' '}
              <Text style={s.infoDate}>
                {existingRequest.scheduledDeletionAt
                  ? new Date(existingRequest.scheduledDeletionAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'a future date'}
              </Text>
              .
            </Text>
            <Text style={s.infoSubtext}>
              You can still use the app during this grace period. Your account will be fully
              anonymized after deletion.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const handleReasonSelect = (reason: string) => {
    setSelectedReason(reason);
    setStep('feedback');
  };

  const handleContinue = () => {
    if (!selectedReason && step === 'reason') {
      Alert.alert('Select a reason', 'Please select a reason for deletion.');
      return;
    }
    setStep('feedback');
  };

  const handleSubmit = () => {
    if (!password) {
      Alert.alert('Password required', 'Please enter your password to confirm.');
      return;
    }
    setLoading(true);
    requestAccountDeletion(user.id, selectedReason, feedback || undefined);
    setTimeout(() => {
      setLoading(false);
      setStep('success');
    }, 800);
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => (step === 'success' ? safeBack('/') : safeBack())}
          style={s.backBtn}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Delete Account</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={s.progressBar}>
        <View style={[s.progressStep, step === 'reason' && s.progressStepActive]}>
          <Text style={s.progressStepNum}>1</Text>
        </View>
        <View style={[s.progressLine, selectedReason && s.progressLineComplete]} />
        <View style={[s.progressStep, step === 'feedback' && s.progressStepActive]}>
          <Text style={s.progressStepNum}>2</Text>
        </View>
        <View style={[s.progressLine, feedback && s.progressLineComplete]} />
        <View style={[s.progressStep, step === 'confirm' && s.progressStepActive]}>
          <Text style={s.progressStepNum}>3</Text>
        </View>
        <View style={[s.progressLine, password && s.progressLineComplete]} />
        <View style={[s.progressStep, step === 'success' && s.progressStepActive]}>
          <Text style={s.progressStepNum}>4</Text>
        </View>
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent}>
        {step === 'reason' && (
          <>
            <Text style={s.stepTitle}>Why are you deleting your account?</Text>
            <Text style={s.stepSubtitle}>
              This helps us improve. Select the most relevant reason.
            </Text>
            <View style={s.reasonsContainer}>
              {REASONS.map((reason) => (
                <TouchableOpacity
                  key={reason}
                  style={[s.reasonOption, selectedReason === reason && s.reasonOptionSelected]}
                  onPress={() => handleReasonSelect(reason)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.reasonText, selectedReason === reason && s.reasonTextSelected]}>
                    {reason}
                  </Text>
                  {selectedReason === reason && (
                    <Icon name="checkmark" size={18} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            <Button
              title="Continue"
              onPress={() => setStep('feedback')}
              disabled={!selectedReason}
              style={{ marginTop: Spacing.l }}
            />
          </>
        )}

        {step === 'feedback' && (
          <>
            <Text style={s.stepTitle}>Tell us more (optional)</Text>
            <Text style={s.stepSubtitle}>Provide any additional feedback to help us improve.</Text>
            <TextInput
              style={s.feedbackInput}
              placeholder="Your feedback..."
              placeholderTextColor={Colors.textTertiary}
              value={feedback}
              onChangeText={setFeedback}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <Button
              title="Continue"
              onPress={() => setStep('confirm')}
              style={{ marginTop: Spacing.l }}
            />
          </>
        )}

        {step === 'confirm' && (
          <>
            <View style={s.confirmCard}>
              <Icon name="trash" size={24} color={Colors.error} />
              <Text style={s.confirmTitle}>Confirm Account Deletion</Text>
              <Text style={s.confirmSubtext}>
                This action cannot be undone. Your data will be permanently deleted after a 30-day
                grace period.
              </Text>
            </View>
            <View style={s.inputGroup}>
              <Text style={s.inputLabel}>Password</Text>
              <TextInput
                style={s.passwordInput}
                placeholder="Enter your password"
                placeholderTextColor={Colors.textTertiary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>
            <Button
              title={loading ? 'Submitting...' : 'Delete Account'}
              variant="danger"
              onPress={handleSubmit}
              loading={loading}
              disabled={loading}
              style={{ marginTop: Spacing.l }}
            />
          </>
        )}

        {step === 'success' && (
          <View style={s.successContainer}>
            <View style={s.successIconWrap}>
              <Icon name="checkmark-circle" size={48} color={Colors.success} />
            </View>
            <Text style={s.successTitle}>Account Deletion Requested</Text>
            <Text style={s.successText}>
              Your account deletion request has been submitted. Your data will be permanently
              deleted after a 30-day grace period (around{' '}
              {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
              ).
            </Text>
            <Button title="Done" onPress={() => safeBack('/')} style={{ marginTop: Spacing.xl }} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },

  progressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.m,
    gap: Spacing.xs,
  },
  progressStep: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressStepActive: { backgroundColor: Colors.primary },
  progressStepNum: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  progressLine: { flex: 1, height: 2, backgroundColor: Colors.surfaceSecondary },
  progressLineComplete: { backgroundColor: Colors.success },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },

  stepTitle: { ...Typography.title2, color: Colors.textPrimary, marginBottom: Spacing.xs },
  stepSubtitle: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.l },

  reasonsContainer: { gap: Spacing.xs, marginBottom: Spacing.l },
  reasonOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  reasonOptionSelected: {
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primary,
  },
  reasonText: { ...Typography.subhead, color: Colors.textPrimary },
  reasonTextSelected: { color: Colors.primary, fontWeight: '600' },

  feedbackInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Typography.body,
    color: Colors.textPrimary,
    minHeight: 100,
  },

  confirmCard: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    alignItems: 'center',
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.errorMuted,
    marginBottom: Spacing.l,
  },
  confirmTitle: { ...Typography.headline, color: Colors.error, fontWeight: '700' },
  confirmSubtext: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },

  inputGroup: { marginBottom: Spacing.l },
  inputLabel: { ...Typography.label, color: Colors.textSecondary, marginBottom: Spacing.xs },
  passwordInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Typography.subhead,
    color: Colors.textPrimary,
    height: 50,
  },

  infoCard: {
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.warningMuted,
  },
  infoIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.warningLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  infoTitle: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '600' },
  infoText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
  },
  infoDate: { color: Colors.textPrimary, fontWeight: '600' },
  infoSubtext: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.m,
  },

  successContainer: { alignItems: 'center', paddingVertical: Spacing.xxl },
  successIconWrap: { marginBottom: Spacing.l },
  successTitle: { ...Typography.title2, color: Colors.textPrimary, fontWeight: '700' },
  successText: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.m,
  },
});

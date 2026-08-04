import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import {
  createDefaultReceiptPersonalization,
  personalizeReceiptMessage,
} from '../../src/services/prdServices';
import Colors from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';

const THANK_YOU_ANIMATIONS = [
  { value: 'sparkles' as const, label: 'Sparkles', icon: 'sparkles' },
  { value: 'hearts' as const, label: 'Hearts', icon: 'heart' },
  { value: 'confetti' as const, label: 'Confetti', icon: 'color-palette' },
  { value: 'none' as const, label: 'None', icon: 'close' },
];

const RECEIPT_THEMES = [
  { value: 'warm' as const, label: 'Warm', color: '#F59E0B' },
  { value: 'playful' as const, label: 'Playful', color: '#EC4899' },
  { value: 'classic' as const, label: 'Classic', color: '#6366F1' },
  { value: 'premium' as const, label: 'Premium', color: '#00695C' },
];

export default function ReceiptPersonalizationScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user, receiptPersonalization, setReceiptPersonalizationConfig } = useApp();

  const [config, setConfig] = useState(
    receiptPersonalization ?? createDefaultReceiptPersonalization(user.name || 'Seller')
  );

  useEffect(() => {
    setReceiptPersonalizationConfig(config);
  }, [config]);

  const previewMessage = personalizeReceiptMessage(
    config.defaultMessage,
    'Sarah M.',
    user.name || 'Seller'
  );

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Receipt Personalization</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.section}>
          <Text style={s.sectionLabel}>Default Message</Text>
          <Text style={s.sectionHint}>
            Available variables: {'{customer_name}'}, {'{seller_name}'}
          </Text>
          <TextInput
            style={s.messageInput}
            placeholder="Thank you for shopping with us, {customer_name}!"
            placeholderTextColor={Colors.textTertiary}
            value={config.defaultMessage}
            onChangeText={(text) => setConfig({ ...config, defaultMessage: text })}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>

        <View style={s.section}>
          <Text style={s.sectionLabel}>Receipt Theme</Text>
          <View style={s.themeRow}>
            {RECEIPT_THEMES.map((theme) => (
              <TouchableOpacity
                key={theme.value}
                style={[
                  s.themeOption,
                  config.receiptTheme === theme.value && [
                    s.themeOptionSelected,
                    { borderColor: theme.color, backgroundColor: theme.color + '10' },
                  ],
                ]}
                onPress={() => setConfig({ ...config, receiptTheme: theme.value })}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    s.themeText,
                    config.receiptTheme === theme.value && [
                      s.themeTextSelected,
                      { color: theme.color },
                    ],
                  ]}
                >
                  {theme.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <Text style={s.sectionLabel}>Thank You Animation</Text>
          <View style={s.animGrid}>
            {THANK_YOU_ANIMATIONS.map((anim) => (
              <TouchableOpacity
                key={anim.value}
                style={[
                  s.animOption,
                  config.thankYouAnimation === anim.value && s.animOptionSelected,
                ]}
                onPress={() => setConfig({ ...config, thankYouAnimation: anim.value })}
                activeOpacity={0.7}
              >
                <Icon
                  name={anim.icon}
                  size={20}
                  color={
                    config.thankYouAnimation === anim.value ? Colors.primary : Colors.textTertiary
                  }
                />
                <Text
                  style={[
                    s.animText,
                    config.thankYouAnimation === anim.value && s.animTextSelected,
                  ]}
                >
                  {anim.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.section}>
          <ToggleRow
            label="Show worker name on receipt"
            value={config.showWorkerName}
            onValueChange={(v) => setConfig({ ...config, showWorkerName: v })}
          />
          <ToggleRow
            label="Show worker photo on receipt"
            value={config.showWorkerPhoto}
            onValueChange={(v) => setConfig({ ...config, showWorkerPhoto: v })}
            last
          />
          <ToggleRow
            label="Handwritten signature"
            value={config.handwrittenSignature}
            onValueChange={(v) => setConfig({ ...config, handwrittenSignature: v })}
            last
          />
        </View>

        {config.showWorkerName && (
          <View style={s.section}>
            <Text style={s.sectionLabel}>Worker Display Name</Text>
            <TextInput
              style={s.input}
              placeholder="e.g., Tinashe M."
              placeholderTextColor={Colors.textTertiary}
              value={config.defaultMessage}
              onChangeText={(text) => setConfig({ ...config, defaultMessage: text })}
            />
          </View>
        )}

        <View style={s.section}>
          <Text style={s.sectionLabel}>Preview</Text>
          <View style={s.previewCard}>
            <View style={s.previewHeader}>
              <Text style={s.previewTitle}>Receipt Preview</Text>
              <Icon name="receipt" size={20} color={Colors.textTertiary} />
            </View>
            <Text style={s.previewLabel}>Personalized Message</Text>
            <Text style={s.previewMessage}>{previewMessage}</Text>
          </View>
        </View>

        <View style={s.footer}>
          <Button
            title="Save Preferences"
            onPress={() => {
              setReceiptPersonalizationConfig(config);
              safeBack();
            }}
            style={{ width: '100%' }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ToggleRow({
  label,
  value,
  onValueChange,
  last = false,
}: {
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[s.toggleRow, !last && s.toggleRowDivider]}>
      <Text style={s.toggleLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: '#004D40' + '40' }}
        thumbColor={value ? '#004D40' : Colors.white}
      />
    </View>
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

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },

  section: { marginBottom: Spacing.l },
  sectionLabel: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.xs,
  },
  sectionHint: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.s },

  messageInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Typography.subhead,
    color: Colors.textPrimary,
    minHeight: 80,
  },

  themeRow: { flexDirection: 'row', gap: Spacing.s },
  themeOption: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  themeOptionSelected: { borderWidth: 2 },
  themeText: { ...Typography.footnote, color: Colors.textSecondary },
  themeTextSelected: { fontWeight: '700' },

  animGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  animOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    flex: 1,
    minWidth: 120,
  },
  animOptionSelected: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary },
  animText: { ...Typography.subhead, color: Colors.textSecondary },
  animTextSelected: { color: Colors.primary, fontWeight: '600' },

  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: StyleSheet.hairlineWidth,
  },
  toggleRowDivider: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  toggleLabel: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },

  input: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Typography.subhead,
    color: Colors.textPrimary,
    height: 50,
  },

  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  previewTitle: { ...Typography.headline, color: Colors.textPrimary },
  previewLabel: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xs },
  previewMessage: { ...Typography.subhead, color: Colors.textSecondary },

  footer: { marginTop: Spacing.l, paddingBottom: Spacing.xxl },
});

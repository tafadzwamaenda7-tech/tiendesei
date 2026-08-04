import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import {
  createWhiteLabelConfig,
  updateBranding,
  toggleFeature,
  setEnabledModules,
  validateConfig,
  isModuleEnabled,
  WhiteLabelConfig,
  WhiteLabelModule,
  FeatureFlag,
  BrandConfig,
} from '../../../src/services/whiteLabel';

const MODULES: { key: WhiteLabelModule; label: string }[] = [
  { key: 'ride', label: 'Ride' },
  { key: 'shop', label: 'Shop' },
  { key: 'eat', label: 'Eat' },
  { key: 'errands', label: 'Errands' },
  { key: 'business', label: 'Business' },
  { key: 'diaspora', label: 'Diaspora' },
  { key: 'community', label: 'Community' },
];

const TABS = ['Branding', 'Features', 'Payments', 'Localization', 'API'] as const;

export default function WhiteLabelScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>('Branding');

  const [config, setConfig] = useState<WhiteLabelConfig>(() =>
    createWhiteLabelConfig('partner_tnd_001', 'Tiendesei ZW')
  );

  const validation = useMemo(() => validateConfig(config), [config]);

  const handleBrandUpdate = (brand: Partial<BrandConfig>) => {
    setConfig((prev) => updateBranding(prev, brand));
  };

  const handleFeatureToggle = (feature: string, flag: FeatureFlag) => {
    setConfig((prev) => toggleFeature(prev, feature, flag));
  };

  const handleModuleToggle = (module: WhiteLabelModule) => {
    const enabled = config.features.enabledModules;
    const updated = enabled.includes(module)
      ? enabled.filter((m) => m !== module)
      : [...enabled, module];
    setConfig((prev) => setEnabledModules(prev, updated as WhiteLabelModule[]));
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Branding':
        return (
          <View style={s.tabContent}>
            <View style={s.card}>
              <Text style={s.fieldLabel}>App Name</Text>
              <TextInput
                style={s.input}
                value={config.brand.appName}
                onChangeText={(v) => handleBrandUpdate({ appName: v })}
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Tagline</Text>
              <TextInput
                style={s.input}
                value={config.brand.tagline}
                onChangeText={(v) => handleBrandUpdate({ tagline: v })}
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Primary Color</Text>
              <TextInput
                style={s.input}
                value={config.brand.primaryColor}
                onChangeText={(v) => handleBrandUpdate({ primaryColor: v })}
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Secondary Color</Text>
              <TextInput
                style={s.input}
                value={config.brand.secondaryColor}
                onChangeText={(v) => handleBrandUpdate({ secondaryColor: v })}
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Accent Color</Text>
              <TextInput
                style={s.input}
                value={config.brand.accentColor}
                onChangeText={(v) => handleBrandUpdate({ accentColor: v })}
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Support Email</Text>
              <TextInput
                style={s.input}
                value={config.brand.supportEmail}
                onChangeText={(v) => handleBrandUpdate({ supportEmail: v })}
                placeholderTextColor={Colors.textTertiary}
                keyboardType="email-address"
              />
              <Text style={s.fieldLabel}>Support Phone</Text>
              <TextInput
                style={s.input}
                value={config.brand.supportPhone}
                onChangeText={(v) => handleBrandUpdate({ supportPhone: v })}
                placeholderTextColor={Colors.textTertiary}
                keyboardType="phone-pad"
              />
              <Text style={s.fieldLabel}>Website</Text>
              <TextInput
                style={s.input}
                value={config.brand.website}
                onChangeText={(v) => handleBrandUpdate({ website: v })}
                placeholderTextColor={Colors.textTertiary}
                keyboardType="url"
              />
            </View>
          </View>
        );
      case 'Features':
        return (
          <View style={s.tabContent}>
            <View style={s.card}>
              <Text style={s.fieldLabel}>Enabled Modules</Text>
              <View style={s.moduleRow}>
                {MODULES.map((mod) => (
                  <TouchableOpacity
                    key={mod.key}
                    style={[
                      s.modulePill,
                      config.features.enabledModules.includes(mod.key) && s.modulePillActive,
                    ]}
                    onPress={() => handleModuleToggle(mod.key)}
                  >
                    <Text
                      style={[
                        s.moduleText,
                        config.features.enabledModules.includes(mod.key) && s.moduleTextActive,
                      ]}
                    >
                      {mod.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={s.card}>
              <Text style={s.fieldLabel}>Feature Toggles</Text>
              <FeatureToggleRow
                label="Show Community Marketplace"
                value={config.features.showCommunityMarketplace}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, showCommunityMarketplace: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Show Float Micro-Credit"
                value={config.features.showFloatMicroCredit}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, showFloatMicroCredit: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Show Diaspora Services"
                value={config.features.showDiasporaServices}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, showDiasporaServices: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Show Orchestration"
                value={config.features.showOrchestration}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, showOrchestration: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Surge Pricing"
                value={config.features.surgePricingEnabled}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, surgePricingEnabled: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Escrow"
                value={config.features.escrowEnabled}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, escrowEnabled: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Loyalty Program"
                value={config.features.loyaltyEnabled}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, loyaltyEnabled: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Require KYC"
                value={config.features.requireKYCForTransactions}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, requireKYCForTransactions: v },
                  }))
                }
              />
              <FeatureToggleRow
                label="Allow Guest Checkout"
                value={config.features.allowGuestCheckout}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, allowGuestCheckout: v },
                  }))
                }
                last
              />
            </View>
            <View style={s.card}>
              <Text style={s.fieldLabel}>Limits</Text>
              <Text style={s.fieldLabelSmall}>Max Riders Per Vehicle</Text>
              <TextInput
                style={s.input}
                value={String(config.features.maxRidersPerVehicle)}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, maxRidersPerVehicle: parseInt(v) || 4 },
                  }))
                }
                keyboardType="numeric"
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabelSmall}>Max Order Items</Text>
              <TextInput
                style={s.input}
                value={String(config.features.maxOrderItems)}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    features: { ...prev.features, maxOrderItems: parseInt(v) || 50 },
                  }))
                }
                keyboardType="numeric"
                placeholderTextColor={Colors.textTertiary}
              />
            </View>
          </View>
        );
      case 'Payments':
        return (
          <View style={s.tabContent}>
            <View style={s.card}>
              <Text style={s.fieldLabel}>Platform Fee (%)</Text>
              <TextInput
                style={s.input}
                value={String(config.payments.platformFeePercent * 100)}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    payments: { ...prev.payments, platformFeePercent: (parseFloat(v) || 0) / 100 },
                  }))
                }
                keyboardType="numeric"
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Minimum Payout ($)</Text>
              <TextInput
                style={s.input}
                value={String(config.payments.minimumPayout)}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    payments: { ...prev.payments, minimumPayout: parseFloat(v) || 10 },
                  }))
                }
                keyboardType="numeric"
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Max Transaction ($)</Text>
              <TextInput
                style={s.input}
                value={String(config.payments.maxTransactionLimit)}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    payments: { ...prev.payments, maxTransactionLimit: parseFloat(v) || 10000 },
                  }))
                }
                keyboardType="numeric"
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Payout Frequency</Text>
              <View style={s.payoutRow}>
                {(['daily', 'weekly', 'biweekly', 'monthly'] as const).map((freq) => (
                  <TouchableOpacity
                    key={freq}
                    style={[
                      s.payoutPill,
                      config.payments.payoutFrequency === freq && s.payoutPillActive,
                    ]}
                    onPress={() =>
                      setConfig((prev) => ({
                        ...prev,
                        payments: { ...prev.payments, payoutFrequency: freq },
                      }))
                    }
                  >
                    <Text
                      style={[
                        s.payoutText,
                        config.payments.payoutFrequency === freq && s.payoutTextActive,
                      ]}
                    >
                      {freq}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <FeatureToggleRow
                label="Allow ZiG"
                value={config.payments.allowZiG}
                onValueChange={(v) =>
                  setConfig((prev) => ({ ...prev, payments: { ...prev.payments, allowZiG: v } }))
                }
              />
              <FeatureToggleRow
                label="Allow GBP"
                value={config.payments.allowGBP}
                onValueChange={(v) =>
                  setConfig((prev) => ({ ...prev, payments: { ...prev.payments, allowGBP: v } }))
                }
              />
              <FeatureToggleRow
                label="Allow Crypto"
                value={config.payments.allowCrypto}
                onValueChange={(v) =>
                  setConfig((prev) => ({ ...prev, payments: { ...prev.payments, allowCrypto: v } }))
                }
                last
              />
            </View>
          </View>
        );
      case 'Localization':
        return (
          <View style={s.tabContent}>
            <View style={s.card}>
              <Text style={s.fieldLabel}>Default Language</Text>
              <TextInput
                style={s.input}
                value={config.localization.defaultLanguage}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    localization: { ...prev.localization, defaultLanguage: v },
                  }))
                }
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Supported Languages (comma separated)</Text>
              <TextInput
                style={s.input}
                value={config.localization.supportedLanguages.join(', ')}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    localization: {
                      ...prev.localization,
                      supportedLanguages: v.split(',').map((s) => s.trim()),
                    },
                  }))
                }
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Default Currency</Text>
              <TextInput
                style={s.input}
                value={config.localization.defaultCurrency}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    localization: { ...prev.localization, defaultCurrency: v },
                  }))
                }
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Supported Currencies (comma separated)</Text>
              <TextInput
                style={s.input}
                value={config.localization.supportedCurrencies.join(', ')}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    localization: {
                      ...prev.localization,
                      supportedCurrencies: v.split(',').map((s) => s.trim()),
                    },
                  }))
                }
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Timezone</Text>
              <TextInput
                style={s.input}
                value={config.localization.timezone}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    localization: { ...prev.localization, timezone: v },
                  }))
                }
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Date Format</Text>
              <TextInput
                style={s.input}
                value={config.localization.dateFormat}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    localization: { ...prev.localization, dateFormat: v },
                  }))
                }
                placeholderTextColor={Colors.textTertiary}
              />
            </View>
          </View>
        );
      case 'API':
        return (
          <View style={s.tabContent}>
            <View style={s.card}>
              <Text style={s.fieldLabel}>Base URL</Text>
              <TextInput
                style={s.input}
                value={config.api.baseUrl}
                onChangeText={(v) =>
                  setConfig((prev) => ({ ...prev, api: { ...prev.api, baseUrl: v } }))
                }
                placeholderTextColor={Colors.textTertiary}
                keyboardType="url"
              />
              <Text style={s.fieldLabel}>API Version</Text>
              <TextInput
                style={s.input}
                value={config.api.apiVersion}
                onChangeText={(v) =>
                  setConfig((prev) => ({ ...prev, api: { ...prev.api, apiVersion: v } }))
                }
                placeholderTextColor={Colors.textTertiary}
              />
              <Text style={s.fieldLabel}>Webhook URL</Text>
              <TextInput
                style={s.input}
                value={config.api.webhookUrl}
                onChangeText={(v) =>
                  setConfig((prev) => ({ ...prev, api: { ...prev.api, webhookUrl: v } }))
                }
                placeholderTextColor={Colors.textTertiary}
                keyboardType="url"
              />
              <Text style={s.fieldLabel}>Rate Limit (per minute)</Text>
              <TextInput
                style={s.input}
                value={String(config.api.rateLimitPerMinute)}
                onChangeText={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    api: { ...prev.api, rateLimitPerMinute: parseInt(v) || 60 },
                  }))
                }
                keyboardType="numeric"
                placeholderTextColor={Colors.textTertiary}
              />
              <FeatureToggleRow
                label="Enable Sandbox"
                value={config.api.enableSandbox}
                onValueChange={(v) =>
                  setConfig((prev) => ({ ...prev, api: { ...prev.api, enableSandbox: v } }))
                }
                last
              />
            </View>
          </View>
        );
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={s.headerInfo}>
          <Text style={s.headerTitle}>White-Label Config</Text>
          <Text style={s.headerSub}>
            {config.partnerName} ({config.partnerId})
          </Text>
        </View>
        <View style={s.headerStatus}>
          <View
            style={[
              s.statusDot,
              { backgroundColor: config.isActive ? Colors.success : Colors.error },
            ]}
          />
          <Text style={s.statusText}>{config.isActive ? 'Active' : 'Inactive'}</Text>
        </View>
      </View>

      {!validation.valid && (
        <View style={s.errorBanner}>
          <Icon name="warning" size={16} color={Colors.error} />
          <Text style={s.errorText}>{validation.errors.length} validation error(s)</Text>
        </View>
      )}

      <View style={s.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderTabContent()}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureToggleRow({
  label,
  value,
  onValueChange,
  last = false,
}: {
  label: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[s.toggleRow, !last && s.toggleDivider]}>
      <Text style={s.toggleLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: Colors.primaryMuted }}
        thumbColor={value ? Colors.primary : Colors.white}
      />
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: { flex: 1, marginLeft: Spacing.ms },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  headerSub: { ...Typography.caption1, color: Colors.textTertiary },
  headerStatus: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { ...Typography.caption1, color: Colors.textTertiary },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.errorLight,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
  },
  errorText: { ...Typography.caption1, color: Colors.error, fontWeight: '600' },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.xs,
    marginTop: Spacing.s,
    marginBottom: Spacing.s,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: {
    ...Typography.caption2,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  tabTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  tabContent: { gap: Spacing.m },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  fieldLabel: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.s,
  },
  fieldLabelSmall: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.s,
    textTransform: 'none',
    letterSpacing: 0,
  },
  input: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    ...Typography.subhead,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
    minHeight: 48,
  },
  moduleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s, marginBottom: Spacing.s },
  modulePill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modulePillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  moduleText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  moduleTextActive: { color: Colors.white },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  toggleDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  toggleLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    flex: 1,
    marginRight: Spacing.s,
  },
  payoutRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  payoutPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  payoutPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  payoutText: {
    ...Typography.caption2,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  payoutTextActive: { color: Colors.white },
});

export type WhiteLabelModule =
  'ride' | 'shop' | 'eat' | 'errands' | 'business' | 'diaspora' | 'community' | 'all';
export type PaymentGateway = 'ecocash' | 'stripe' | 'paypal' | 'bank_transfer' | 'all';
export type FeatureFlag = 'enabled' | 'disabled' | 'beta';

export interface WhiteLabelConfig {
  partnerId: string;
  partnerName: string;
  brand: BrandConfig;
  features: FeatureConfig;
  payments: PaymentConfig;
  localization: LocalizationConfig;
  api: APIConfig;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface BrandConfig {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  iconUrl: string;
  appName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  website: string;
  termsUrl: string;
  privacyUrl: string;
}

export interface FeatureConfig {
  enabledModules: WhiteLabelModule[];
  disableFlags: Record<string, FeatureFlag>;
  maxRidersPerVehicle: number;
  maxOrderItems: number;
  requireKYCForTransactions: boolean;
  requirePhoneVerification: boolean;
  allowGuestCheckout: boolean;
  showCommunityMarketplace: boolean;
  showFloatMicroCredit: boolean;
  showDiasporaServices: boolean;
  showBiteSight: boolean;
  showOrchestration: boolean;
  surgePricingEnabled: boolean;
  escrowEnabled: boolean;
  loyaltyEnabled: boolean;
}

export interface PaymentConfig {
  acceptedGateways: PaymentGateway[];
  defaultGateway: PaymentGateway;
  platformFeePercent: number;
  minimumPayout: number;
  payoutFrequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
  allowZiG: boolean;
  allowGBP: boolean;
  allowCrypto: boolean;
  maxTransactionLimit: number;
}

export interface LocalizationConfig {
  defaultLanguage: string;
  supportedLanguages: string[];
  defaultCurrency: string;
  supportedCurrencies: string[];
  timezone: string;
  dateFormat: string;
  measurementSystem: 'metric' | 'imperial';
}

export interface APIConfig {
  baseUrl: string;
  apiVersion: string;
  webhookUrl: string;
  rateLimitPerMinute: number;
  enableSandbox: boolean;
}

const DEFAULT_CONFIG: Omit<
  WhiteLabelConfig,
  'partnerId' | 'partnerName' | 'createdAt' | 'updatedAt'
> = {
  brand: {
    primaryColor: '#00695C',
    secondaryColor: '#004D40',
    accentColor: '#4CAF50',
    logoUrl: 'https://tiendesei.app/logo.png',
    iconUrl: 'https://tiendesei.app/icon.png',
    appName: 'Tiendesei',
    tagline: 'Your all-in-one lifestyle platform',
    supportEmail: 'support@tiendesei.app',
    supportPhone: '+263 77 123 4567',
    website: 'https://tiendesei.app',
    termsUrl: 'https://tiendesei.app/terms',
    privacyUrl: 'https://tiendesei.app/privacy',
  },
  features: {
    enabledModules: ['ride', 'shop', 'eat', 'errands', 'business'],
    disableFlags: {},
    maxRidersPerVehicle: 4,
    maxOrderItems: 50,
    requireKYCForTransactions: true,
    requirePhoneVerification: true,
    allowGuestCheckout: false,
    showCommunityMarketplace: false,
    showFloatMicroCredit: false,
    showDiasporaServices: false,
    showBiteSight: true,
    showOrchestration: true,
    surgePricingEnabled: true,
    escrowEnabled: true,
    loyaltyEnabled: true,
  },
  payments: {
    acceptedGateways: ['ecocash', 'stripe'],
    defaultGateway: 'ecocash',
    platformFeePercent: 0.1,
    minimumPayout: 10,
    payoutFrequency: 'weekly',
    allowZiG: true,
    allowGBP: true,
    allowCrypto: false,
    maxTransactionLimit: 10000,
  },
  localization: {
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'sn', 'nd'],
    defaultCurrency: 'USD',
    supportedCurrencies: ['USD', 'ZiG', 'GBP'],
    timezone: 'Africa/Harare',
    dateFormat: 'MMM DD, YYYY',
    measurementSystem: 'metric',
  },
  api: {
    baseUrl: 'https://api.tiendesei.app',
    apiVersion: 'v1',
    webhookUrl: 'https://api.tiendesei.app/webhooks',
    rateLimitPerMinute: 60,
    enableSandbox: false,
  },
  isActive: true,
};

export function createWhiteLabelConfig(
  partnerId: string,
  partnerName: string,
  overrides?: Partial<WhiteLabelConfig>
): WhiteLabelConfig {
  const now = new Date().toISOString();
  return {
    ...DEFAULT_CONFIG,
    partnerId,
    partnerName,
    ...overrides,
    createdAt: now,
    updatedAt: now,
  } as WhiteLabelConfig;
}

export function updateBranding(
  config: WhiteLabelConfig,
  brand: Partial<BrandConfig>
): WhiteLabelConfig {
  config.brand = { ...config.brand, ...brand };
  config.updatedAt = new Date().toISOString();
  return { ...config };
}

export function toggleFeature(
  config: WhiteLabelConfig,
  feature: string,
  flag: FeatureFlag
): WhiteLabelConfig {
  config.features.disableFlags[feature] = flag;
  config.updatedAt = new Date().toISOString();
  return { ...config };
}

export function setEnabledModules(
  config: WhiteLabelConfig,
  modules: WhiteLabelModule[]
): WhiteLabelConfig {
  config.features.enabledModules = modules;
  config.updatedAt = new Date().toISOString();
  return { ...config };
}

export function isModuleEnabled(config: WhiteLabelConfig, module: WhiteLabelModule): boolean {
  if (module === 'all') return true;
  return (
    config.features.enabledModules.includes(module) ||
    config.features.enabledModules.includes('all')
  );
}

export function getActiveFeatures(config: WhiteLabelConfig): string[] {
  return Object.entries(config.features.disableFlags)
    .filter(([, v]) => v === 'enabled' || v === 'beta')
    .map(([k]) => k);
}

export function validateConfig(config: WhiteLabelConfig): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!config.partnerId) errors.push('partnerId is required');
  if (!config.partnerName) errors.push('partnerName is required');
  if (!config.brand.appName) errors.push('App name is required');
  if (!config.brand.primaryColor) errors.push('Primary color is required');
  if (config.features.enabledModules.length === 0)
    errors.push('At least one module must be enabled');
  if (config.payments.acceptedGateways.length === 0)
    errors.push('At least one payment gateway must be configured');
  if (config.payments.platformFeePercent < 0 || config.payments.platformFeePercent > 1)
    errors.push('Platform fee must be between 0 and 1');
  return { valid: errors.length === 0, errors };
}

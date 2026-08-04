import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const STEPS = [{ key: 'welcome' }, { key: 'roles' }, { key: 'kyc' }, { key: 'tutorial' }];

const ROLES = [
  { id: 'shopper', label: 'Shopper', desc: 'Buy products from local shops', icon: 'cart-outline' },
  { id: 'driver', label: 'Driver', desc: 'Earn money delivering orders', icon: 'car-outline' },
  { id: 'vendor', label: 'Vendor', desc: 'Sell your products online', icon: 'storefront-outline' },
  { id: 'tasker', label: 'Tasker', desc: 'Complete tasks and earn', icon: 'construct-outline' },
];

const KYC_OPTIONS = [
  {
    id: 'national_id',
    label: 'National ID',
    desc: 'Upload your national ID',
    icon: 'card-outline',
  },
  { id: 'passport', label: 'Passport', desc: 'Upload your passport', icon: 'airplane-outline' },
  {
    id: 'drivers_license',
    label: "Driver's License",
    desc: "Upload your driver's license",
    icon: 'car-outline',
  },
];

const TUTORIAL_STEPS = [
  { num: 1, title: 'Browse & Shop', desc: 'Find products from local shops and compare prices' },
  { num: 2, title: 'Choose Delivery', desc: 'Pick up in-store or get it delivered to your door' },
  { num: 3, title: 'Pay Securely', desc: 'Pay with EcoCash, Visa, or split with friends' },
  { num: 4, title: 'Track Everything', desc: 'Real-time tracking for all your orders' },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const goToStep = (step: number) => {
    setCurrentStep(step);
    scrollRef.current?.scrollTo({ x: step * SCREEN_WIDTH, animated: true });
  };

  const handleNext = () => {
    if (currentStep < 3) goToStep(currentStep + 1);
  };

  const handleComplete = () => {
    router.replace('/(tabs)');
  };

  const toggleRole = (id: string) => {
    setSelectedRoles((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));
  };

  const renderWelcome = () => (
    <View style={s.stepContainer}>
      <View style={s.heroIcon}>
        <View style={s.heroIconInner}>
          <Icon name="cart" size={40} color={Colors.white} />
        </View>
        <View style={[s.heroIconSmall, { top: -10, right: -20 }]}>
          <Icon name="car" size={20} color={Colors.primary} />
        </View>
        <View style={[s.heroIconSmall, { bottom: -10, left: -20 }]}>
          <Icon name="restaurant" size={20} color={Colors.primary} />
        </View>
      </View>
      <Text style={s.stepTitle}>Welcome to Tiendesei</Text>
      <Text style={s.stepSubtitle}>
        Your all-in-one super-app for rides, shopping, food, and more
      </Text>
      <TouchableOpacity style={s.primaryBtn} onPress={handleNext} activeOpacity={0.85}>
        <Text style={s.primaryBtnText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRoles = () => (
    <View style={s.stepContainer}>
      <Text style={s.stepTitle}>What would you like to do?</Text>
      <Text style={s.stepSubtitle}>Select one or more roles</Text>
      <View style={s.grid2x2}>
        {ROLES.map((role) => {
          const isActive = selectedRoles.includes(role.id);
          return (
            <TouchableOpacity
              key={role.id}
              style={[s.roleCard, isActive && s.roleCardActive]}
              onPress={() => toggleRole(role.id)}
              activeOpacity={0.7}
            >
              <View style={[s.roleIconCircle, isActive && s.roleIconCircleActive]}>
                <Icon name={role.icon} size={24} color={isActive ? Colors.white : Colors.primary} />
              </View>
              <Text style={[s.roleLabel, isActive && s.roleLabelActive]}>{role.label}</Text>
              <Text style={s.roleDesc}>{role.desc}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={s.bottomRow}>
        <TouchableOpacity onPress={handleNext} activeOpacity={0.7}>
          <Text style={s.skipText}>Skip for now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.primaryBtnSmall} onPress={handleNext} activeOpacity={0.85}>
          <Text style={s.primaryBtnSmallText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderKYC = () => (
    <View style={s.stepContainer}>
      <Text style={s.stepTitle}>Verify Your Identity</Text>
      <Text style={s.stepSubtitle}>This helps us keep the platform safe</Text>
      {KYC_OPTIONS.map((opt) => (
        <TouchableOpacity key={opt.id} style={s.kycCard} activeOpacity={0.7}>
          <View style={s.kycIconCircle}>
            <Icon name={opt.icon} size={22} color={Colors.primary} />
          </View>
          <View style={s.kycInfo}>
            <Text style={s.kycLabel}>{opt.label}</Text>
            <Text style={s.kycDesc}>{opt.desc}</Text>
          </View>
          <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
        </TouchableOpacity>
      ))}
      <View style={s.bottomRow}>
        <TouchableOpacity onPress={handleNext} activeOpacity={0.7}>
          <Text style={s.skipText}>Skip for now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.primaryBtnSmall} onPress={handleNext} activeOpacity={0.85}>
          <Text style={s.primaryBtnSmallText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTutorial = () => (
    <View style={s.stepContainer}>
      <Text style={s.stepTitle}>How It Works</Text>
      <View style={s.tutorialList}>
        {TUTORIAL_STEPS.map((step) => (
          <View key={step.num} style={s.tutorialRow}>
            <View style={s.tutorialNum}>
              <Text style={s.tutorialNumText}>{step.num}</Text>
            </View>
            <View style={s.tutorialInfo}>
              <Text style={s.tutorialTitle}>{step.title}</Text>
              <Text style={s.tutorialDesc}>{step.desc}</Text>
            </View>
          </View>
        ))}
      </View>
      <TouchableOpacity style={s.primaryBtn} onPress={handleComplete} activeOpacity={0.85}>
        <Text style={s.primaryBtnText}>Start Using Tiendesei</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={handleComplete}
        activeOpacity={0.7}
        style={{ marginTop: Spacing.m }}
      >
        <Text style={s.skipText}>Skip</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View style={{ alignItems: 'center', marginTop: 60, marginBottom: 40 }}>
            <SkeletonLoader width={120} height={120} borderRadius={60} />
            <SkeletonLoader width={220} height={28} style={{ marginTop: 24 }} />
            <SkeletonLoader width={300} height={16} style={{ marginTop: 12 }} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} width="47%" height={120} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader width="100%" height={52} style={{ marginTop: 24 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.topBar}>
        {currentStep > 0 && (
          <TouchableOpacity
            onPress={() => goToStep(currentStep - 1)}
            style={s.backButton}
            accessibilityLabel="Go to previous step"
            accessibilityRole="button"
          >
            <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => router.replace('/(tabs)')}
          style={s.skipTopBtn}
          accessibilityLabel="Skip onboarding"
          accessibilityRole="button"
        >
          <Text style={s.skipTopText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        style={s.scroll}
      >
        <View style={{ width: SCREEN_WIDTH }}>{renderWelcome()}</View>
        <View style={{ width: SCREEN_WIDTH }}>{renderRoles()}</View>
        <View style={{ width: SCREEN_WIDTH }}>{renderKYC()}</View>
        <View style={{ width: SCREEN_WIDTH }}>{renderTutorial()}</View>
      </ScrollView>

      <View style={s.pagination}>
        {STEPS.map((_, i) => (
          <View key={i} style={[s.dot, i === currentStep && s.dotActive]} />
        ))}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    paddingTop: Spacing.s,
  },
  backButton: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  skipTopBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  skipTopText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  scroll: { flex: 1 },
  stepContainer: {
    flex: 1,
    paddingHorizontal: Spacing.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  heroIconInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIconSmall: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  stepTitle: {
    ...Typography.title1,
    textAlign: 'center',
    marginBottom: Spacing.s,
  },
  stepSubtitle: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.xxl,
    alignItems: 'center',
    width: '100%',
    minHeight: 52,
    justifyContent: 'center',
    ...Shadow.sm,
  },
  primaryBtnText: {
    ...Typography.buttonPrimary,
  },
  primaryBtnSmall: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  primaryBtnSmallText: {
    ...Typography.buttonPrimary,
    fontSize: 15,
  },
  grid2x2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
    marginBottom: Spacing.xl,
  },
  roleCard: {
    width: '47%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  roleCardActive: {
    backgroundColor: Colors.primarySurface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  roleIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  roleIconCircleActive: {
    backgroundColor: Colors.primary,
  },
  roleLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  roleLabelActive: {
    color: Colors.primary,
  },
  roleDesc: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  skipText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  kycCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 64,
    ...Shadow.xs,
  },
  kycIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  kycInfo: {
    flex: 1,
  },
  kycLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  kycDesc: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  tutorialList: {
    width: '100%',
    marginBottom: Spacing.xl,
  },
  tutorialRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.l,
    gap: Spacing.m,
  },
  tutorialNum: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tutorialNumText: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.white,
  },
  tutorialInfo: {
    flex: 1,
  },
  tutorialTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  tutorialDesc: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    lineHeight: 18,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.s,
    paddingBottom: Spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
});

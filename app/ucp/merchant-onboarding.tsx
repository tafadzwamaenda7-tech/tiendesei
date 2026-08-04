import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from '../../src/components/Icon';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, Gradients } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing } from '../../src/theme/spacing';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const BUSINESS_TYPES = [
  {
    id: 'formal',
    label: 'Formal Business',
    desc: 'Registered company with CR12',
    icon: 'business' as const,
  },
  {
    id: 'informal',
    label: 'Informal Trader',
    desc: 'Market vendor or street trader',
    icon: 'storefront' as const,
  },
  {
    id: 'vendor',
    label: 'Independent Vendor',
    desc: 'Online or mobile seller',
    icon: 'phone-portrait' as const,
  },
];

const ONBOARDING_STEPS = [
  { id: '1', title: 'Business Info', description: 'Tell us about your business' },
  { id: '2', title: 'Contact Details', description: 'How customers reach you' },
  { id: '3', title: 'Location', description: 'Where are you located' },
  { id: '4', title: 'UCP Profile', description: 'Your universal merchant profile' },
];

export default function MerchantOnboardingScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [currentStep, setCurrentStep] = useState(0);
  const [businessName, setBusinessName] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [businessType, setBusinessType] = useState<string>('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [whatsappEnabled, setWhatsappEnabled] = useState(false);
  const [location, setLocation] = useState('');
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const goNext = () => {
    if (currentStep === 0 && (!businessName || !businessType)) {
      Alert.alert('Required', 'Please fill in business name and select a type.');
      return;
    }
    if (currentStep === 1 && !phone) {
      Alert.alert('Required', 'Please enter a phone number.');
      return;
    }
    if (currentStep === 2 && !location) {
      Alert.alert('Required', 'Please enter a location.');
      return;
    }
    setCompletedSteps((prev) => [...new Set([...prev, currentStep])]);
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const goBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    Alert.alert('Onboarding Complete', 'Your UCP merchant profile has been created successfully!', [
      { text: 'OK', onPress: () => safeBack() },
    ]);
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicatorRow}>
      {ONBOARDING_STEPS.map((step, index) => {
        const isCompleted = completedSteps.includes(index);
        const isActive = index === currentStep;
        return (
          <View key={step.id} style={styles.stepIndicatorItem}>
            {isCompleted ? (
              <LinearGradient colors={Gradients.primary} style={styles.stepCircle}>
                <Icon name="checkmark" size={16} color={Colors.white} />
              </LinearGradient>
            ) : (
              <View style={[styles.stepCircleOutline, isActive && styles.stepCircleActive]}>
                <Text style={[styles.stepNumber, isActive && styles.stepNumberActive]}>
                  {index + 1}
                </Text>
              </View>
            )}
            {index < ONBOARDING_STEPS.length - 1 && (
              <View style={[styles.stepLine, isCompleted && styles.stepLineCompleted]} />
            )}
          </View>
        );
      })}
    </View>
  );

  const renderStepHeader = () => {
    const step = ONBOARDING_STEPS[currentStep];
    return (
      <View style={styles.stepHeader}>
        <Text style={styles.stepTitle}>{step.title}</Text>
        <Text style={styles.stepDescription}>{step.description}</Text>
      </View>
    );
  };

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.fieldLabel}>Business Name</Text>
      <TextInput
        style={styles.textInput}
        placeholder="e.g. Tendai's Fresh Produce"
        placeholderTextColor={Colors.textTertiary}
        value={businessName}
        onChangeText={setBusinessName}
      />
      <Text style={styles.fieldLabel}>Description</Text>
      <TextInput
        style={[styles.textInput, styles.textArea]}
        placeholder="Brief description of your business"
        placeholderTextColor={Colors.textTertiary}
        value={businessDescription}
        onChangeText={setBusinessDescription}
        multiline
        numberOfLines={3}
      />
      <Text style={styles.fieldLabel}>Business Type</Text>
      {BUSINESS_TYPES.map((type) => (
        <TouchableOpacity
          key={type.id}
          onPress={() => setBusinessType(type.id)}
          activeOpacity={0.7}
        >
          <LinearGradient
            colors={
              businessType === type.id
                ? Gradients.primary
                : ([Colors.surface, Colors.surfaceSecondary] as const)
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.typeCard, businessType === type.id && styles.typeCardSelected]}
          >
            <View style={styles.typeCardInner}>
              <Icon
                name={type.icon}
                size={24}
                color={businessType === type.id ? Colors.white : Colors.primary}
              />
              <View style={styles.typeCardText}>
                <Text
                  style={[styles.typeLabel, businessType === type.id && styles.typeLabelSelected]}
                >
                  {type.label}
                </Text>
                <Text
                  style={[styles.typeDesc, businessType === type.id && styles.typeDescSelected]}
                >
                  {type.desc}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.fieldLabel}>Phone Number</Text>
      <TextInput
        style={styles.textInput}
        placeholder="+263 77 123 4567"
        placeholderTextColor={Colors.textTertiary}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <View style={styles.toggleRow}>
        <View style={styles.toggleInfo}>
          <Icon name="logo-whatsapp" size={22} color={Colors.success} />
          <View style={{ marginLeft: Spacing.ms }}>
            <Text style={styles.toggleLabel}>WhatsApp Available</Text>
            <Text style={styles.toggleSub}>Customers can order via WhatsApp</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => setWhatsappEnabled(!whatsappEnabled)} activeOpacity={0.7}>
          <LinearGradient
            colors={
              whatsappEnabled ? Gradients.primary : ([Colors.border, Colors.textMuted] as const)
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.toggleTrack}
          >
            <View style={[styles.toggleThumb, whatsappEnabled && styles.toggleThumbOn]} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
      {whatsappEnabled && (
        <View style={{ marginTop: Spacing.ms }}>
          <Text style={styles.fieldLabel}>WhatsApp Number</Text>
          <TextInput
            style={styles.textInput}
            placeholder="+263 77 123 4567"
            placeholderTextColor={Colors.textTertiary}
            value={whatsapp}
            onChangeText={setWhatsapp}
            keyboardType="phone-pad"
          />
        </View>
      )}
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.fieldLabel}>Business Location</Text>
      <View style={styles.locationInputWrap}>
        <Icon name="location" size={20} color={Colors.primary} />
        <TextInput
          style={styles.locationInput}
          placeholder="e.g. Mbare Musika, Harare"
          placeholderTextColor={Colors.textTertiary}
          value={location}
          onChangeText={setLocation}
        />
      </View>
      <TouchableOpacity style={styles.useCurrentBtn} activeOpacity={0.7}>
        <Icon name="navigate" size={18} color={Colors.info} />
        <Text style={styles.useCurrentText}>Use Current Location</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep4 = () => {
    const profileId = `UCP-${(businessType || 'INF').slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`;
    return (
      <View style={styles.stepContent}>
        <View style={styles.profileCard}>
          <LinearGradient
            colors={Gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profileCardGradient}
          >
            <Icon name="shield-checkmark" size={40} color={Colors.white} />
            <Text style={styles.profileTitle}>UCP Merchant Profile</Text>
            <Text style={styles.profileSubtitle}>Auto-generated</Text>
          </LinearGradient>
        </View>
        <View style={styles.profileDetails}>
          <View style={styles.profileRow}>
            <Text style={styles.profileField}>Profile ID</Text>
            <Text style={styles.profileValue}>{profileId}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileField}>Business Name</Text>
            <Text style={styles.profileValue}>{businessName || '---'}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileField}>Business Type</Text>
            <Text style={styles.profileValue}>
              {(businessType || '---').charAt(0).toUpperCase() + (businessType || '---').slice(1)}
            </Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileField}>Phone</Text>
            <Text style={styles.profileValue}>{phone || '---'}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileField}>Location</Text>
            <Text style={styles.profileValue}>{location || '---'}</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return renderStep1();
      case 1:
        return renderStep2();
      case 2:
        return renderStep3();
      case 3:
        return renderStep4();
      default:
        return null;
    }
  };

  const isLastStep = currentStep === 3;

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader height={30} width="40%" style={{ marginBottom: 16 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={Gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Merchant Onboarding</Text>
          <Text style={styles.headerSubtitle}>Join the Universal Cart Protocol</Text>
        </View>
        <View style={{ width: Spacing.xxl }} />
      </LinearGradient>

      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {renderStepIndicator()}
        {renderStepHeader()}
        {renderCurrentStep()}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 0 && (
          <TouchableOpacity onPress={goBack} style={styles.backFooterBtn} activeOpacity={0.7}>
            <Text style={styles.backFooterText}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={isLastStep ? handleComplete : goNext}
          activeOpacity={0.7}
          style={isLastStep ? { flex: 1 } : { flex: 1, marginLeft: Spacing.ms }}
        >
          <LinearGradient
            colors={Gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.nextBtn}
          >
            <Text style={styles.nextBtnText}>
              {isLastStep ? 'Complete Onboarding' : 'Continue'}
            </Text>
            <Icon
              name={isLastStep ? 'checkmark-circle' : 'arrow-forward'}
              size={20}
              color={Colors.white}
            />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingTop: Spacing.xxxl,
    paddingBottom: Spacing.ml,
  },
  backBtn: {
    width: Spacing.xxl,
    height: Spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...Typography.title3, fontWeight: '700', color: Colors.white },
  headerSubtitle: { ...Typography.footnote, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  container: { flex: 1 },
  contentContainer: { padding: Spacing.ml, paddingBottom: Spacing.xxl },
  stepIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  stepIndicatorItem: { flexDirection: 'row', alignItems: 'center' },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleOutline: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  stepCircleActive: { borderColor: Colors.primary },
  stepNumber: { ...Typography.footnote, fontWeight: '600', color: Colors.textTertiary },
  stepNumberActive: { color: Colors.primary },
  stepLine: { width: 32, height: 2, backgroundColor: Colors.border, marginHorizontal: 4 },
  stepLineCompleted: { backgroundColor: Colors.primary },
  stepHeader: { marginBottom: Spacing.l },
  stepTitle: { ...Typography.title2, color: Colors.textPrimary },
  stepDescription: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  stepContent: {},
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: Spacing.m,
    paddingVertical: 14,
    ...Typography.subhead,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  typeCard: {
    borderRadius: 12,
    padding: Spacing.m,
    marginBottom: Spacing.ms,
  },
  typeCardSelected: { borderColor: Colors.primary },
  typeCardInner: { flexDirection: 'row', alignItems: 'center' },
  typeCardText: { marginLeft: Spacing.ms, flex: 1 },
  typeLabel: { ...Typography.label, color: Colors.textPrimary },
  typeLabelSelected: { color: Colors.white },
  typeDesc: { ...Typography.footnote, color: Colors.textSecondary, marginTop: 2 },
  typeDescSelected: { color: 'rgba(255,255,255,0.8)' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.m,
  },
  toggleInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  toggleLabel: { ...Typography.label, color: Colors.textPrimary },
  toggleSub: { ...Typography.caption1, color: Colors.textSecondary, marginTop: 2 },
  toggleTrack: {
    width: 52,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  toggleThumbOn: { alignSelf: 'flex-end' },
  locationInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: Spacing.m,
    marginBottom: Spacing.ms,
  },
  locationInput: {
    flex: 1,
    paddingVertical: 14,
    paddingLeft: Spacing.ms,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  useCurrentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
  },
  useCurrentText: { fontSize: 14, color: Colors.info, marginLeft: Spacing.s, fontWeight: '600' },
  profileCard: { borderRadius: 16, overflow: 'hidden', marginBottom: Spacing.ml },
  profileCardGradient: { padding: 28, alignItems: 'center' },
  profileTitle: { fontSize: 18, fontWeight: '700', color: Colors.white, marginTop: Spacing.ms },
  profileSubtitle: { ...Typography.footnote, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  profileDetails: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.m,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.ms,
  },
  profileField: { fontSize: 14, color: Colors.textSecondary },
  profileValue: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  footer: {
    flexDirection: 'row',
    padding: Spacing.m,
    paddingBottom: Spacing.xl,
    backgroundColor: Colors.surface,
  },
  backFooterBtn: {
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.l,
    borderRadius: 12,
    backgroundColor: Colors.surface,
  },
  backFooterText: { ...Typography.label, color: Colors.textSecondary },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.m,
    borderRadius: 12,
  },
  nextBtnText: {
    ...Typography.callout,
    fontWeight: '700',
    color: Colors.white,
    marginRight: Spacing.s,
  },
});

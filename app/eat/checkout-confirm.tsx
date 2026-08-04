import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Animated,
  Dimensions,
  Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { haptics } from '../../src/utils/haptics';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MOCK_ORDER = {
  id: '#1046',
  dishName: 'Grilled Chicken Bowl',
  restaurant: 'Chicken Inn',
  price: 14.5,
  deliveryTime: '14 min',
  riderName: 'Tinashe M.',
  riderEta: '6 min',
};

type Phase = 'biometric' | 'pin' | 'scanning' | 'success' | 'confirmed';

const PIN_LENGTH = 6;

export default function CheckoutConfirmScreen() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();
  const safeBack = useSafeBack();

  const [phase, setPhase] = useState<Phase>('biometric');
  const [overlayOpacity] = useState(new Animated.Value(0));
  const [sheetTranslateY] = useState(new Animated.Value(300));
  const [pulseScale] = useState(new Animated.Value(1));
  const [pulseOpacity] = useState(new Animated.Value(0.6));
  const [checkScale] = useState(new Animated.Value(0));
  const [checkOpacity] = useState(new Animated.Value(0));
  const [dotsOpacity] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(sheetTranslateY, {
        toValue: 0,
        damping: 20,
        stiffness: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const animateScanning = useCallback(() => {
    setPhase('scanning');
    Keyboard.dismiss();
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.6,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseScale, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseOpacity, {
            toValue: 0.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.6,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    setTimeout(() => {
      setPhase('success');
      haptics.notification('success');
      Animated.parallel([
        Animated.spring(checkScale, {
          toValue: 1,
          damping: 10,
          stiffness: 200,
          useNativeDriver: true,
        }),
        Animated.timing(checkOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      setTimeout(() => {
        setPhase('confirmed');
        Animated.timing(dotsOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }).start();
      }, 1200);
    }, 2000);
  }, []);

  const handleCancel = () => {
    Keyboard.dismiss();
    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(sheetTranslateY, {
        toValue: 300,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => safeBack('/eat'));
  };

  const handleTrackOrder = () => {
    router.replace('/eat/order-live');
  };

  const handleBackToFeed = () => {
    router.replace('/eat');
  };

  if (loading) {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={120} height={20} style={{ marginLeft: 16 }} />
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <Animated.View style={[s.overlay, { opacity: overlayOpacity }]} pointerEvents="box-none">
        <TouchableOpacity
          style={s.overlayTouchable}
          activeOpacity={1}
          onPress={phase === 'biometric' || phase === 'pin' ? handleCancel : undefined}
        />

        <Animated.View style={[s.sheet, { transform: [{ translateY: sheetTranslateY }] }]}>
          {phase !== 'confirmed' ? (
            <BiometricSheet
              phase={phase}
              dishName={MOCK_ORDER.dishName}
              restaurant={MOCK_ORDER.restaurant}
              price={MOCK_ORDER.price}
              pulseScale={pulseScale}
              pulseOpacity={pulseOpacity}
              checkScale={checkScale}
              checkOpacity={checkOpacity}
              onPay={animateScanning}
              onSwitchToPin={() => {
                haptics.impact('light');
                setPhase('pin');
              }}
              onCancel={handleCancel}
            />
          ) : (
            <OrderConfirmedSheet
              order={MOCK_ORDER}
              dotsOpacity={dotsOpacity}
              onTrackOrder={handleTrackOrder}
              onBackToFeed={handleBackToFeed}
            />
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

function BiometricSheet({
  phase,
  dishName,
  restaurant,
  price,
  pulseScale,
  pulseOpacity,
  checkScale,
  checkOpacity,
  onPay,
  onSwitchToPin,
  onCancel,
}: {
  phase: 'biometric' | 'pin' | 'scanning' | 'success';
  dishName: string;
  restaurant: string;
  price: number;
  pulseScale: Animated.Value;
  pulseOpacity: Animated.Value;
  checkScale: Animated.Value;
  checkOpacity: Animated.Value;
  onPay: () => void;
  onSwitchToPin: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <View style={s.handleBar} />

      {phase === 'biometric' && (
        <View style={s.sheetContent}>
          <View style={s.paymentHeader}>
            <View style={s.paymentIconWrap}>
              <Icon name="card-outline" size={22} color={SemanticColors.eat} />
            </View>
            <View>
              <Text style={s.paymentTitle}>Confirm Payment</Text>
              <Text style={s.paymentSubtitle}>Authenticate to complete purchase</Text>
            </View>
          </View>

          <View style={s.dishSummary}>
            <LinearGradient
              colors={[SemanticColors.eatLight, SemanticColors.eatMuted]}
              style={s.dishThumb}
            >
              <Icon name="restaurant-outline" size={28} color={SemanticColors.eat} />
            </LinearGradient>
            <View style={s.dishInfo}>
              <Text style={s.dishName}>{dishName}</Text>
              <Text style={s.dishRestaurant}>{restaurant}</Text>
            </View>
            <Text style={s.dishPrice}>${price.toFixed(2)}</Text>
          </View>

          <TouchableOpacity
            style={s.biometricBtn}
            onPress={() => {
              haptics.impact('medium');
              onPay();
            }}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[SemanticColors.eat, SemanticColors.eat]}
              style={s.biometricBtnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Icon name="scan-outline" size={24} color={Colors.white} />
              <Text style={s.biometricBtnText}>Pay with Face ID</Text>
              <Icon name="chevron-forward" size={18} color={Colors.white} />
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={s.pinLink} activeOpacity={0.7} onPress={onSwitchToPin}>
            <Text style={s.pinLinkText}>Or enter PIN instead</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.cancelBtn} onPress={onCancel} activeOpacity={0.7}>
            <Text style={s.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {phase === 'pin' && (
        <PinEntry
          price={price}
          onSubmit={onPay}
          onBack={() => onSwitchToPin()}
          onCancel={onCancel}
        />
      )}

      {phase === 'scanning' && (
        <View style={s.sheetContent}>
          <View style={s.scanningContainer}>
            <View style={s.scanningOuter}>
              <Animated.View
                style={[
                  s.scanningPulse,
                  {
                    transform: [{ scale: pulseScale }],
                    opacity: pulseOpacity,
                  },
                ]}
              />
              <View style={s.scanningInner}>
                <Icon name="scan-outline" size={40} color={SemanticColors.eat} />
              </View>
            </View>
            <Text style={s.scanningTitle}>Verifying...</Text>
            <Text style={s.scanningSubtitle}>Processing your payment</Text>
          </View>
        </View>
      )}

      {phase === 'success' && (
        <View style={s.sheetContent}>
          <View style={s.successContainer}>
            <Animated.View
              style={[
                s.successCheckWrap,
                {
                  transform: [{ scale: checkScale }],
                  opacity: checkOpacity,
                },
              ]}
            >
              <View style={s.successCheckCircle}>
                <Icon name="checkmark" size={48} color={Colors.white} />
              </View>
            </Animated.View>
            <Text style={s.successTitle}>Payment Authorized</Text>
            <Text style={s.successSubtitle}>Processing your order...</Text>
          </View>
        </View>
      )}
    </>
  );
}

function PinEntry({
  price,
  onSubmit,
  onBack,
  onCancel,
}: {
  price: number;
  onSubmit: () => void;
  onBack: () => void;
  onCancel: () => void;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const pinInputRef = useRef<TextInput>(null);
  const errorShake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setTimeout(() => pinInputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  const triggerError = useCallback(() => {
    setError(true);
    haptics.notification('error');
    Animated.sequence([
      Animated.timing(errorShake, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 8, duration: 50, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: -8, duration: 50, useNativeDriver: true }),
      Animated.timing(errorShake, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setError(false), 2000);
  }, []);

  const handlePinChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, PIN_LENGTH);
    setPin(cleaned);
    if (error) setError(false);

    if (cleaned.length === PIN_LENGTH) {
      Keyboard.dismiss();
      haptics.impact('medium');
      onSubmit();
    }
  };

  return (
    <View style={s.sheetContent}>
      <View style={s.paymentHeader}>
        <View style={s.paymentIconWrap}>
          <Icon name="keypad-outline" size={22} color={SemanticColors.eat} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.paymentTitle}>Enter PIN</Text>
          <Text style={s.paymentSubtitle}>6-digit payment PIN</Text>
        </View>
        <Text style={s.pinPrice}>${price.toFixed(2)}</Text>
      </View>

      <TouchableOpacity style={s.backToBiometric} onPress={onBack} activeOpacity={0.7}>
        <Icon name="finger-print-outline" size={16} color={SemanticColors.eat} />
        <Text style={s.backToBiometricText}>Use Face ID instead</Text>
      </TouchableOpacity>

      <Animated.View style={[s.pinDotsWrap, { transform: [{ translateX: errorShake }] }]}>
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[s.pinDot, i < pin.length && s.pinDotFilled, error && s.pinDotError]}
          >
            {i < pin.length && <View style={[s.pinDotInner, error && s.pinDotInnerError]} />}
          </View>
        ))}
      </Animated.View>

      {error && (
        <View style={s.pinErrorWrap}>
          <Icon name="close-circle" size={14} color={Colors.error} />
          <Text style={s.pinErrorText}>Incorrect PIN. Try again.</Text>
        </View>
      )}

      <TextInput
        ref={pinInputRef}
        style={s.pinHiddenInput}
        keyboardType="number-pad"
        maxLength={PIN_LENGTH}
        value={pin}
        onChangeText={handlePinChange}
        secureTextEntry
        autoFocus
      />

      <TouchableOpacity style={s.cancelBtn} onPress={onCancel} activeOpacity={0.7}>
        <Text style={s.cancelBtnText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

function OrderConfirmedSheet({
  order,
  dotsOpacity,
  onTrackOrder,
  onBackToFeed,
}: {
  order: typeof MOCK_ORDER;
  dotsOpacity: Animated.Value;
  onTrackOrder: () => void;
  onBackToFeed: () => void;
}) {
  return (
    <View style={s.confirmedContent}>
      <View style={s.handleBar} />

      <View style={s.confirmedCheckArea}>
        <View style={s.confirmedCheckCircle}>
          <Icon name="checkmark" size={48} color={Colors.white} />
        </View>
      </View>

      <Text style={s.confirmedTitle}>Order Confirmed!</Text>
      <Text style={s.confirmedOrderId}>Order {order.id}</Text>

      <View style={s.confirmedDivider} />

      <View style={s.confirmedDetailRow}>
        <View style={s.confirmedDetailIcon}>
          <Icon name="restaurant-outline" size={16} color={SemanticColors.eat} />
        </View>
        <View style={s.confirmedDetailContent}>
          <Text style={s.confirmedDetailLabel}>Dish</Text>
          <Text style={s.confirmedDetailValue}>{order.dishName}</Text>
          <Text style={s.confirmedDetailSub}>{order.restaurant}</Text>
        </View>
      </View>

      <View style={s.confirmedDetailRow}>
        <View style={s.confirmedDetailIcon}>
          <Icon name="time-outline" size={16} color={SemanticColors.eat} />
        </View>
        <View style={s.confirmedDetailContent}>
          <Text style={s.confirmedDetailLabel}>Estimated Delivery</Text>
          <Text style={s.confirmedDetailValue}>{order.deliveryTime}</Text>
        </View>
      </View>

      <View style={s.confirmedDetailRow}>
        <View style={s.confirmedDetailIcon}>
          <Icon name="bicycle-outline" size={16} color={SemanticColors.eat} />
        </View>
        <View style={s.confirmedDetailContent}>
          <Text style={s.confirmedDetailLabel}>Rider</Text>
          <Text style={s.confirmedDetailValue}>{order.riderName}</Text>
          <Text style={s.confirmedDetailSub}>Arriving in {order.riderEta}</Text>
        </View>
      </View>

      <View style={s.confirmedDivider} />

      <TouchableOpacity style={s.trackOrderBtn} onPress={onTrackOrder} activeOpacity={0.85}>
        <LinearGradient
          colors={[SemanticColors.eat, SemanticColors.eat]}
          style={s.trackOrderBtnGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Icon name="navigate-outline" size={20} color={Colors.white} />
          <Text style={s.trackOrderBtnText}>Track Order</Text>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity style={s.backToFeedBtn} onPress={onBackToFeed} activeOpacity={0.7}>
        <Text style={s.backToFeedText}>Back to Feed</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    flex: 1,
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '85%',
    ...Shadow.xl,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: Spacing.m,
    marginBottom: Spacing.s,
  },

  // Payment Phase
  sheetContent: {
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xl,
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.l,
  },
  paymentIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  paymentSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  dishSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    gap: Spacing.m,
  },
  dishThumb: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dishInfo: {
    flex: 1,
  },
  dishName: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  dishRestaurant: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  dishPrice: {
    ...Typography.title3,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  biometricBtn: {
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    marginBottom: Spacing.m,
    minHeight: 54,
  },
  biometricBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.m,
  },
  biometricBtnText: {
    ...Typography.buttonPrimary,
    flex: 1,
    textAlign: 'center',
  },
  pinLink: {
    alignItems: 'center',
    paddingVertical: Spacing.s,
    marginBottom: Spacing.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  pinLinkText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textTertiary,
  },

  // PIN Entry
  backToBiometric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.s,
    marginBottom: Spacing.l,
  },
  backToBiometricText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: SemanticColors.eat,
  },
  pinDotsWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.m,
  },
  pinDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinDotFilled: {
    borderColor: SemanticColors.eat,
  },
  pinDotError: {
    borderColor: Colors.error,
  },
  pinDotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: SemanticColors.eat,
  },
  pinDotInnerError: {
    backgroundColor: Colors.error,
  },
  pinErrorWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.m,
  },
  pinErrorText: {
    ...Typography.caption1,
    color: Colors.error,
    fontWeight: '500',
  },
  pinPrice: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  pinHiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },

  // Scanning Phase
  scanningContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  scanningOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  scanningPulse: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: SemanticColors.eat,
    backgroundColor: 'transparent',
  },
  scanningInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanningTitle: {
    ...Typography.title3,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  scanningSubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },

  // Success Phase
  successContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  successCheckWrap: {
    marginBottom: Spacing.l,
  },
  successCheckCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    ...Typography.title3,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  successSubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },

  // Order Confirmed Phase
  confirmedContent: {
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
  },
  confirmedCheckArea: {
    alignItems: 'center',
    marginBottom: Spacing.m,
    marginTop: Spacing.s,
  },
  confirmedCheckCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmedTitle: {
    ...Typography.title2,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  confirmedOrderId: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textTertiary,
    marginBottom: Spacing.l,
  },
  confirmedDivider: {
    width: '100%',
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.m,
  },
  confirmedDetailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: Spacing.m,
    gap: Spacing.m,
  },
  confirmedDetailIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xxxs,
  },
  confirmedDetailContent: {
    flex: 1,
  },
  confirmedDetailLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxxs,
  },
  confirmedDetailValue: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  confirmedDetailSub: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginTop: Spacing.xxxs,
  },
  trackOrderBtn: {
    width: '100%',
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    marginBottom: Spacing.m,
    marginTop: Spacing.s,
  },
  trackOrderBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.m,
    minHeight: 54,
  },
  trackOrderBtnText: {
    ...Typography.buttonPrimary,
  },
  backToFeedBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 44,
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  backToFeedText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: SemanticColors.eat,
  },
});

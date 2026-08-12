import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { CheckoutSteps } from '../../src/components/checkout/CheckoutSteps';
import { CheckoutPaymentMethods } from '../../src/components/checkout/CheckoutPaymentMethods';
import { getCheckoutConfig } from '../../src/config/checkoutConfig';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const { steps: STEP_LABELS, paymentMethods: PAYMENT_METHODS, accent } = getCheckoutConfig('eat');

const ADDRESSES = [
  { id: 'home', label: 'Home', address: '123 Samora Machel Ave, Harare' },
  { id: 'work', label: 'Work', address: '45 Jason Moyo St, Harare' },
];

const DELIVERY_TIMES = [
  { id: 'asap', label: 'ASAP', detail: '20-30 min' },
  { id: '30min', label: '30 Minutes', detail: '30 min' },
  { id: '1hr', label: '1 Hour', detail: '60 min' },
];

const PICKUP_TIMES = [
  { id: '15min', label: 'Ready in 15 min', detail: '15 min' },
  { id: '30min', label: 'Ready in 30 min', detail: '30 min' },
  { id: '1hr', label: 'Ready in 1 hour', detail: '1 hour' },
];

const RESTAURANT_ADDRESS = '123 First St, Harare';

export default function FoodCheckoutScreen() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const router = useRouter();
  const safeBack = useSafeBack();
  const { cart, placeOrder, clearCart, walletBalance, deductFromWallet, createOrderEscrow } =
    useApp();
  const eatItems = cart.filter((item: any) => item.mode === 'eat');
  const needsDietaryAck = eatItems.some(
    (item: any) => Array.isArray(item.dietary) && item.dietary.length > 0
  );

  const [step, setStep] = useState(0);
  const [fulfillmentMode, setFulfillmentMode] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedAddress, setSelectedAddress] = useState('home');
  const [selectedTime, setSelectedTime] = useState('asap');
  const [payingFor, setPayingFor] = useState<'self' | 'someone'>('self');
  const [recipientPhone, setRecipientPhone] = useState('+263');
  const [selectedPayment, setSelectedPayment] = useState('ecocash');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [dietaryAcknowledged, setDietaryAcknowledged] = useState(false);
  const [toast, setToast] = useState('');

  const subtotal = eatItems.reduce(
    (sum: number, item: any) => sum + (item.price?.usd ?? 0) * (item.qty ?? 1),
    0
  );
  const deliveryFee = fulfillmentMode === 'delivery' ? 2.0 : 0;
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const commission = Math.round(subtotal * 0.15 * 100) / 100;
  const restaurantPayout = Math.round(subtotal * 0.85 * 100) / 100;
  const total = subtotal + deliveryFee - discount + commission;

  const currentTimes = fulfillmentMode === 'delivery' ? DELIVERY_TIMES : PICKUP_TIMES;
  const displayPhone =
    payingFor === 'someone'
      ? `${recipientPhone.slice(0, 6)} ${recipientPhone.slice(6, 8)} ${recipientPhone.slice(8, 11)} ${recipientPhone.slice(11)}`
      : null;

  useEffect(() => {
    setSelectedTime(currentTimes[0].id);
  }, [fulfillmentMode]);

  const handleNext = () => {
    if (step < 2) setStep(step + 1);
  };

  const handlePlaceOrder = () => {
    if (eatItems.length === 0) return;
    if (needsDietaryAck && !dietaryAcknowledged) {
      setToast('Please confirm dietary information first');
      setTimeout(() => setToast(''), 2000);
      return;
    }
    if (walletBalance.usd < total) {
      setToast('Insufficient wallet balance');
      setTimeout(() => setToast(''), 2500);
      return;
    }
    const addr = ADDRESSES.find((a) => a.id === selectedAddress);
    const payeeName = eatItems[0]?.vendor ?? 'Restaurant';
    const deducted = deductFromWallet({ usd: total, zig: 0 });
    if (!deducted) {
      setToast('Payment failed — try again');
      return;
    }
    const orderId = placeOrder({
      items: [...eatItems],
      subtotal,
      deliveryFee,
      tax: commission,
      total,
      paymentMethod: PAYMENT_METHODS.find((p) => p.id === selectedPayment)?.label ?? 'EcoCash',
      deliveryAddress: fulfillmentMode === 'pickup' ? RESTAURANT_ADDRESS : (addr?.address ?? ''),
      fulfillmentMode,
      dietaryAcknowledged,
    });
    createOrderEscrow(
      orderId,
      'eat',
      { payeeId: 'restaurant', payeeName, role: 'restaurant', amount: subtotal + deliveryFee },
      total
    );
    clearCart();
    setToast('Order placed!');
    setTimeout(() => {
      setToast('');
      router.replace(`/eat/order-live`);
    }, 1500);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
    else safeBack();
  };

  const applyPromo = () => {
    if (promoCode.toUpperCase() === 'SAVE10') {
      setPromoApplied(true);
      setToast('Promo code applied!');
    } else {
      setToast('Invalid promo code');
    }
    setTimeout(() => setToast(''), 2000);
  };

  const renderDeliveryStep = () => (
    <>
      <Text style={s.sectionTitle}>How do you want your order?</Text>
      <View style={s.toggleRow}>
        <TouchableOpacity
          style={[s.fulfillmentCard, fulfillmentMode === 'delivery' && s.fulfillmentCardActive]}
          onPress={() => setFulfillmentMode('delivery')}
          activeOpacity={0.7}
        >
          <View
            style={[
              s.fulfillmentIconWrap,
              fulfillmentMode === 'delivery' && s.fulfillmentIconWrapActive,
            ]}
          >
            <Icon
              name="bicycle-outline"
              size={28}
              color={fulfillmentMode === 'delivery' ? SemanticColors.eat : Colors.textTertiary}
            />
          </View>
          <Text style={s.fulfillmentTitle}>Delivery</Text>
          <Text style={s.fulfillmentSubtitle}>To your address</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.fulfillmentCard, fulfillmentMode === 'pickup' && s.fulfillmentCardActive]}
          onPress={() => setFulfillmentMode('pickup')}
          activeOpacity={0.7}
        >
          <View
            style={[
              s.fulfillmentIconWrap,
              fulfillmentMode === 'pickup' && s.fulfillmentIconWrapActive,
            ]}
          >
            <Icon
              name="storefront-outline"
              size={28}
              color={fulfillmentMode === 'pickup' ? SemanticColors.eat : Colors.textTertiary}
            />
          </View>
          <Text style={s.fulfillmentTitle}>Pickup</Text>
          <Text style={s.fulfillmentSubtitle}>From the restaurant</Text>
        </TouchableOpacity>
      </View>

      {fulfillmentMode === 'delivery' ? (
        <>
          <Text style={s.sectionTitle}>Delivery Address</Text>
          {ADDRESSES.map((addr) => (
            <TouchableOpacity
              key={addr.id}
              style={[s.optionCard, selectedAddress === addr.id && s.optionCardActive]}
              onPress={() => setSelectedAddress(addr.id)}
              activeOpacity={0.7}
            >
              <View style={[s.radioOuter, selectedAddress === addr.id && s.radioOuterActive]}>
                {selectedAddress === addr.id && <View style={s.radioInner} />}
              </View>
              <View style={s.pmIconCircle}>
                <Icon name="location-outline" size={16} color={SemanticColors.eat} />
              </View>
              <View style={s.optionContent}>
                <Text style={s.optionLabel}>{addr.label}</Text>
                <Text style={s.optionDesc}>{addr.address}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </>
      ) : (
        <>
          <Text style={s.sectionTitle}>Pickup Location</Text>
          <View style={s.pickupLocationCard}>
            <View style={s.pickupIconWrap}>
              <Icon name="location-outline" size={18} color={SemanticColors.eat} />
            </View>
            <View style={s.optionContent}>
              <Text style={s.optionLabel}>Restaurant</Text>
              <Text style={s.optionDesc}>{RESTAURANT_ADDRESS}</Text>
            </View>
          </View>
        </>
      )}

      <Text style={[s.sectionTitle, { marginTop: Spacing.xl }]}>
        {fulfillmentMode === 'delivery' ? 'Delivery Time' : 'Pickup Time'}
      </Text>
      {currentTimes.map((t) => (
        <TouchableOpacity
          key={t.id}
          style={[s.optionCard, selectedTime === t.id && s.optionCardActive]}
          onPress={() => setSelectedTime(t.id)}
          activeOpacity={0.7}
        >
          <View style={[s.radioOuter, selectedTime === t.id && s.radioOuterActive]}>
            {selectedTime === t.id && <View style={s.radioInner} />}
          </View>
          <View style={s.pmIconCircle}>
            <Icon name="time-outline" size={16} color={SemanticColors.eat} />
          </View>
          <View style={s.optionContent}>
            <Text style={s.optionLabel}>{t.label}</Text>
            <Text style={s.optionDesc}>{t.detail}</Text>
          </View>
        </TouchableOpacity>
      ))}

      {/* Promo Code */}
      <Text style={[s.sectionTitle, { marginTop: Spacing.xl }]}>Promo Code</Text>
      <View style={s.promoRow}>
        <TextInput
          style={s.promoInput}
          placeholder="Enter code"
          placeholderTextColor={Colors.textTertiary}
          value={promoCode}
          onChangeText={setPromoCode}
          autoCapitalize="characters"
        />
        <TouchableOpacity
          style={[s.promoBtn, promoApplied && s.promoBtnApplied]}
          onPress={applyPromo}
          activeOpacity={0.85}
        >
          <Text style={s.promoBtnText}>{promoApplied ? 'Applied' : 'Apply'}</Text>
        </TouchableOpacity>
      </View>
      {promoApplied && (
        <View style={s.promoSuccess}>
          <Icon name="checkmark-circle" size={16} color={Colors.success} />
          <Text style={s.promoSuccessText}>10% discount applied</Text>
        </View>
      )}
    </>
  );

  const renderPaymentStep = () => (
    <>
      <Text style={s.sectionTitle}>Who's paying?</Text>
      <View style={s.toggleRow}>
        <TouchableOpacity
          style={[s.fulfillmentCard, payingFor === 'self' && s.fulfillmentCardActive]}
          onPress={() => setPayingFor('self')}
          activeOpacity={0.7}
        >
          <View
            style={[s.fulfillmentIconWrap, payingFor === 'self' && s.fulfillmentIconWrapActive]}
          >
            <Icon
              name="person-outline"
              size={24}
              color={payingFor === 'self' ? SemanticColors.eat : Colors.textTertiary}
            />
          </View>
          <Text style={s.fulfillmentTitle}>For Myself</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.fulfillmentCard, payingFor === 'someone' && s.fulfillmentCardActive]}
          onPress={() => setPayingFor('someone')}
          activeOpacity={0.7}
        >
          <View
            style={[s.fulfillmentIconWrap, payingFor === 'someone' && s.fulfillmentIconWrapActive]}
          >
            <Icon
              name="people-outline"
              size={24}
              color={payingFor === 'someone' ? SemanticColors.eat : Colors.textTertiary}
            />
          </View>
          <Text style={s.fulfillmentTitle}>For Someone Else</Text>
        </TouchableOpacity>
      </View>

      {payingFor === 'someone' && (
        <View style={s.phoneInputWrap}>
          <Text style={s.phonePrefix}>+263</Text>
          <TextInput
            style={s.phoneInput}
            placeholder="77 123 4567"
            placeholderTextColor={Colors.textTertiary}
            keyboardType="phone-pad"
            value={recipientPhone}
            onChangeText={setRecipientPhone}
          />
        </View>
      )}

      <Text style={[s.sectionTitle, { marginTop: Spacing.xl }]}>Payment Method</Text>
      <CheckoutPaymentMethods
        methods={PAYMENT_METHODS}
        selected={selectedPayment}
        onSelect={setSelectedPayment}
        accent={accent}
      />

      {needsDietaryAck && (
        <TouchableOpacity
          style={[s.dietaryCard, dietaryAcknowledged && s.dietaryCardActive]}
          onPress={() => setDietaryAcknowledged((v) => !v)}
          activeOpacity={0.85}
        >
          <View style={[s.checkboxOuter, dietaryAcknowledged && s.checkboxOuterActive]}>
            {dietaryAcknowledged && <Icon name="checkmark" size={14} color={Colors.white} />}
          </View>
          <View style={s.dietaryContent}>
            <Text style={s.dietaryTitle}>Dietary Information Confirmed</Text>
            <Text style={s.dietaryDesc}>
              I confirm the dietary preferences for my order items were communicated correctly.
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </>
  );

  const renderReviewStep = () => {
    const addr = ADDRESSES.find((a) => a.id === selectedAddress);
    const time = currentTimes.find((t) => t.id === selectedTime);
    const pm = PAYMENT_METHODS.find((p) => p.id === selectedPayment);
    const fulfillmentLabel = fulfillmentMode === 'delivery' ? 'Delivery' : 'Pickup';
    const fulfillmentIcon =
      fulfillmentMode === 'delivery' ? 'bicycle-outline' : 'storefront-outline';
    const locationLabel = fulfillmentMode === 'delivery' ? addr?.address : RESTAURANT_ADDRESS;

    return (
      <>
        <Text style={s.sectionTitle}>Order Summary</Text>
        <View style={s.reviewCard}>
          <View style={s.reviewRow}>
            <View style={s.reviewIconWrap}>
              <Icon name={fulfillmentIcon} size={16} color={SemanticColors.eat} />
            </View>
            <View style={s.reviewContent}>
              <Text style={s.reviewLabel}>Fulfillment</Text>
              <Text style={s.reviewValue}>{fulfillmentLabel}</Text>
            </View>
          </View>
          <View style={s.reviewDivider} />
          <View style={s.reviewRow}>
            <View style={s.reviewIconWrap}>
              <Icon name="location-outline" size={16} color={SemanticColors.eat} />
            </View>
            <View style={s.reviewContent}>
              <Text style={s.reviewLabel}>
                {fulfillmentMode === 'delivery' ? 'Delivery Address' : 'Pickup Location'}
              </Text>
              <Text style={s.reviewValue}>{locationLabel}</Text>
            </View>
          </View>
          <View style={s.reviewDivider} />
          <View style={s.reviewRow}>
            <View style={s.reviewIconWrap}>
              <Icon name="time-outline" size={16} color={SemanticColors.eat} />
            </View>
            <View style={s.reviewContent}>
              <Text style={s.reviewLabel}>
                {fulfillmentMode === 'delivery' ? 'Estimated Delivery' : 'Pickup Time'}
              </Text>
              <Text style={s.reviewValue}>
                {time?.label} ({time?.detail})
              </Text>
            </View>
          </View>
          <View style={s.reviewDivider} />
          <View style={s.reviewRow}>
            <View style={s.reviewIconWrap}>
              <Icon name={pm?.icon ?? 'card-outline'} size={16} color={SemanticColors.eat} />
            </View>
            <View style={s.reviewContent}>
              <Text style={s.reviewLabel}>Payment Method</Text>
              <Text style={s.reviewValue}>{pm?.label}</Text>
            </View>
          </View>
          <View style={s.reviewDivider} />
          <View style={s.reviewRow}>
            <View style={s.reviewIconWrap}>
              <Icon
                name={payingFor === 'self' ? 'person-outline' : 'people-outline'}
                size={16}
                color={SemanticColors.eat}
              />
            </View>
            <View style={s.reviewContent}>
              <Text style={s.reviewLabel}>Paying for</Text>
              <Text style={s.reviewValue}>{payingFor === 'self' ? 'Self' : displayPhone}</Text>
            </View>
          </View>
        </View>

        <Text style={[s.sectionTitle, { marginTop: Spacing.xl }]}>Items</Text>
        <View style={s.reviewCard}>
          {eatItems.map((item: any, idx: number) => (
            <View key={item.id ?? idx} style={s.itemRow}>
              <View style={s.itemRowLeft}>
                <View style={s.itemQtyBadge}>
                  <Text style={s.itemQty}>{item.qty ?? 1}x</Text>
                </View>
                <Text style={s.itemName}>{item.name ?? 'Item'}</Text>
              </View>
              <Text style={s.itemPrice}>
                ${((item.price?.usd ?? 0) * (item.qty ?? 1)).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>

        <Text style={[s.sectionTitle, { marginTop: Spacing.xl }]}>Pricing</Text>
        <View style={s.reviewCard}>
          <View style={s.escrowRow}>
            <Text style={s.escrowLabel}>Subtotal</Text>
            <Text style={s.escrowValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={s.escrowRow}>
            <Text style={s.escrowLabel}>Delivery Fee</Text>
            <Text style={s.escrowValue}>${deliveryFee.toFixed(2)}</Text>
          </View>
          {promoApplied && (
            <View style={s.escrowRow}>
              <Text style={[s.escrowLabel, { color: Colors.success }]}>Discount (10%)</Text>
              <Text style={[s.escrowValue, { color: Colors.success }]}>
                -${discount.toFixed(2)}
              </Text>
            </View>
          )}
          <View style={s.escrowDivider} />
          <View style={s.escrowRow}>
            <Text style={s.escrowTotalLabel}>Total</Text>
            <Text style={s.escrowTotalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        <View style={s.escrowNote}>
          <Icon name="shield-checkmark-outline" size={18} color={Colors.primary} />
          <Text style={s.escrowNoteText}>
            ${total.toFixed(2)} will be held in escrow and released on{' '}
            {fulfillmentMode === 'pickup' ? 'collection' : 'delivery'}.
          </Text>
        </View>
        <View style={s.walletRow}>
          <Icon name="wallet-outline" size={16} color={SemanticColors.eat} />
          <Text style={s.walletText}>
            Wallet balance: ${walletBalance.usd.toFixed(2)} USD
            {walletBalance.usd >= total ? ' · Available' : ' · Insufficient for this order'}
          </Text>
        </View>
      </>
    );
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
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={handleBack} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Checkout</Text>
        <View style={{ width: 44 }} />
      </View>

      <CheckoutSteps steps={STEP_LABELS} current={step} accent={accent.color} />

      <ScrollView
        style={s.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
      >
        {step === 0 && renderDeliveryStep()}
        {step === 1 && renderPaymentStep()}
        {step === 2 && renderReviewStep()}
        <View style={{ height: Spacing.xxl }} />
      </ScrollView>

      <View style={s.bottomBar}>
        <TouchableOpacity
          style={s.nextBtn}
          onPress={step === 2 ? handlePlaceOrder : handleNext}
          activeOpacity={0.85}
        >
          <Text style={s.nextBtnText}>
            {step === 2 ? `Place Order - $${total.toFixed(2)}` : 'Next'}
          </Text>
          {step < 2 && <Icon name="forward" size={16} color={Colors.textInverse} />}
        </TouchableOpacity>
      </View>

      {toast ? (
        <View style={s.toast}>
          <Icon
            name={toast.includes('Invalid') ? 'close-circle' : 'checkmark-circle'}
            size={16}
            color={Colors.white}
          />
          <Text style={s.toastText}>{toast}</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingTop: Spacing.m },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  toggleRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  fulfillmentCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  fulfillmentCardActive: {
    borderColor: SemanticColors.eat,
    backgroundColor: SemanticColors.eatLight,
  },
  fulfillmentIconWrap: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  fulfillmentIconWrapActive: { backgroundColor: Colors.white },
  fulfillmentTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  fulfillmentSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
    textAlign: 'center',
  },
  phoneInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    marginBottom: Spacing.m,
    height: 48,
  },
  phonePrefix: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginRight: Spacing.s,
  },
  phoneInput: { flex: 1, ...Typography.subhead, color: Colors.textPrimary, padding: 0 },
  pickupLocationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 2,
    borderColor: SemanticColors.eat,
  },
  pickupIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  optionCardActive: { backgroundColor: SemanticColors.eatLight, borderColor: SemanticColors.eat },
  optionContent: { flex: 1 },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  radioOuterActive: { borderColor: SemanticColors.eat },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eat,
  },
  pmIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  optionLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  optionDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },

  // Promo
  promoRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.xs },
  promoInput: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    ...Typography.subhead,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 44,
  },
  promoBtn: {
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.l,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  promoBtnApplied: { backgroundColor: Colors.success },
  promoBtnText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
  promoSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  promoSuccessText: { ...Typography.caption1, color: Colors.success, fontWeight: '500' },

  // Review
  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  reviewRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.s },
  reviewIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  reviewContent: { flex: 1 },
  reviewLabel: { ...Typography.caption1, color: Colors.textTertiary },
  reviewValue: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
    marginTop: Spacing.xxxs,
  },
  reviewDivider: { height: 1, backgroundColor: Colors.divider },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  itemRowLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  itemQtyBadge: {
    backgroundColor: SemanticColors.eatLight,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
    marginRight: Spacing.s,
    minWidth: 32,
    alignItems: 'center',
  },
  itemQty: { ...Typography.caption1, fontWeight: '700', color: SemanticColors.eat },
  itemName: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },
  itemPrice: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },

  escrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  escrowTotalLabel: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  escrowTotalValue: { ...Typography.title3, fontWeight: '700', color: Colors.primary },
  escrowDivider: { height: 1, backgroundColor: Colors.divider, marginVertical: Spacing.s },
  escrowLabel: { ...Typography.footnote, color: Colors.textTertiary },
  escrowValue: { ...Typography.subhead, fontWeight: '500', color: Colors.textPrimary },
  escrowNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  escrowNoteText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    flex: 1,
    fontWeight: '600',
  },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  walletText: { ...Typography.caption1, color: Colors.textSecondary },

  dietaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.xl,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  dietaryCardActive: { borderColor: SemanticColors.eat, backgroundColor: SemanticColors.eatLight },
  checkboxOuter: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    borderColor: Colors.textTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOuterActive: { borderColor: SemanticColors.eat, backgroundColor: SemanticColors.eat },
  dietaryContent: { flex: 1 },
  dietaryTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  dietaryDesc: { ...Typography.caption1, color: Colors.textSecondary },

  bottomBar: {
    padding: Spacing.m,
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.l,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    minHeight: 52,
  },
  nextBtnText: { ...Typography.buttonPrimary },
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.textPrimary,
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    gap: Spacing.xs,
    ...Shadow.lg,
  },
  toastText: { ...Typography.footnote, color: Colors.white, fontWeight: '500' },
});

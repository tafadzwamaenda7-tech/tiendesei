import React, { useState, useEffect, useMemo } from 'react';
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
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, ModeIcons } from '../../src/components/Icon';
import { CheckoutSteps } from '../../src/components/checkout/CheckoutSteps';
import { getCheckoutConfig } from '../../src/config/checkoutConfig';
import { useApp } from '../../src/store/AppContext';
import type { Mode } from '../../src/types';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { Toast } from '../../src/components/Toast';

const { steps: STEPS, paymentMethods: PAYMENT_OPTIONS, accent } = getCheckoutConfig('shop');

const SAVED_ADDRESSES = [
  { id: 'home', label: 'Home', address: '123 Main St, Harare', icon: 'home' },
  { id: 'work', label: 'Work', address: '456 High St, Harare', icon: 'briefcase' },
];

const DELIVERY_METHODS = [
  { id: 'standard', label: 'Standard', time: '30-45 min', fee: 2.0 },
  { id: 'express', label: 'Express', time: '15-20 min', fee: 4.5 },
  { id: 'scheduled', label: 'Scheduled', time: 'Pick a time', fee: 1.5 },
];

const SHOP_ADDRESS = '78 Samora Machel Ave, Harare';

const PICKUP_TIME_SLOTS = [
  { id: 'asap', label: 'As Soon as Possible', detail: 'Ready in ~15 min', icon: 'flash-outline' },
  { id: '30min', label: 'In 30 Minutes', detail: '12:30 PM', icon: 'time-outline' },
  { id: '1hr', label: 'In 1 Hour', detail: '1:00 PM', icon: 'time-outline' },
  { id: '2hr', label: 'In 2 Hours', detail: '2:00 PM', icon: 'time-outline' },
  {
    id: 'custom',
    label: 'Choose a Time',
    detail: 'Pick a specific time',
    icon: 'calendar-outline',
  },
];

const SPLIT_PAYER_CONTACTS = [
  { id: 'p1', name: 'Rudo M.', phone: '077 234 5678', amount: 0, avatar: 'RM' },
  { id: 'p2', name: 'Tatenda K.', phone: '078 345 6789', amount: 0, avatar: 'TK' },
];

const MODE_META: Record<Mode, { label: string; color: string }> = {
  ride: { label: 'Ride & Parcel', color: SemanticColors.ride },
  shop: { label: 'Shop & Grocery', color: SemanticColors.shop },
  eat: { label: 'Eat', color: SemanticColors.eat },
  errands: { label: 'Errands', color: SemanticColors.errands },
};

const MODE_FULFILLMENT_OPTIONS: Record<
  Mode,
  { id: string; label: string; desc: string; icon: string }[]
> = {
  shop: [
    {
      id: 'tasker',
      label: 'Assign a Tasker',
      desc: 'A tasker shops and delivers for you',
      icon: 'person-outline',
    },
    {
      id: 'courier',
      label: 'Courier Delivery',
      desc: 'A driver picks up from the shop',
      icon: 'car-outline',
    },
    {
      id: 'pickup',
      label: 'Pick Up Myself',
      desc: 'I will collect it in person',
      icon: 'walk-outline',
    },
  ],
  eat: [
    {
      id: 'delivery',
      label: 'Food Delivery',
      desc: 'Delivered hot to your door',
      icon: 'bicycle-outline',
    },
    {
      id: 'pickup',
      label: 'Pick Up Myself',
      desc: 'Collect from the restaurant',
      icon: 'walk-outline',
    },
  ],
  errands: [
    {
      id: 'tasker',
      label: 'Assign a Tasker',
      desc: 'A tasker runs the errand for you',
      icon: 'person-outline',
    },
  ],
  ride: [
    {
      id: 'courier',
      label: 'Courier Pickup',
      desc: 'A driver picks up the parcel',
      icon: 'car-outline',
    },
    {
      id: 'ride',
      label: 'Hail a Ride',
      desc: 'Match with a nearby driver',
      icon: 'car-outline',
    },
  ],
};

const MODE_FULFILLMENT_DEFAULTS: Record<Mode, string> = {
  shop: 'courier',
  eat: 'delivery',
  errands: 'tasker',
  ride: 'courier',
};

export default function CheckoutScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const {
    cart,
    clearCart,
    placeOrder,
    createOrderEscrow,
    splitOrderPayment,
    walletBalance,
    deductFromWallet,
  } = useApp();

  const [currentStep, setCurrentStep] = useState(0);
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [selectedAddress, setSelectedAddress] = useState('home');
  const [selectedDelivery] = useState('standard');
  const [paymentPayer, setPaymentPayer] = useState<'self' | 'someone'>('self');
  const [recipientContact, setRecipientContact] = useState('');
  const [selectedPayment, setSelectedPayment] = useState('ecocash');
  const [summaryExpanded, setSummaryExpanded] = useState(false);
  const [selectedPickupSlot, setSelectedPickupSlot] = useState('asap');
  const [splitEnabled, setSplitEnabled] = useState(false);
  const [splitPayers, setSplitPayers] = useState(SPLIT_PAYER_CONTACTS);
  const [fulfillments, setFulfillments] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'error' | 'success' } | null>(null);
  const toastTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = React.useCallback((message: string, type: 'error' | 'success' = 'error') => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2500);
  }, []);

  React.useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    },
    []
  );

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price.usd * item.qty, 0),
    [cart]
  );

  const deliveryFee =
    fulfillment === 'delivery'
      ? (DELIVERY_METHODS.find((d) => d.id === selectedDelivery)?.fee ?? 2.0)
      : 0;
  const tax = subtotal * 0.15;
  const discount = 0;
  const total = subtotal + deliveryFee + tax - discount;

  const selectedAddressData = SAVED_ADDRESSES.find((a) => a.id === selectedAddress);
  const selectedDeliveryData = DELIVERY_METHODS.find((d) => d.id === selectedDelivery);
  const selectedPaymentData = PAYMENT_OPTIONS.find((p) => p.id === selectedPayment);

  const cartModes = useMemo(() => Array.from(new Set(cart.map((i) => i.mode))) as Mode[], [cart]);
  const fulfillmentFor = (mode: Mode) => fulfillments[mode] ?? MODE_FULFILLMENT_DEFAULTS[mode];

  const handleNext = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      safeBack();
    }
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    if (walletBalance.usd < total) {
      showToast(
        `Insufficient wallet balance — you have $${walletBalance.usd.toFixed(2)}, order is $${total.toFixed(2)}`
      );
      return;
    }
    const deducted = deductFromWallet({ usd: total, zig: 0 });
    if (!deducted) {
      showToast('Payment failed — try again');
      return;
    }
    const orderId = placeOrder({
      items: [...cart],
      subtotal,
      deliveryFee,
      tax,
      total,
      paymentMethod: selectedPaymentData?.label ?? 'EcoCash',
      deliveryAddress:
        fulfillment === 'pickup' ? SHOP_ADDRESS : (selectedAddressData?.address ?? ''),
      fulfillmentMode: fulfillment,
      fulfillments: cartModes.reduce((acc, m) => ({ ...acc, [m]: fulfillmentFor(m) }), {}),
    });
    const escrow = createOrderEscrow(
      orderId,
      'shop',
      {
        payeeId: 'shop',
        payeeName: cart[0]?.vendor || 'Shop',
        role: 'shop',
        amount: subtotal,
      },
      total
    );
    if (escrow && splitEnabled) {
      const splits = splitPayers
        .filter((p) => p.amount > 0)
        .map((p) => ({ payeeId: p.id, payeeName: p.name, amount: p.amount }));
      if (splits.length > 0) {
        splitOrderPayment(orderId, splits);
      }
    }
    clearCart();
    router.replace('/receipt');
  };

  const renderFulfillmentStep = () => {
    const options = [
      {
        id: 'pickup',
        label: 'In-Person Pickup',
        desc: 'Pick up at the shop yourself',
        icon: 'walk-outline',
      },
      {
        id: 'delivery',
        label: 'Delivery',
        desc: 'Get it delivered to your address via Ride Mode',
        icon: 'car-outline',
      },
    ];
    return (
      <>
        <View style={s.section}>
          <Text style={s.sectionTitle}>How will you receive your order?</Text>
          {options.map((opt) => {
            const isActive = fulfillment === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[s.optionCard, isActive && s.optionCardActive]}
                onPress={() => setFulfillment(opt.id as 'pickup' | 'delivery')}
                activeOpacity={0.7}
              >
                <View style={[s.optionIconCircle, isActive && s.optionIconCircleActive]}>
                  <Icon
                    name={opt.icon}
                    size={18}
                    color={isActive ? Colors.white : Colors.primary}
                  />
                </View>
                <View style={s.optionInfo}>
                  <Text style={s.optionLabel}>{opt.label}</Text>
                  <Text style={s.optionDetail}>{opt.desc}</Text>
                </View>
                <View style={[s.radioOuter, isActive && s.radioOuterActive]}>
                  {isActive && <View style={s.radioInner} />}
                </View>
              </TouchableOpacity>
            );
          })}

          {fulfillment === 'delivery' && (
            <View style={s.infoCard}>
              <Text style={s.infoCardTitle}>Delivery Options</Text>
              {DELIVERY_METHODS.map((method) => (
                <View key={method.id} style={s.deliveryMethodRow}>
                  <View style={s.deliveryMethodInfo}>
                    <Text style={s.deliveryMethodLabel}>{method.label}</Text>
                    <Text style={s.deliveryMethodTime}>{method.time}</Text>
                  </View>
                  <Text style={s.deliveryMethodFee}>${method.fee.toFixed(2)}</Text>
                </View>
              ))}
              <View style={s.infoNote}>
                <Icon name="information-circle" size={14} color={Colors.textTertiary} />
                <Text style={s.infoNoteText}>
                  Free returns within 30 days. Full refund if item is unopened and in original
                  packaging.
                </Text>
              </View>
            </View>
          )}

          {fulfillment === 'pickup' && (
            <View style={s.infoCard}>
              <View style={s.infoNote}>
                <Icon name="checkmark-circle" size={14} color={Colors.success} />
                <Text style={s.infoNoteText}>
                  Free in-store pickup. Ready in 15 minutes. Bring your order confirmation QR code.
                </Text>
              </View>
              <View style={s.infoNote}>
                <Icon name="refresh-circle" size={14} color={Colors.info} />
                <Text style={s.infoNoteText}>
                  30-day return policy. Full refund for unopened items. Exchanges accepted in-store.
                </Text>
              </View>
            </View>
          )}
        </View>

        {cartModes.length > 1 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Assign Fulfillment</Text>
            <Text style={s.assignSubtitle}>
              Your cart spans multiple services — assign who fulfils each part of this order.
            </Text>
            {cartModes.map((mode) => (
              <View key={mode} style={s.modeFulfillCard}>
                <View style={s.modeFulfillHeader}>
                  <View style={[s.modeIconCircle, { backgroundColor: MODE_META[mode].color }]}>
                    <Icon
                      name={ModeIcons[mode].name}
                      size={16}
                      color={Colors.white}
                      family={ModeIcons[mode].family}
                    />
                  </View>
                  <Text style={s.modeFulfillLabel}>{MODE_META[mode].label}</Text>
                </View>
                {MODE_FULFILLMENT_OPTIONS[mode].map((opt) => {
                  const isActive = fulfillmentFor(mode) === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      style={[s.assignOption, isActive && s.assignOptionActive]}
                      onPress={() => setFulfillments((prev) => ({ ...prev, [mode]: opt.id }))}
                      activeOpacity={0.7}
                    >
                      <Icon
                        name={opt.icon}
                        size={16}
                        color={isActive ? MODE_META[mode].color : Colors.textSecondary}
                      />
                      <View style={s.assignOptionInfo}>
                        <Text style={[s.assignOptionLabel, isActive && s.assignOptionLabelActive]}>
                          {opt.label}
                        </Text>
                        <Text style={s.assignOptionDesc}>{opt.desc}</Text>
                      </View>
                      <View
                        style={[
                          s.assignRadio,
                          isActive && s.assignRadioActive,
                          isActive && { borderColor: MODE_META[mode].color },
                        ]}
                      >
                        {isActive && (
                          <View
                            style={[s.assignRadioDot, { backgroundColor: MODE_META[mode].color }]}
                          />
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        )}
      </>
    );
  };

  const renderAddressStep = () => {
    if (fulfillment === 'pickup') {
      return (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Pickup Location</Text>
          <View style={[s.optionCard, s.optionCardReadonly]}>
            <View style={[s.optionIconCircle, s.optionIconCircleActive]}>
              <Icon name="lock-closed" size={18} color={Colors.white} />
            </View>
            <View style={s.optionInfo}>
              <Text style={s.optionLabel}>Shop Address</Text>
              <Text style={s.optionDetail}>{SHOP_ADDRESS}</Text>
            </View>
          </View>

          <Text style={[s.sectionTitle, { marginTop: Spacing.l }]}>When will you pick up?</Text>
          {PICKUP_TIME_SLOTS.map((slot) => {
            const isActive = selectedPickupSlot === slot.id;
            return (
              <TouchableOpacity
                key={slot.id}
                style={[s.optionCard, isActive && s.optionCardActive]}
                onPress={() => setSelectedPickupSlot(slot.id)}
                activeOpacity={0.7}
              >
                <View style={[s.optionIconCircle, isActive && s.optionIconCircleActive]}>
                  <Icon
                    name={slot.icon}
                    size={18}
                    color={isActive ? Colors.white : Colors.primary}
                  />
                </View>
                <View style={s.optionInfo}>
                  <Text style={s.optionLabel}>{slot.label}</Text>
                  <Text style={s.optionDetail}>{slot.detail}</Text>
                </View>
                <View style={[s.radioOuter, isActive && s.radioOuterActive]}>
                  {isActive && <View style={s.radioInner} />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      );
    }
    return (
      <View style={s.section}>
        <Text style={s.sectionTitle}>Delivery Address</Text>
        {SAVED_ADDRESSES.map((addr) => {
          const isActive = selectedAddress === addr.id;
          return (
            <TouchableOpacity
              key={addr.id}
              style={[s.optionCard, isActive && s.optionCardActive]}
              onPress={() => setSelectedAddress(addr.id)}
              activeOpacity={0.7}
            >
              <View style={[s.optionIconCircle, isActive && s.optionIconCircleActive]}>
                <Icon name={addr.icon} size={18} color={isActive ? Colors.white : Colors.primary} />
              </View>
              <View style={s.optionInfo}>
                <Text style={s.optionLabel}>{addr.label}</Text>
                <Text style={s.optionDetail}>{addr.address}</Text>
              </View>
              <View style={[s.radioOuter, isActive && s.radioOuterActive]}>
                {isActive && <View style={s.radioInner} />}
              </View>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity style={s.addButton} activeOpacity={0.7}>
          <Icon name="add" size={18} color={Colors.primary} />
          <Text style={s.addButtonText}>Add New Address</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderPaymentStep = () => (
    <View style={s.section}>
      <Text style={s.sectionTitle}>Who is paying?</Text>
      <View style={s.payerRow}>
        {(
          [
            { id: 'self', label: 'Self', icon: 'person-outline' },
            { id: 'someone', label: 'Someone Else', icon: 'people-outline' },
          ] as const
        ).map((payer) => {
          const isActive = paymentPayer === payer.id;
          return (
            <TouchableOpacity
              key={payer.id}
              style={[s.payerCard, isActive && s.payerCardActive]}
              onPress={() => setPaymentPayer(payer.id)}
              activeOpacity={0.7}
            >
              <View style={[s.payerIconCircle, isActive && s.payerIconCircleActive]}>
                <Icon
                  name={payer.icon}
                  size={20}
                  color={isActive ? Colors.white : Colors.primary}
                />
              </View>
              <Text style={[s.payerLabel, isActive && s.payerLabelActive]}>{payer.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {paymentPayer === 'someone' && (
        <View style={s.recipientInputWrapper}>
          <TextInput
            style={s.recipientInput}
            placeholder="Recipient phone number or email"
            placeholderTextColor={Colors.textTertiary}
            value={recipientContact}
            onChangeText={setRecipientContact}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      )}

      <View style={s.splitHeader}>
        <View style={s.splitHeaderLeft}>
          <Icon name="people-outline" size={18} color={Colors.primary} />
          <Text style={[s.sectionTitle, { marginBottom: 0 }]}>Split Payment</Text>
        </View>
        <TouchableOpacity
          style={[s.splitToggle, splitEnabled && s.splitToggleActive]}
          onPress={() => setSplitEnabled(!splitEnabled)}
          activeOpacity={0.7}
        >
          <View style={[s.splitToggleDot, splitEnabled && s.splitToggleDotActive]} />
        </TouchableOpacity>
      </View>
      <Text style={s.splitSubtitle}>Split the bill with friends or family</Text>

      {splitEnabled && (
        <View style={s.splitPayersCard}>
          {splitPayers.map((payer, i) => (
            <React.Fragment key={payer.id}>
              {i > 0 && <View style={s.splitPayerDivider} />}
              <View style={s.splitPayerRow}>
                <View style={s.splitPayerAvatar}>
                  <Text style={s.splitPayerInitials}>{payer.avatar}</Text>
                </View>
                <View style={s.splitPayerInfo}>
                  <Text style={s.splitPayerName}>{payer.name}</Text>
                  <Text style={s.splitPayerPhone}>{payer.phone}</Text>
                </View>
                <View style={s.splitPayerAmountWrapper}>
                  <Text style={s.splitPayerAmountLabel}>Amount</Text>
                  <TextInput
                    style={s.splitPayerAmountInput}
                    placeholder="$0.00"
                    placeholderTextColor={Colors.textTertiary}
                    value={payer.amount > 0 ? `$${payer.amount.toFixed(2)}` : ''}
                    onChangeText={(text) => {
                      const num = parseFloat(text.replace('$', '')) || 0;
                      setSplitPayers((prev) =>
                        prev.map((p) => (p.id === payer.id ? { ...p, amount: num } : p))
                      );
                    }}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </React.Fragment>
          ))}
          <View style={s.splitPayerDivider} />
          <View style={s.splitSummaryRow}>
            <Text style={s.splitSummaryLabel}>Your Share</Text>
            <Text style={s.splitSummaryValue}>
              ${(total - splitPayers.reduce((sum, p) => sum + p.amount, 0)).toFixed(2)}
            </Text>
          </View>
          <View style={s.splitSummaryRow}>
            <Text style={s.splitSummaryLabel}>Split Total</Text>
            <Text style={s.splitSummaryValue}>
              ${splitPayers.reduce((sum, p) => sum + p.amount, 0).toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      <Text style={[s.sectionTitle, { marginTop: Spacing.l }]}>Payment Method</Text>
      {PAYMENT_OPTIONS.map((pm) => {
        const isActive = selectedPayment === pm.id;
        return (
          <TouchableOpacity
            key={pm.id}
            style={[s.optionCard, isActive && s.optionCardActive]}
            onPress={() => setSelectedPayment(pm.id)}
            activeOpacity={0.7}
          >
            <View style={[s.optionIconCircle, isActive && s.optionIconCircleActive]}>
              <Icon name={pm.icon} size={18} color={isActive ? Colors.white : Colors.primary} />
            </View>
            <View style={s.optionInfo}>
              <Text style={s.optionLabel}>{pm.label}</Text>
              <Text style={s.optionDetail}>{pm.detail}</Text>
            </View>
            {isActive && <Icon name="checkmark-circle" size={20} color={Colors.primary} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderReviewStep = () => (
    <View style={s.section}>
      <Text style={s.sectionTitle}>Order Summary</Text>

      <TouchableOpacity
        style={s.summaryToggle}
        onPress={() => setSummaryExpanded(!summaryExpanded)}
        activeOpacity={0.7}
      >
        <View style={s.summaryToggleLeft}>
          <Text style={s.summaryToggleTitle}>
            {cart.length} item{cart.length !== 1 ? 's' : ''} in cart
          </Text>
        </View>
        <Icon
          name={summaryExpanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={Colors.textSecondary}
        />
      </TouchableOpacity>

      {summaryExpanded && (
        <View style={s.expandedSummary}>
          {cart.map((item) => (
            <View key={item.id + (item.variant || '')} style={s.orderItem}>
              <View style={s.orderItemInfo}>
                <Text style={s.orderItemName} numberOfLines={1}>
                  {item.name}
                  {item.variant ? ` (${item.variant})` : ''}
                </Text>
                <Text style={s.orderItemDetail}>
                  {item.vendor} — Qty {item.qty}
                </Text>
              </View>
              <Text style={s.orderItemPrice}>${(item.price.usd * item.qty).toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={s.reviewCard}>
        <View style={s.reviewRow}>
          <Icon
            name={fulfillment === 'pickup' ? 'walk-outline' : 'car-outline'}
            size={16}
            color={Colors.primary}
          />
          <View style={s.reviewInfo}>
            <Text style={s.reviewLabel}>
              {fulfillment === 'pickup' ? 'In-Person Pickup' : 'Delivery'}
            </Text>
            <Text style={s.reviewValue}>
              {fulfillment === 'pickup' ? SHOP_ADDRESS : 'Via Ride Mode'}
            </Text>
          </View>
        </View>
        {fulfillment === 'delivery' && (
          <>
            <View style={s.reviewDivider} />
            <View style={s.reviewRow}>
              <Icon name="location" size={16} color={Colors.primary} />
              <View style={s.reviewInfo}>
                <Text style={s.reviewLabel}>Delivery Address</Text>
                <Text style={s.reviewValue}>{selectedAddressData?.address}</Text>
              </View>
            </View>
            <View style={s.reviewDivider} />
            <View style={s.reviewRow}>
              <Icon name="time" size={16} color={Colors.primary} />
              <View style={s.reviewInfo}>
                <Text style={s.reviewLabel}>Delivery Time</Text>
                <Text style={s.reviewValue}>
                  {selectedDeliveryData?.label} — {selectedDeliveryData?.time}
                </Text>
              </View>
            </View>
          </>
        )}
        <View style={s.reviewDivider} />
        <View style={s.reviewRow}>
          <Icon name="card" size={16} color={Colors.primary} />
          <View style={s.reviewInfo}>
            <Text style={s.reviewLabel}>Payment Method</Text>
            <Text style={s.reviewValue}>{selectedPaymentData?.label}</Text>
          </View>
        </View>
        <View style={s.reviewDivider} />
        <View style={s.reviewRow}>
          <Icon
            name={paymentPayer === 'self' ? 'person-outline' : 'people-outline'}
            size={16}
            color={Colors.primary}
          />
          <View style={s.reviewInfo}>
            <Text style={s.reviewLabel}>Paying For</Text>
            <Text style={s.reviewValue}>
              {paymentPayer === 'self'
                ? 'Paying for self'
                : `Paying for ${recipientContact || 'recipient'}`}
            </Text>
          </View>
        </View>
      </View>

      {cartModes.length > 1 && (
        <View style={s.reviewCard}>
          <Text style={s.assignReviewTitle}>Fulfillment Assignment</Text>
          {cartModes.map((mode, i) => (
            <React.Fragment key={mode}>
              {i > 0 && <View style={s.reviewDivider} />}
              <View style={s.reviewRow}>
                <View style={[s.assignModeIcon, { backgroundColor: MODE_META[mode].color }]}>
                  <Icon
                    name={ModeIcons[mode].name}
                    size={14}
                    color={Colors.white}
                    family={ModeIcons[mode].family}
                  />
                </View>
                <View style={s.reviewInfo}>
                  <Text style={s.reviewLabel}>{MODE_META[mode].label}</Text>
                  <Text style={s.reviewValue}>
                    {MODE_FULFILLMENT_OPTIONS[mode].find((o) => o.id === fulfillmentFor(mode))
                      ?.label ?? '—'}
                  </Text>
                </View>
              </View>
            </React.Fragment>
          ))}
        </View>
      )}

      <View style={s.priceCard}>
        <View style={s.priceRow}>
          <Text style={s.priceLabel}>Subtotal</Text>
          <Text style={s.priceValue}>${subtotal.toFixed(2)}</Text>
        </View>
        <View style={s.priceRow}>
          <Text style={s.priceLabel}>Delivery</Text>
          <Text style={s.priceValue}>
            {fulfillment === 'pickup' ? '$0.00' : `$${deliveryFee.toFixed(2)}`}
          </Text>
        </View>
        <View style={s.priceRow}>
          <Text style={s.priceLabel}>Tax (15%)</Text>
          <Text style={s.priceValue}>${tax.toFixed(2)}</Text>
        </View>
        {discount > 0 && (
          <View style={s.priceRow}>
            <Text style={s.priceLabel}>Discount</Text>
            <Text style={s.priceDiscountValue}>-${discount.toFixed(2)}</Text>
          </View>
        )}
        <View style={s.priceDivider} />
        <View style={s.priceRow}>
          <Text style={s.totalLabel}>Grand Total</Text>
          <Text style={s.totalValue}>${total.toFixed(2)}</Text>
        </View>
        <View style={s.walletRow}>
          <Icon
            name="wallet"
            size={14}
            color={walletBalance.usd >= total ? Colors.success : Colors.error}
          />
          <Text
            style={[
              s.walletText,
              { color: walletBalance.usd >= total ? Colors.success : Colors.error },
            ]}
          >
            Wallet balance: ${walletBalance.usd.toFixed(2)} ·{' '}
            {walletBalance.usd >= total ? 'Available' : 'Insufficient for this order'}
          </Text>
        </View>
      </View>

      <Text style={[s.sectionTitle, { marginTop: Spacing.l }]}>Escrow Breakdown</Text>
      <View style={s.escrowCard}>
        <View style={s.escrowHeader}>
          <Icon name="shield-checkmark" size={18} color={Colors.success} />
          <Text style={s.escrowHeaderTitle}>Funds are held in escrow</Text>
        </View>
        <View style={s.escrowDivider} />
        <View style={s.escrowRow}>
          <View style={s.escrowLeft}>
            <View style={[s.escrowDot, { backgroundColor: Colors.primary }]} />
            <Text style={s.escrowLabel}>You Pay</Text>
          </View>
          <Text style={s.escrowValue}>${total.toFixed(2)}</Text>
        </View>
        <View style={s.escrowRow}>
          <View style={s.escrowLeft}>
            <View style={[s.escrowDot, { backgroundColor: Colors.success }]} />
            <Text style={s.escrowLabel}>Shop Receives</Text>
          </View>
          <Text style={s.escrowValue}>${subtotal.toFixed(2)}</Text>
        </View>
        {fulfillment === 'delivery' && (
          <View style={s.escrowRow}>
            <View style={s.escrowLeft}>
              <View style={[s.escrowDot, { backgroundColor: Colors.info }]} />
              <Text style={s.escrowLabel}>Delivery Fee</Text>
            </View>
            <Text style={s.escrowValue}>${deliveryFee.toFixed(2)}</Text>
          </View>
        )}
        <View style={s.escrowRow}>
          <View style={s.escrowLeft}>
            <View style={[s.escrowDot, { backgroundColor: Colors.textTertiary }]} />
            <Text style={s.escrowLabel}>Platform Commission</Text>
          </View>
          <Text style={s.escrowValue}>${(subtotal * 0.08).toFixed(2)}</Text>
        </View>
        {fulfillment === 'delivery' && (
          <View style={s.escrowNote}>
            <Icon name="information-circle" size={14} color={Colors.textTertiary} />
            <Text style={s.escrowNoteText}>
              Delivery fee is paid to the Tasker/Driver separately by the platform after delivery
              confirmation.
            </Text>
          </View>
        )}
        <View style={s.escrowDivider} />
        <View style={s.escrowRow}>
          <Text style={s.escrowTotalLabel}>Escrow Total</Text>
          <Text style={s.escrowTotalValue}>${total.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderFulfillmentStep();
      case 1:
        return renderAddressStep();
      case 2:
        return renderPaymentStep();
      case 3:
        return renderReviewStep();
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader width="30%" height={24} style={{ marginLeft: 12 }} />
          </View>
          <SkeletonLoader height={44} style={{ marginTop: 16, borderRadius: 8 }} />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonLoader key={i} height={64} style={{ marginTop: 8, borderRadius: 8 }} />
          ))}
          <SkeletonLoader height={200} style={{ marginTop: 16, borderRadius: 8 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={handleBack} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Checkout</Text>
          <View style={s.headerSpacer} />
        </View>

        <CheckoutSteps steps={STEPS} current={currentStep} accent={accent.color} />

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderStepContent()}
          <View style={{ height: 140 }} />
        </ScrollView>

        <View style={s.bottomBar}>
          <TouchableOpacity
            style={[s.nextBtn, currentStep === 3 && s.nextBtnPlaceOrder]}
            onPress={currentStep === 3 ? handlePlaceOrder : handleNext}
            activeOpacity={0.85}
          >
            {currentStep === 3 && <Icon name="shield-checkmark" size={18} color={Colors.white} />}
            <Text style={s.nextBtnText}>
              {currentStep === 3 ? `Place Order — $${total.toFixed(2)}` : 'Continue'}
            </Text>
          </TouchableOpacity>
          <View style={s.trustRow}>
            <Icon name="shield-checkmark" size={14} color={Colors.success} />
            <Text style={s.trustText}>Secured by Tiendesei Escrow</Text>
          </View>
        </View>
        <Toast
          message={toast?.message ?? ''}
          visible={!!toast}
          onHide={() => setToast(null)}
          type={toast?.type}
        />
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.title3,
  },
  headerSpacer: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    marginBottom: Spacing.m,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  optionCardActive: {
    backgroundColor: Colors.primarySurface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  optionCardReadonly: {
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  optionIconCircle: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xxl,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  optionIconCircleActive: {
    backgroundColor: Colors.primary,
  },
  optionInfo: {
    flex: 1,
  },
  optionLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  optionDetail: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.s,
    gap: Spacing.s,
  },
  addButtonText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },
  payerRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  payerCard: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  payerCardActive: {
    backgroundColor: Colors.primarySurface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  payerIconCircle: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xxl,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  payerIconCircleActive: {
    backgroundColor: Colors.primary,
  },
  payerLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  payerLabelActive: {
    color: Colors.primary,
  },
  recipientInputWrapper: {
    marginTop: Spacing.s,
  },
  recipientInput: {
    ...Typography.subhead,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    color: Colors.textPrimary,
    ...Shadow.xs,
  },
  summaryToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    ...Shadow.xs,
  },
  summaryToggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  summaryToggleTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  expandedSummary: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.xxs,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  orderItemInfo: {
    flex: 1,
    marginRight: Spacing.m,
  },
  orderItemName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  orderItemDetail: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  orderItemPrice: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
    ...Shadow.xs,
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  reviewInfo: {
    marginLeft: Spacing.m,
    flex: 1,
  },
  reviewLabel: {
    ...Typography.caption1,
  },
  reviewValue: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
    marginTop: Spacing.xxxs,
  },
  reviewDivider: {
    height: 1,
    backgroundColor: Colors.divider,
  },
  priceCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
    ...Shadow.xs,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  priceLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  priceValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  priceDiscountValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.success,
  },
  priceDivider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.s,
  },
  totalLabel: {
    ...Typography.headline,
  },
  totalValue: {
    ...Typography.title2,
    color: Colors.primary,
  },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  walletText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  bottomBar: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.xl,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  nextBtn: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    minHeight: 52,
  },
  nextBtnPlaceOrder: {
    backgroundColor: Colors.success,
  },
  nextBtnText: {
    ...Typography.buttonPrimary,
  },
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.s,
    gap: Spacing.xs,
  },
  trustText: {
    ...Typography.caption1,
    color: Colors.success,
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.s,
  },
  infoCardTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.s,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  infoNoteText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    flex: 1,
    lineHeight: 18,
  },
  escrowCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  escrowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  escrowHeaderTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.success,
  },
  escrowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.s,
  },
  escrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xxs,
  },
  escrowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  escrowDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.xs,
  },
  escrowLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  escrowValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  escrowTotalLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  escrowTotalValue: {
    ...Typography.title2,
    color: Colors.primary,
  },
  escrowNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.xs,
    marginTop: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  escrowNoteText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    flex: 1,
    lineHeight: 18,
  },
  splitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.l,
  },
  splitHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  splitToggle: {
    width: 48,
    height: 28,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  splitToggleActive: {
    backgroundColor: Colors.primary,
  },
  splitToggleDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.white,
    alignSelf: 'flex-start',
  },
  splitToggleDotActive: {
    alignSelf: 'flex-end',
  },
  splitSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    marginBottom: Spacing.s,
  },
  splitPayersCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  splitPayerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.s,
  },
  splitPayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  splitPayerAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xxl,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitPayerInitials: {
    ...Typography.caption1,
    color: Colors.white,
    fontWeight: '700',
  },
  splitPayerInfo: {
    flex: 1,
  },
  splitPayerName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  splitPayerPhone: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  splitPayerAmountWrapper: {
    alignItems: 'flex-end',
  },
  splitPayerAmountLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxs,
  },
  splitPayerAmountInput: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
    minWidth: 80,
    textAlign: 'right',
  },
  splitSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xxs,
  },
  splitSummaryLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  splitSummaryValue: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  deliveryMethodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  deliveryMethodInfo: {
    flex: 1,
  },
  deliveryMethodLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  deliveryMethodTime: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  deliveryMethodFee: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.primary,
  },
  assignSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
    marginTop: -Spacing.s,
  },
  modeFulfillCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.xs,
  },
  modeFulfillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  modeIconCircle: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeFulfillLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  assignOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.ms,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  assignOptionActive: {},
  assignOptionInfo: {
    flex: 1,
  },
  assignOptionLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  assignOptionLabelActive: {
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  assignOptionDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  assignRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assignRadioActive: {
    borderColor: Colors.primary,
  },
  assignRadioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  assignReviewTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  assignModeIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -Spacing.xs,
  },
});

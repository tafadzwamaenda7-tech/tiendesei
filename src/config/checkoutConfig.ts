import { SemanticColors } from '../theme/colors';

export type CheckoutMode = 'shop' | 'eat' | 'errands' | 'grocery';

export interface CheckoutPaymentMethod {
  id: string;
  label: string;
  icon: string;
  detail: string;
}

export interface CheckoutAccent {
  color: string;
  light: string;
}

export const CHECKOUT_STEPS: Record<CheckoutMode, string[]> = {
  shop: ['Pickup/Delivery', 'Address', 'Payment', 'Review'],
  eat: ['Delivery', 'Payment', 'Confirm'],
  errands: ['Review', 'Payment', 'Escrow', 'Confirm'],
  grocery: ['Delivery Slot', 'Payment', 'Review'],
};

export const CHECKOUT_PAYMENT_METHODS: Record<CheckoutMode, CheckoutPaymentMethod[]> = {
  shop: [
    { id: 'ecocash', label: 'EcoCash', icon: 'phone-portrait', detail: '077 123 4567' },
    { id: 'card', label: 'Visa / Mastercard', icon: 'card', detail: '**** 1234' },
    {
      id: 'joint',
      label: 'Joint Account',
      icon: 'people',
      detail: 'Shared wallet, $234.00 available',
    },
  ],
  eat: [
    {
      id: 'ecocash',
      label: 'EcoCash',
      icon: 'phone-portrait-outline',
      detail: '+263 77 123 4567',
    },
    { id: 'visa', label: 'Visa', icon: 'card-outline', detail: '**** 4242' },
    { id: 'joint', label: 'Joint Account', icon: 'people-outline', detail: 'Joint Savings' },
  ],
  errands: [
    { id: 'ecocash', label: 'EcoCash', icon: 'phone', detail: '+263 77 123 4567' },
    { id: 'visa', label: 'Visa Card', icon: 'card', detail: '**** 4242' },
    { id: 'wallet', label: 'Tiendesei Wallet', icon: 'wallet', detail: 'Instant payment' },
  ],
  grocery: [
    { id: 'ecocash', label: 'EcoCash', icon: 'phone', detail: '+263 77 123 4567' },
    { id: 'visa', label: 'Visa Card', icon: 'card', detail: '**** 4242' },
    { id: 'wallet', label: 'Tiendesei Wallet', icon: 'wallet', detail: 'Instant payment' },
  ],
};

export const CHECKOUT_ACCENTS: Record<CheckoutMode, CheckoutAccent> = {
  shop: { color: SemanticColors.shop, light: SemanticColors.shopLight },
  eat: { color: SemanticColors.eat, light: SemanticColors.eatLight },
  errands: { color: SemanticColors.errands, light: SemanticColors.errandsLight },
  grocery: { color: SemanticColors.grocery, light: SemanticColors.groceryLight },
};

export function getCheckoutConfig(mode: CheckoutMode) {
  return {
    mode,
    steps: CHECKOUT_STEPS[mode],
    paymentMethods: CHECKOUT_PAYMENT_METHODS[mode],
    accent: CHECKOUT_ACCENTS[mode],
  };
}

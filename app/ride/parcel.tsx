import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { haptics } from '../../src/utils/haptics';
import { RoutePoints, StickyBottomBar } from '../../src/components/ride/RideKit';
import {
  VEHICLE_LADDER,
  assignVehicleForWeight,
  estimateWeightFromPhoto,
  quoteInsurance,
  coldChainRequired,
  calculateParcelPrice,
} from '../../src/services/deliveryEngine';
import { calculateParcel } from '../../src/services/parcelAlgorithm';

interface VehicleSuggestion {
  id: string;
  name: string;
  weightRange: string;
  price: number;
  eta: string;
  icon: string;
  color: string;
}

interface WeightTier {
  id: string;
  label: string;
  value: number;
}

const VEHICLE_SUGGESTIONS: VehicleSuggestion[] = VEHICLE_LADDER.map((v) => ({
  id: v.id,
  name: v.name,
  weightRange: v.weightRange,
  price: v.basePriceUsd,
  eta: `${v.etaMinutes} min`,
  icon: v.icon,
  color: v.color,
}));

const WEIGHT_TIERS: WeightTier[] = [
  { id: 'moto', label: 'Up to 15kg', value: 8 },
  { id: 'sedan', label: '15–100kg', value: 50 },
  { id: 'truck_1t', label: '100–1000kg', value: 300 },
  { id: 'truck_5t', label: '1000–5000kg', value: 2500 },
  { id: 'truck_10t', label: '5000–10000kg', value: 7500 },
  { id: 'truck_15t', label: '10–15T', value: 12000 },
  { id: 'truck_30t', label: '15–30T', value: 22000 },
];

const CATEGORIES = [
  { id: 'electronics', label: 'Electronics', icon: 'laptop' },
  { id: 'clothing', label: 'Clothing', icon: 'shirt' },
  { id: 'food', label: 'Food', icon: 'restaurant' },
  { id: 'documents', label: 'Documents', icon: 'document-text' },
  { id: 'other', label: 'Other', icon: 'cube-outline' },
];

const getVehicleForWeight = (w: number): VehicleSuggestion => {
  const v = assignVehicleForWeight(w);
  const found = VEHICLE_SUGGESTIONS.find((s) => s.id === v.id);
  return found ?? VEHICLE_SUGGESTIONS[0];
};

export default function ParcelDeliveryScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { addToCart } = useApp();
  const { pickup, dropoff } = useLocalSearchParams<{
    pickup: string;
    dropoff: string;
    vehicleId: string;
    fare: string;
  }>();

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('electronics');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [fragile, setFragile] = useState(false);
  const [perishable, setPerishable] = useState(false);
  const [signatureRequired, setSignatureRequired] = useState(false);
  const [timeSensitive, setTimeSensitive] = useState(false);
  const [guaranteedHour, setGuaranteedHour] = useState(false);
  const [voucher, setVoucher] = useState('');
  const [dimL, setDimL] = useState('');
  const [dimW, setDimW] = useState('');
  const [dimH, setDimH] = useState('');
  const [parcelWeight, setParcelWeight] = useState('8');

  const weight = parseFloat(parcelWeight) || 0;
  const parcelCalc = useMemo(
    () => calculateParcel({ description: itemName, customWeightKg: weight }),
    [itemName, weight]
  );
  const recommendedVehicle = getVehicleForWeight(parcelCalc.vehicle.maxWeightKg);
  const selectedTierId = recommendedVehicle.id;
  const priceCalc = useMemo(
    () => calculateParcelPrice(parcelCalc.vehicle, parcelCalc.totalWeightKg, 12),
    [parcelCalc]
  );

  const fragileFee = fragile ? 2 : 0;
  const perishableFee = perishable ? 2.5 : 0;
  const signatureFee = signatureRequired ? 1.5 : 0;
  const expressFee = timeSensitive ? 3 : 0;
  const guaranteedFee = guaranteedHour ? 5 : 0;
  const voucherApplied = voucher.trim().toLowerCase() === 'tiende10';
  const voucherDiscount = voucherApplied ? 2 : 0;
  const baseFare = priceCalc.totalUsd;
  const coldChain = coldChainRequired(perishable);
  const declaredValue = Math.max(50, baseFare * 4);
  const insuranceQuote = quoteInsurance(declaredValue);
  const insuranceFee = insuranceQuote.premium;
  const totalFare =
    baseFare +
    fragileFee +
    perishableFee +
    signatureFee +
    expressFee +
    guaranteedFee +
    insuranceFee -
    voucherDiscount;

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={140} height={20} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 36 }} />
        </View>
        <View style={styles.scrollContent}>
          <SkeletonLoader height={100} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={180} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={140} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={100} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={52} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  const canContinue = recipientName.trim().length > 0 && recipientPhone.trim().length > 0;

  const dimVol = (parseFloat(dimL) || 0) * (parseFloat(dimW) || 0) * (parseFloat(dimH) || 0);
  const dimEstimate = dimVol > 0 ? estimateWeightFromPhoto(itemName, category, dimVol) : null;

  const applyDimEstimate = () => {
    if (!dimEstimate) return;
    haptics.selection();
    setParcelWeight(String(Math.max(0.1, dimEstimate.estimatedWeightKg)));
  };

  const handleAddToCart = () => {
    if (!canContinue) return;
    haptics.selection();
    const name = itemName.trim() || 'Parcel';
    addToCart({
      id: `parcel_${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name: `Parcel - ${name}`,
      variant: `${pickup || '123 Main St, Harare'} to ${dropoff || '456 High St, Harare'}`,
      qty: 1,
      price: { usd: Math.round(totalFare * 100) / 100, zig: 0 },
      mode: 'ride',
      vendor: `Parcel - ${recommendedVehicle.name}`,
    });
    router.push('/cart');
  };

  const handleContinue = () => {
    if (!canContinue) return;
    haptics.impact('medium');
    router.push({
      pathname: '/ride/parcel-offer',
      params: {
        pickup: pickup || '123 Main St, Harare',
        dropoff: dropoff || '456 High St, Harare',
        vehicleName: recommendedVehicle.name,
        vehicleId: recommendedVehicle.id,
        weight: String(parcelCalc.totalWeightKg),
        fare: totalFare.toFixed(2),
        insurance: insuranceFee.toFixed(2),
        coldChain: coldChain ? '1' : '0',
        eta: recommendedVehicle.eta,
        volume: String(parcelCalc.volumeCbm),
        item: itemName,
        category,
        recipientName,
        recipientPhone,
        notes: deliveryNotes,
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => safeBack()} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Package Details</Text>
          </View>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Route */}
          <RoutePoints
            pickup={pickup || '123 Main St, Harare'}
            dropoff={dropoff || '456 High St, Harare'}
            style={styles.routeCard}
          />

          {/* What are you sending? */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>What are you sending?</Text>
            <View style={[styles.inputWrap, itemName.trim() && styles.inputWrapFilled]}>
              <Icon name="cube-outline" size={16} color={Colors.textTertiary} />
              <TextInput
                style={styles.input}
                placeholder="e.g. Laptop, documents, groceries"
                placeholderTextColor={Colors.textTertiary}
                value={itemName}
                onChangeText={setItemName}
              />
            </View>
            <Text style={styles.fieldLabel}>Category</Text>
            <View style={styles.catGrid}>
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[styles.catChip, active && styles.catChipActive]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setCategory(cat.id);
                      haptics.selection();
                    }}
                  >
                    <Icon
                      name={cat.icon}
                      size={15}
                      color={active ? SemanticColors.eat : Colors.textTertiary}
                    />
                    <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {itemName.trim().length > 0 && (
              <View style={styles.algCard}>
                <View style={styles.algCardHeader}>
                  <Icon
                    name="calculator"
                    size={14}
                    color={SemanticColors.eat}
                    family="material-community"
                  />
                  <Text style={styles.algCardTitle}>ALGORITHM IN ACTION</Text>
                </View>
                {parcelCalc.steps.map((step, i) => (
                  <View key={i} style={styles.algTraceRow}>
                    <Icon
                      name="check-circle"
                      size={12}
                      color={Colors.success}
                      family="material-community"
                    />
                    <Text style={styles.algTraceText}>{step}</Text>
                  </View>
                ))}
                <View style={styles.algDivider} />
                <View style={styles.algTraceRow}>
                  <Text style={styles.algTraceLabel}>Vehicle</Text>
                  <Text style={styles.algTraceValue}>
                    {parcelCalc.vehicle.name} · {parcelCalc.totalWeightKg}kg
                  </Text>
                </View>
                <View style={styles.algTraceRow}>
                  <Text style={styles.algTraceLabel}>Volume</Text>
                  <Text style={styles.algTraceValue}>
                    {parcelCalc.volumeCbm} CBM {parcelCalc.volumeEstimated ? '(estimated)' : ''}
                  </Text>
                </View>
                <View style={styles.algTraceRow}>
                  <Text style={styles.algTraceLabel}>Delivery fee (incl. surcharges)</Text>
                  <Text style={[styles.algTraceValue, { color: SemanticColors.eat }]}>
                    ${priceCalc.totalUsd.toFixed(2)}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Weight & Vehicle */}
          <View style={styles.card}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionTitle}>Parcel Weight</Text>
              <View style={styles.unitPill}>
                <Text style={styles.unitPillText}>{weight} kg</Text>
              </View>
            </View>
            <Text style={styles.weightHint}>
              Pick a tier — the right vehicle and fare are chosen automatically.
            </Text>

            <View style={styles.weightGrid}>
              {WEIGHT_TIERS.map((tier) => {
                const active = selectedTierId === tier.id;
                const vehicle = VEHICLE_SUGGESTIONS.find((v) => v.id === tier.id)!;
                return (
                  <TouchableOpacity
                    key={tier.id}
                    style={[
                      styles.weightTier,
                      active && {
                        borderColor: vehicle.color,
                        backgroundColor: vehicle.color + '12',
                      },
                    ]}
                    activeOpacity={0.75}
                    onPress={() => {
                      setParcelWeight(String(tier.value));
                      haptics.selection();
                    }}
                  >
                    <Icon
                      name={vehicle.icon}
                      size={18}
                      color={active ? vehicle.color : Colors.textTertiary}
                      family="material-community"
                    />
                    <Text
                      style={[
                        styles.weightTierText,
                        active && { color: vehicle.color, fontWeight: '700' },
                      ]}
                    >
                      {tier.label}
                    </Text>
                    <Text style={[styles.weightTierPrice, active && { color: vehicle.color }]}>
                      ${vehicle.price.toFixed(2)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Recommended vehicle */}
            <View style={[styles.vehicleSuggestion, { borderColor: recommendedVehicle.color }]}>
              <View
                style={[
                  styles.vehicleIconWrap,
                  { backgroundColor: recommendedVehicle.color + '18' },
                ]}
              >
                <Icon
                  name={recommendedVehicle.icon}
                  size={24}
                  color={recommendedVehicle.color}
                  family="material-community"
                />
              </View>
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleName}>{recommendedVehicle.name}</Text>
                <Text style={styles.vehicleRange}>
                  Recommended · {recommendedVehicle.weightRange}
                </Text>
              </View>
              <View style={styles.vehiclePrice}>
                <Text style={styles.vehiclePriceText}>${priceCalc.totalUsd.toFixed(2)}</Text>
                <Text style={styles.vehicleEta}>ETA {recommendedVehicle.eta}</Text>
              </View>
            </View>

            <View style={styles.dimSection}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.fieldLabel}>Package Dimensions (cm)</Text>
                {dimEstimate && (
                  <TouchableOpacity style={styles.estimateBtn} onPress={applyDimEstimate}>
                    <Icon name="scan" size={13} color={Colors.primary} />
                    <Text style={styles.estimateBtnText}>
                      {dimEstimate.estimatedWeightKg.toFixed(1)}kg ·{' '}
                      {Math.round(dimEstimate.confidence * 100)}%
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.dimRow}>
                <View style={styles.dimField}>
                  <TextInput
                    style={styles.dimInput}
                    placeholder="Length"
                    placeholderTextColor={Colors.textTertiary}
                    value={dimL}
                    onChangeText={setDimL}
                    keyboardType="numeric"
                  />
                </View>
                <Text style={styles.dimX}>×</Text>
                <View style={styles.dimField}>
                  <TextInput
                    style={styles.dimInput}
                    placeholder="Width"
                    placeholderTextColor={Colors.textTertiary}
                    value={dimW}
                    onChangeText={setDimW}
                    keyboardType="numeric"
                  />
                </View>
                <Text style={styles.dimX}>×</Text>
                <View style={styles.dimField}>
                  <TextInput
                    style={styles.dimInput}
                    placeholder="Height"
                    placeholderTextColor={Colors.textTertiary}
                    value={dimH}
                    onChangeText={setDimH}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </View>
          </View>

          {/* Recipient */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Recipient Details</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Recipient Name</Text>
              <View style={[styles.inputWrap, recipientName.trim() && styles.inputWrapFilled]}>
                <Icon name="person" size={16} color={Colors.textTertiary} />
                <TextInput
                  style={styles.input}
                  placeholder="Full name"
                  placeholderTextColor={Colors.textTertiary}
                  value={recipientName}
                  onChangeText={setRecipientName}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Recipient Phone</Text>
              <View style={[styles.inputWrap, recipientPhone.trim() && styles.inputWrapFilled]}>
                <Icon name="call" size={16} color={Colors.textTertiary} />
                <TextInput
                  style={styles.input}
                  placeholder="Phone number"
                  placeholderTextColor={Colors.textTertiary}
                  value={recipientPhone}
                  onChangeText={setRecipientPhone}
                  keyboardType="phone-pad"
                />
              </View>
            </View>

            <View style={styles.fieldGroupLast}>
              <Text style={styles.fieldLabel}>Delivery Notes</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="e.g. Leave at reception, call on arrival"
                placeholderTextColor={Colors.textTertiary}
                value={deliveryNotes}
                onChangeText={setDeliveryNotes}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Special handling */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Special Handling</Text>

            <TouchableOpacity
              style={styles.toggleRow}
              activeOpacity={0.7}
              onPress={() => setFragile(!fragile)}
            >
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIconWrap, { backgroundColor: Colors.warningLight }]}>
                  <Icon name="warning" size={16} color={Colors.warning} family="ionicons" />
                </View>
                <View>
                  <Text style={styles.toggleLabel}>Fragile</Text>
                  <Text style={styles.toggleDesc}>Careful handling · +$2.00</Text>
                </View>
              </View>
              <View style={[styles.toggle, fragile && styles.toggleActive]}>
                <View style={[styles.toggleKnob, fragile && styles.toggleKnobActive]} />
              </View>
            </TouchableOpacity>

            <View style={styles.toggleDivider} />

            <TouchableOpacity
              style={styles.toggleRow}
              activeOpacity={0.7}
              onPress={() => setPerishable(!perishable)}
            >
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIconWrap, { backgroundColor: Colors.warningLight }]}>
                  <Icon name="thermometer" size={16} color={Colors.warning} family="ionicons" />
                </View>
                <View>
                  <Text style={styles.toggleLabel}>Perishable</Text>
                  <Text style={styles.toggleDesc}>Cold chain handling · +$2.50</Text>
                </View>
              </View>
              <View style={[styles.toggle, perishable && styles.toggleActive]}>
                <View style={[styles.toggleKnob, perishable && styles.toggleKnobActive]} />
              </View>
            </TouchableOpacity>

            <View style={styles.toggleDivider} />

            <TouchableOpacity
              style={styles.toggleRow}
              activeOpacity={0.7}
              onPress={() => setSignatureRequired(!signatureRequired)}
            >
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIconWrap, { backgroundColor: Colors.infoLight }]}>
                  <Icon name="pencil" size={16} color={Colors.info} family="ionicons" />
                </View>
                <View>
                  <Text style={styles.toggleLabel}>Signature required</Text>
                  <Text style={styles.toggleDesc}>Recipient signs on delivery · +$1.50</Text>
                </View>
              </View>
              <View style={[styles.toggle, signatureRequired && styles.toggleActive]}>
                <View style={[styles.toggleKnob, signatureRequired && styles.toggleKnobActive]} />
              </View>
            </TouchableOpacity>

            <View style={styles.toggleDivider} />

            <TouchableOpacity
              style={styles.toggleRow}
              activeOpacity={0.7}
              onPress={() => setTimeSensitive(!timeSensitive)}
            >
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIconWrap, { backgroundColor: Colors.errorLight }]}>
                  <Icon name="time" size={16} color={Colors.error} family="ionicons" />
                </View>
                <View>
                  <Text style={styles.toggleLabel}>Time sensitive</Text>
                  <Text style={styles.toggleDesc}>Priority dispatch · +$3.00</Text>
                </View>
              </View>
              <View style={[styles.toggle, timeSensitive && styles.toggleActive]}>
                <View style={[styles.toggleKnob, timeSensitive && styles.toggleKnobActive]} />
              </View>
            </TouchableOpacity>

            <View style={styles.toggleDivider} />

            <TouchableOpacity
              style={styles.toggleRow}
              activeOpacity={0.7}
              onPress={() => setGuaranteedHour(!guaranteedHour)}
            >
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIconWrap, { backgroundColor: Colors.successLight }]}>
                  <Icon name="flash" size={16} color={Colors.success} family="ionicons" />
                </View>
                <View>
                  <Text style={styles.toggleLabel}>Guaranteed 1-hour delivery</Text>
                  <Text style={styles.toggleDesc}>Money back if late · +$5.00</Text>
                </View>
              </View>
              <View style={[styles.toggle, guaranteedHour && styles.toggleActive]}>
                <View style={[styles.toggleKnob, guaranteedHour && styles.toggleKnobActive]} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Voucher */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Voucher</Text>
            <View style={[styles.inputWrap, voucher.trim() && styles.inputWrapFilled]}>
              <Icon
                name="ticket"
                size={16}
                color={voucherApplied ? Colors.success : Colors.textTertiary}
              />
              <TextInput
                style={styles.input}
                placeholder="Enter voucher code"
                placeholderTextColor={Colors.textTertiary}
                value={voucher}
                onChangeText={setVoucher}
                autoCapitalize="characters"
              />
              {voucherApplied && (
                <View style={styles.voucherApplied}>
                  <Icon name="checkmark-circle" size={16} color={Colors.success} />
                  <Text style={styles.voucherAppliedText}>-$2.00</Text>
                </View>
              )}
            </View>
            {voucherApplied && (
              <Text style={styles.voucherHint}>Promo TIENDE10 applied · $2.00 off delivery</Text>
            )}
          </View>

          {/* Fare summary */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Fare Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery fee</Text>
              <Text style={styles.summaryValue}>${baseFare.toFixed(2)}</Text>
            </View>
            {fragileFee > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Fragile handling</Text>
                <Text style={styles.summaryValue}>+${fragileFee.toFixed(2)}</Text>
              </View>
            )}
            {perishableFee > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Cold chain</Text>
                <Text style={styles.summaryValue}>+${perishableFee.toFixed(2)}</Text>
              </View>
            )}
            {signatureFee > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Signature</Text>
                <Text style={styles.summaryValue}>+${signatureFee.toFixed(2)}</Text>
              </View>
            )}
            {expressFee > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Express</Text>
                <Text style={styles.summaryValue}>+${expressFee.toFixed(2)}</Text>
              </View>
            )}
            {guaranteedFee > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Guaranteed 1-hour</Text>
                <Text style={styles.summaryValue}>+${guaranteedFee.toFixed(2)}</Text>
              </View>
            )}
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                Insurance ({insuranceQuote.premiumPct}% of ${insuranceQuote.coverageAmount})
              </Text>
              <Text style={styles.summaryValue}>+${insuranceFee.toFixed(2)}</Text>
            </View>
            {coldChain && (
              <View style={styles.coldChainBanner}>
                <Icon name="thermometer" size={14} color={Colors.warning} family="ionicons" />
                <Text style={styles.coldChainText}>
                  Cold chain auto-enabled · thermal bag photo required at pickup
                </Text>
              </View>
            )}
            {voucherDiscount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: Colors.success }]}>
                  Voucher TIENDE10
                </Text>
                <Text style={[styles.summaryValue, { color: Colors.success }]}>
                  -${voucherDiscount.toFixed(2)}
                </Text>
              </View>
            )}
            <View style={styles.summaryDivider} />
            <View style={styles.summaryTotal}>
              <Text style={styles.summaryTotalLabel}>Total</Text>
              <Text style={styles.summaryTotalValue}>${totalFare.toFixed(2)}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Sticky fare bar */}
        <StickyBottomBar>
          <View style={styles.stickyRow}>
            <View>
              <Text style={styles.stickyLabel}>Estimated total</Text>
              <Text style={styles.stickyTotal}>${totalFare.toFixed(2)}</Text>
            </View>
            <TouchableOpacity
              style={[styles.addToCartBtn, !canContinue && styles.confirmBtnDisabled]}
              activeOpacity={0.85}
              onPress={handleAddToCart}
              disabled={!canContinue}
            >
              <Icon name="cart" size={20} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.confirmBtn, !canContinue && styles.confirmBtnDisabled]}
              activeOpacity={0.85}
              onPress={handleContinue}
              disabled={!canContinue}
            >
              <Text style={styles.confirmBtnText}>
                {canContinue ? 'Continue' : 'Add recipient details'}
              </Text>
              <Icon name="arrow-forward" size={18} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </StickyBottomBar>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  headerSpacer: { width: 36 },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l, paddingBottom: Spacing.l },

  routeCard: { marginBottom: Spacing.m },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    marginBottom: Spacing.m,
    ...Shadow.sm,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  unitPill: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  unitPillText: { ...Typography.subhead, fontWeight: '700', color: Colors.primary },

  /* Category chips */
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: Colors.transparent,
  },
  catChipActive: { backgroundColor: SemanticColors.eatLight, borderColor: SemanticColors.eat },
  catChipText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  catChipTextActive: { color: SemanticColors.eat, fontWeight: '700' },

  /* Algorithm trace */
  algCard: {
    backgroundColor: SemanticColors.eatLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  algCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  algCardTitle: {
    ...Typography.caption1,
    color: SemanticColors.eat,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  algTraceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, paddingVertical: 2 },
  algTraceText: { ...Typography.caption2, color: Colors.textSecondary, flex: 1 },
  algTraceLabel: { ...Typography.caption2, color: Colors.textTertiary, flex: 1 },
  algTraceValue: { ...Typography.caption1, color: Colors.textPrimary, fontWeight: '700' },
  algDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.s,
  },

  fieldGroup: { marginBottom: Spacing.m },
  fieldGroupLast: { marginBottom: 0 },
  fieldLabel: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    fontWeight: '500',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: Colors.transparent,
  },
  inputWrapFilled: { borderColor: Colors.borderFocused },
  input: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: 0,
  },
  inputMultiline: {
    minHeight: 80,
    textAlignVertical: 'top',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  toggleIconWrap: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '500' },
  toggleDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 1,
    textTransform: 'none',
    letterSpacing: 0,
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleActive: { backgroundColor: Colors.info },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    ...Shadow.xs,
  },
  toggleKnobActive: { alignSelf: 'flex-end' },
  toggleDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },

  /* Delivery Mode */
  modeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  modeChip: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: Colors.transparent,
  },
  modeChipText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '500' },

  /* Weight tiers */
  weightHint: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: -Spacing.s,
    marginBottom: Spacing.m,
  },
  weightGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s, marginBottom: Spacing.m },
  weightTier: {
    width: '47.5%',
    flexGrow: 1,
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: Colors.transparent,
  },
  weightTierText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '500' },
  weightTierPrice: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },

  /* Vehicle Recommendation */
  vehicleSuggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  vehicleIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleInfo: { flex: 1 },
  vehicleName: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  vehicleRange: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  vehiclePrice: { alignItems: 'flex-end' },
  vehiclePriceText: { ...Typography.subhead, color: Colors.primary, fontWeight: '700' },
  vehicleEta: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },

  /* Dimensions */
  dimSection: { marginTop: Spacing.m },
  estimateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
  },
  estimateBtnText: { ...Typography.caption2, color: Colors.primary, fontWeight: '700' },
  dimRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  dimField: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.s,
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: Colors.transparent,
  },
  dimInput: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    paddingVertical: 0,
    textAlign: 'center',
  },
  dimX: { ...Typography.subhead, color: Colors.textTertiary },

  /* Voucher */
  voucherApplied: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  voucherAppliedText: { ...Typography.caption1, color: Colors.success, fontWeight: '700' },
  voucherHint: { ...Typography.caption2, color: Colors.success, marginTop: Spacing.xs },

  /* Order summary */
  orderCost: { ...Typography.headline, color: Colors.textPrimary, fontWeight: '700' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  summaryLabel: { ...Typography.caption1, color: Colors.textTertiary },
  summaryValue: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.s,
  },
  coldChainBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginTop: Spacing.s,
  },
  coldChainText: { ...Typography.caption1, color: Colors.warning, fontWeight: '600', flex: 1 },
  summaryTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryTotalLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '700' },
  summaryTotalValue: { ...Typography.title3, color: Colors.primary, fontWeight: '800' },

  /* Sticky fare bar */
  stickyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  stickyLabel: { ...Typography.caption1, color: Colors.textTertiary },
  stickyTotal: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  confirmBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 52,
  },
  confirmBtnDisabled: { opacity: 0.5 },
  confirmBtnText: { ...Typography.buttonPrimary },
  addToCartBtn: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.l,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    alignItems: 'center',
    ...Shadow.xl,
  },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  modalTitle: { ...Typography.title3, textAlign: 'center' },
  modalSubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xxxs,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  modalRowIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalRowText: { ...Typography.subhead, color: Colors.textSecondary },
  modalDivider: {
    height: 1,
    alignSelf: 'stretch',
    backgroundColor: Colors.divider,
    marginVertical: Spacing.m,
  },
  modalFareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
  },
  modalFareLabel: { ...Typography.subhead, color: Colors.textTertiary },
  modalFareValue: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginTop: Spacing.l,
    alignSelf: 'stretch',
  },
  modalCancel: {
    flex: 1,
    height: 50,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: { ...Typography.label, color: Colors.textSecondary },
  modalConfirm: {
    flex: 2,
    height: 50,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: { ...Typography.buttonPrimary, color: Colors.white },
});

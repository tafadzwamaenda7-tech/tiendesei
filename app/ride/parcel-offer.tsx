import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { StickyBottomBar, RoutePoints } from '../../src/components/ride/RideKit';
import { haptics } from '../../src/utils/haptics';

const QUICK_INCREMENTS = [1, 2, 5];

export default function ParcelOfferScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { pickup, dropoff, vehicleName, weight, fare, item, recipientName, recipientPhone, notes } =
    useLocalSearchParams<{
      pickup?: string;
      dropoff?: string;
      vehicleName?: string;
      weight?: string;
      fare?: string;
      item?: string;
      recipientName?: string;
      recipientPhone?: string;
      notes?: string;
    }>();

  const recommended = parseFloat(fare || '0') || 0;
  const [amount, setAmount] = useState(recommended > 0 ? recommended.toFixed(2) : '');
  const offer = parseFloat(amount) || 0;

  const canPost = offer > 0;

  const applyIncrement = (inc: number) => {
    const next = Math.max(0, (offer + inc) * 100) / 100;
    setAmount(next.toFixed(2));
    haptics.selection();
  };

  const resetToRecommended = () => {
    setAmount(recommended > 0 ? recommended.toFixed(2) : '');
    haptics.selection();
  };

  const handlePost = () => {
    if (!canPost) return;
    haptics.impact('medium');
    router.push({
      pathname: '/ride/driver-offers',
      params: {
        pickup: pickup || '123 Main St, Harare',
        dropoff: dropoff || '456 High St, Harare',
        fare: amount,
        mode: 'parcel',
        vehicleName,
        weight,
        item: item || '',
        recipientName: recipientName || '',
        recipientPhone: recipientPhone || '',
        notes: notes || '',
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Offer Your Fare</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <RoutePoints
          pickup={pickup || '123 Main St, Harare'}
          dropoff={dropoff || '456 High St, Harare'}
          style={styles.routeCard}
        />

        <View style={[styles.packageCard, Shadow.sm]}>
          <View style={[styles.vehicleIcon, { backgroundColor: SemanticColors.eatLight }]}>
            <Icon name="cube-outline" size={18} color={SemanticColors.eat} />
          </View>
          <Text style={styles.packageText} numberOfLines={1}>
            {vehicleName || 'Moto Bike'}
          </Text>
          <View style={styles.weightPill}>
            <Text style={styles.weightPillText}>{weight || '0'} kg</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Offer your fare</Text>
        <Text style={styles.sectionSub}>
          Drivers accept when your price works for them. A higher offer attracts more couriers.
        </Text>

        <View style={[styles.offerCard, Shadow.md]}>
          <View style={styles.priceRow}>
            <Text style={styles.priceSymbol}>$</Text>
            <TextInput
              style={styles.priceInput}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={Colors.textMuted}
              returnKeyType="done"
            />
          </View>
          {recommended > 0 && (
            <TouchableOpacity
              style={styles.recommendedRow}
              activeOpacity={0.8}
              onPress={resetToRecommended}
            >
              <Icon name="sparkles" size={14} color={SemanticColors.eat} />
              <Text style={styles.recommendedText}>Recommended: ${recommended.toFixed(2)}</Text>
            </TouchableOpacity>
          )}

          <View style={styles.quickRow}>
            {QUICK_INCREMENTS.map((inc) => (
              <TouchableOpacity
                key={inc}
                style={styles.quickChip}
                activeOpacity={0.8}
                onPress={() => applyIncrement(inc)}
              >
                <Icon name="add" size={14} color={SemanticColors.eat} />
                <Text style={styles.quickChipText}>${inc.toFixed(2)}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.quickChip, styles.quickChipReset]}
              activeOpacity={0.8}
              onPress={resetToRecommended}
            >
              <Icon name="refresh" size={13} color={Colors.textSecondary} />
              <Text style={styles.quickChipTextReset}>Recommended</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.hintRow}>
          <View style={styles.hintIcon}>
            <Icon name="information-circle" size={16} color={SemanticColors.eat} />
          </View>
          <Text style={styles.hintText}>Couriers can counter your offer before you pick one.</Text>
        </View>
      </ScrollView>

      <StickyBottomBar>
        <View style={styles.stickyRow}>
          <View>
            <Text style={styles.stickyLabel}>Your offer</Text>
            <Text style={styles.stickyTotal}>${canPost ? offer.toFixed(2) : '0.00'}</Text>
          </View>
          <TouchableOpacity
            style={[styles.postBtn, !canPost && styles.postBtnDisabled]}
            activeOpacity={0.85}
            onPress={handlePost}
            disabled={!canPost}
          >
            <Icon name="trending-up" size={18} color={Colors.white} />
            <Text style={styles.postBtnText}>Post Offer</Text>
          </TouchableOpacity>
        </View>
      </StickyBottomBar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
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

  content: { padding: Spacing.m, paddingBottom: Spacing.l },
  routeCard: { marginBottom: Spacing.m },

  packageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
  },
  vehicleIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  packageText: {
    ...Typography.subheadline,
    color: Colors.textPrimary,
    fontWeight: '700',
    flex: 1,
    marginLeft: Spacing.s,
  },
  weightPill: {
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  weightPillText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '700' },

  sectionTitle: { ...Typography.title3, color: Colors.textPrimary, marginTop: Spacing.l },
  sectionSub: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2, lineHeight: 18 },

  offerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.ml,
    marginTop: Spacing.m,
    alignItems: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceSymbol: { ...Typography.largeTitle, color: Colors.textPrimary, fontWeight: '800' },
  priceInput: {
    ...Typography.largeTitle,
    color: Colors.textPrimary,
    fontWeight: '800',
    textAlign: 'center',
    minWidth: 140,
    paddingVertical: 0,
  },
  recommendedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: SemanticColors.eatLight,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.s,
  },
  recommendedText: { ...Typography.caption1, color: SemanticColors.eat, fontWeight: '700' },

  quickRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.l },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.m,
    height: 38,
    borderRadius: BorderRadius.m,
  },
  quickChipText: { ...Typography.subheadline, color: SemanticColors.eat, fontWeight: '800' },
  quickChipReset: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  quickChipTextReset: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },

  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
  },
  hintIcon: { width: 28, alignItems: 'center' },
  hintText: { flex: 1, ...Typography.caption1, color: Colors.textSecondary, lineHeight: 17 },

  stickyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  stickyLabel: { ...Typography.caption2, color: Colors.textTertiary },
  stickyTotal: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '800' },
  postBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    height: 52,
  },
  postBtnDisabled: { opacity: 0.5 },
  postBtnText: { ...Typography.buttonPrimary },
});

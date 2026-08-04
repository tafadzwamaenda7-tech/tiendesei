import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, Gradients } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';

const SAVED_CARDS = [
  {
    id: 'c1',
    type: 'Visa',
    last4: '4242',
    expiry: '09/28',
    holder: 'Tafadzwa M.',
    color: '#1A1F36',
    isDefault: true,
  },
  {
    id: 'c2',
    type: 'Mastercard',
    last4: '8899',
    expiry: '12/27',
    holder: 'Tafadzwa M.',
    color: '#2D6A4F',
    isDefault: false,
  },
  {
    id: 'c3',
    type: 'EcoCash',
    last4: '771234',
    expiry: '—',
    holder: 'Tafadzwa M.',
    color: '#E65100',
    isDefault: false,
  },
];

export default function CardsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [showAddForm, setShowAddForm] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
          <SkeletonLoader width="60%" height={24} style={{ marginTop: 16 }} />
          <SkeletonLoader height={180} style={{ marginTop: 16, borderRadius: 12 }} />
          <SkeletonLoader height={180} style={{ marginTop: 12, borderRadius: 12 }} />
          <SkeletonLoader height={180} style={{ marginTop: 12, borderRadius: 12 }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Payment Methods</Text>
          <TouchableOpacity style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="ellipsis-vertical" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {SAVED_CARDS.map((card) => (
            <View key={card.id} style={[s.creditCard, { backgroundColor: card.color }]}>
              <View style={s.cardTop}>
                <Icon name="card-outline" size={24} color="rgba(255,255,255,0.6)" />
                <View style={s.cardBadge}>
                  <Text style={s.cardBadgeText}>{card.isDefault ? 'Default' : card.type}</Text>
                </View>
              </View>
              <Text style={s.cardNumber}>•••• •••• •••• {card.last4}</Text>
              <View style={s.cardBottom}>
                <View>
                  <Text style={s.cardLabel}>Card Holder</Text>
                  <Text style={s.cardValue}>{card.holder}</Text>
                </View>
                <View>
                  <Text style={s.cardLabel}>Expires</Text>
                  <Text style={s.cardValue}>{card.expiry}</Text>
                </View>
              </View>
              <View style={s.cardActions}>
                <TouchableOpacity style={s.cardActionBtn} activeOpacity={0.7}>
                  <Icon name="trash-outline" size={16} color="rgba(255,255,255,0.7)" />
                  <Text style={s.cardActionText}>Remove</Text>
                </TouchableOpacity>
                {!card.isDefault && (
                  <TouchableOpacity style={s.cardActionBtn} activeOpacity={0.7}>
                    <Icon name="checkmark-outline" size={16} color="rgba(255,255,255,0.7)" />
                    <Text style={s.cardActionText}>Set Default</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}

          {!showAddForm && (
            <View style={s.section}>
              <Button
                title="Add Payment Method"
                onPress={() => setShowAddForm(true)}
                variant="outline"
                leftIcon={<Icon name="add" size={18} color={Colors.primary} />}
              />
            </View>
          )}

          {showAddForm && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Add New Card</Text>
              <View style={s.formCard}>
                <Text style={s.fieldLabel}>Card Number</Text>
                <TextInput
                  style={s.input}
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  keyboardType="number-pad"
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor={Colors.textTertiary}
                  maxLength={19}
                />

                <Text style={s.fieldLabel}>Cardholder Name</Text>
                <TextInput
                  style={s.input}
                  value={cardName}
                  onChangeText={setCardName}
                  placeholder="John Doe"
                  placeholderTextColor={Colors.textTertiary}
                />

                <View style={s.rowFields}>
                  <View style={s.halfField}>
                    <Text style={s.fieldLabel}>Expiry</Text>
                    <TextInput
                      style={s.input}
                      value={cardExpiry}
                      onChangeText={setCardExpiry}
                      placeholder="MM/YY"
                      placeholderTextColor={Colors.textTertiary}
                      maxLength={5}
                    />
                  </View>
                  <View style={s.halfField}>
                    <Text style={s.fieldLabel}>CVV</Text>
                    <TextInput
                      style={s.input}
                      value={cardCvv}
                      onChangeText={setCardCvv}
                      keyboardType="number-pad"
                      placeholder="•••"
                      placeholderTextColor={Colors.textTertiary}
                      maxLength={4}
                      secureTextEntry
                    />
                  </View>
                </View>

                <View style={s.formActions}>
                  <Button
                    title="Save Card"
                    onPress={() => setShowAddForm(false)}
                    variant="primary"
                    disabled={!cardNumber || !cardName}
                  />
                  <View style={{ height: Spacing.s }} />
                  <Button title="Cancel" onPress={() => setShowAddForm(false)} variant="ghost" />
                </View>
              </View>
            </View>
          )}

          <View style={s.section}>
            <TouchableOpacity
              style={s.connectCardBanner}
              activeOpacity={0.8}
              onPress={() => router.push('/wallet/connect-card' as any)}
            >
              <LinearGradient colors={['#004D40', '#80CBC4']} style={s.connectCardGradient}>
                <View style={s.connectCardContent}>
                  <Icon name="card" size={20} color={Colors.white} />
                  <View style={s.connectCardText}>
                    <Text style={s.connectCardTitle}>Connect Card</Text>
                    <Text style={s.connectCardSub}>
                      Virtual & physical cards for online & offline payments
                    </Text>
                  </View>
                  <Icon name="chevron-forward" size={18} color="rgba(255,255,255,0.7)" />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={s.section}>
            <View style={s.secureNote}>
              <Icon name="lock-closed-outline" size={18} color={Colors.success} />
              <Text style={s.secureNoteText}>
                Your payment information is encrypted and stored securely.
              </Text>
            </View>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  creditCard: {
    margin: Spacing.l,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    ...Shadow.lg,
    overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  cardBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
  },
  cardBadgeText: { ...Typography.caption1, color: Colors.white, fontWeight: '600' },
  cardNumber: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.white,
    letterSpacing: 2,
    marginBottom: Spacing.xl,
  },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.l },
  cardLabel: { ...Typography.caption1, color: 'rgba(255,255,255,0.5)', marginBottom: Spacing.xxxs },
  cardValue: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  cardActions: {
    flexDirection: 'row',
    gap: Spacing.l,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  cardActionBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  cardActionText: { ...Typography.footnote, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  fieldLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: Spacing.s,
    marginTop: Spacing.m,
  },
  input: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    ...Typography.body,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rowFields: { flexDirection: 'row', gap: Spacing.s },
  halfField: { flex: 1 },
  formActions: { marginTop: Spacing.l },
  secureNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    padding: Spacing.m,
    backgroundColor: Colors.success + '08',
    borderRadius: BorderRadius.m,
  },
  secureNoteText: { ...Typography.footnote, color: Colors.textSecondary, flex: 1 },
  connectCardBanner: { borderRadius: BorderRadius.m, overflow: 'hidden' },
  connectCardGradient: { borderRadius: BorderRadius.m },
  connectCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    padding: Spacing.m,
  },
  connectCardText: { flex: 1 },
  connectCardTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  connectCardSub: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
});

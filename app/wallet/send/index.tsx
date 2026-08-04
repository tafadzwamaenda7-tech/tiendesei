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
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { SkeletonLoader } from '../../../src/components/SkeletonLoader';

const RECENT_CONTACTS = [
  {
    id: 'c1',
    name: 'Mama Joy',
    phone: '+263 77 111 2222',
    initial: 'M',
    color: SemanticColors.eat,
  },
  {
    id: 'c2',
    name: 'Tendai M.',
    phone: '+263 78 333 4444',
    initial: 'T',
    color: SemanticColors.ride,
  },
  { id: 'c3', name: 'Rudo', phone: '+263 71 555 6666', initial: 'R', color: SemanticColors.shop },
  {
    id: 'c4',
    name: 'Baba Shingi',
    phone: '+263 77 777 8888',
    initial: 'B',
    color: SemanticColors.errands,
  },
  {
    id: 'c5',
    name: 'Chiedza',
    phone: '+263 78 999 0000',
    initial: 'C',
    color: SemanticColors.bills,
  },
];

const QUICK_AMOUNTS = [10, 20, 50, 100, 200];

export default function SendScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [step, setStep] = useState<'contact' | 'amount' | 'confirm'>('contact');
  const [selectedContact, setSelectedContact] = useState<(typeof RECENT_CONTACTS)[0] | null>(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const handleSend = () => {
    setStep('confirm');
  };

  const handleConfirm = () => {
    safeBack();
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
          <SkeletonLoader width="50%" height={24} style={{ marginTop: 16 }} />
          <SkeletonLoader height={48} style={{ marginTop: 16, borderRadius: 8 }} />
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonLoader key={i} height={64} style={{ marginTop: 8, borderRadius: 8 }} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => {
              if (step === 'contact') safeBack();
              else setStep('contact');
            }}
            style={s.headerBtn}
            activeOpacity={0.7}
          >
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>
            {step === 'contact' ? 'Send Money' : step === 'amount' ? 'Enter Amount' : 'Confirm'}
          </Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {step === 'contact' && (
            <>
              <View style={s.searchWrap}>
                <Icon name="search" size={18} color={Colors.textTertiary} />
                <TextInput
                  style={s.searchInput}
                  placeholder="Search contacts..."
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Recent Recipients</Text>
                <View style={s.contactsGrid}>
                  {RECENT_CONTACTS.map((contact) => (
                    <TouchableOpacity
                      key={contact.id}
                      style={[
                        s.contactCard,
                        selectedContact?.id === contact.id && s.contactCardActive,
                      ]}
                      onPress={() => setSelectedContact(contact)}
                      activeOpacity={0.7}
                    >
                      <View style={[s.contactAvatar, { backgroundColor: contact.color }]}>
                        <Text style={s.contactInitial}>{contact.initial}</Text>
                      </View>
                      <Text style={s.contactName}>{contact.name}</Text>
                      <Text style={s.contactPhone}>{contact.phone}</Text>
                      {selectedContact?.id === contact.id && (
                        <View style={s.selectedBadge}>
                          <Icon name="checkmark-circle" size={20} color={Colors.primary} />
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={s.section}>
                <TouchableOpacity style={s.newContactBtn} activeOpacity={0.7}>
                  <View style={s.newContactIcon}>
                    <Icon name="person-add-outline" size={22} color={Colors.primary} />
                  </View>
                  <Text style={s.newContactText}>New Recipient</Text>
                </TouchableOpacity>
              </View>

              <View style={s.section}>
                <Button
                  title="Continue"
                  onPress={() => setStep('amount')}
                  variant="primary"
                  disabled={!selectedContact}
                />
              </View>
            </>
          )}

          {step === 'amount' && (
            <>
              <View style={s.amountSection}>
                <Text style={s.amountLabel}>Amount (USD)</Text>
                <View style={s.amountRow}>
                  <Text style={s.amountCurrency}>$</Text>
                  <TextInput
                    style={s.amountInput}
                    value={amount}
                    onChangeText={setAmount}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    placeholderTextColor={Colors.textTertiary}
                    autoFocus
                  />
                </View>
                <Text style={s.amountHint}>Min $1.00 · Max $1,000.00</Text>

                <View style={s.quickAmountsRow}>
                  {QUICK_AMOUNTS.map((qa) => (
                    <TouchableOpacity
                      key={qa}
                      style={[s.quickAmount, amount === qa.toString() && s.quickAmountActive]}
                      onPress={() => setAmount(qa.toString())}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          s.quickAmountText,
                          amount === qa.toString() && s.quickAmountTextActive,
                        ]}
                      >
                        ${qa}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.noteLabel}>Note (optional)</Text>
                <TextInput
                  style={s.noteInput}
                  value={note}
                  onChangeText={setNote}
                  placeholder="What's this for?"
                  placeholderTextColor={Colors.textTertiary}
                  maxLength={50}
                />
                <Text style={s.charCount}>{note.length}/50</Text>
              </View>

              <View style={s.sendToCard}>
                <Text style={s.sendToLabel}>Sending to</Text>
                <View style={s.sendToRow}>
                  <View style={[s.sendToAvatar, { backgroundColor: selectedContact?.color }]}>
                    <Text style={s.sendToInitial}>{selectedContact?.initial}</Text>
                  </View>
                  <View style={s.sendToInfo}>
                    <Text style={s.sendToName}>{selectedContact?.name}</Text>
                    <Text style={s.sendToPhone}>{selectedContact?.phone}</Text>
                  </View>
                </View>
              </View>

              <View style={s.section}>
                <Button
                  title="Review"
                  onPress={handleSend}
                  variant="primary"
                  disabled={!amount || parseFloat(amount) < 1}
                />
              </View>
            </>
          )}

          {step === 'confirm' && (
            <>
              <View style={s.confirmCard}>
                <Text style={s.confirmTitle}>Confirm Transfer</Text>
                <View style={s.confirmAmount}>
                  <Text style={s.confirmAmountText}>${parseFloat(amount || '0').toFixed(2)}</Text>
                  <Text style={s.confirmCurrency}>USD</Text>
                </View>

                <View style={s.confirmDetailRow}>
                  <Text style={s.confirmDetailLabel}>Recipient</Text>
                  <Text style={s.confirmDetailValue}>{selectedContact?.name}</Text>
                </View>
                <View style={s.divider} />
                <View style={s.confirmDetailRow}>
                  <Text style={s.confirmDetailLabel}>Phone</Text>
                  <Text style={s.confirmDetailValue}>{selectedContact?.phone}</Text>
                </View>
                {note ? (
                  <>
                    <View style={s.divider} />
                    <View style={s.confirmDetailRow}>
                      <Text style={s.confirmDetailLabel}>Note</Text>
                      <Text style={s.confirmDetailValue}>{note}</Text>
                    </View>
                  </>
                ) : null}
                <View style={s.divider} />
                <View style={s.confirmDetailRow}>
                  <Text style={s.confirmDetailLabel}>Fee</Text>
                  <Text style={s.confirmDetailValue}>$0.50</Text>
                </View>
                <View style={s.divider} />
                <View style={s.confirmDetailRow}>
                  <Text style={s.confirmDetailLabel}>Total</Text>
                  <Text style={s.confirmTotalValue}>
                    ${(parseFloat(amount || '0') + 0.5).toFixed(2)}
                  </Text>
                </View>

                <View style={s.feeNotice}>
                  <Icon name="information-circle-outline" size={16} color={Colors.info} />
                  <Text style={s.feeNoticeText}>
                    Funds arrive instantly. Recipient gets the full amount.
                  </Text>
                </View>
              </View>

              <View style={s.section}>
                <Button title="Confirm & Send" onPress={handleConfirm} variant="primary" />
              </View>
              <View style={s.section}>
                <Button title="Cancel" onPress={() => setStep('amount')} variant="ghost" />
              </View>
            </>
          )}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    margin: Spacing.l,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    height: 48,
  },
  searchInput: { flex: 1, ...Typography.body, color: Colors.textPrimary, marginLeft: Spacing.s },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  contactsGrid: { gap: Spacing.s },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  contactCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '08' },
  contactAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  contactInitial: { ...Typography.title3, color: Colors.white, fontWeight: '700' },
  contactName: { ...Typography.headline, color: Colors.textPrimary, flex: 1 },
  contactPhone: { ...Typography.caption1, color: Colors.textTertiary },
  selectedBadge: { position: 'absolute', top: Spacing.s, right: Spacing.s },
  newContactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  newContactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + '12',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  newContactText: { ...Typography.headline, color: Colors.primary },
  amountSection: { alignItems: 'center', paddingTop: Spacing.xl, paddingHorizontal: Spacing.l },
  amountLabel: { ...Typography.subhead, color: Colors.textTertiary, marginBottom: Spacing.m },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  amountCurrency: {
    fontSize: 40,
    fontWeight: '300',
    color: Colors.textPrimary,
    marginRight: Spacing.s,
  },
  amountInput: {
    fontSize: 40,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 200,
    textAlign: 'center',
  },
  amountHint: { ...Typography.footnote, color: Colors.textTertiary, marginBottom: Spacing.l },
  quickAmountsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  quickAmount: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickAmountActive: { backgroundColor: Colors.primary + '18', borderColor: Colors.primary },
  quickAmountText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '600' },
  quickAmountTextActive: { color: Colors.primary },
  noteLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
    fontWeight: '600',
  },
  noteInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Typography.body,
    color: Colors.textPrimary,
    minHeight: 48,
  },
  charCount: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'right',
    marginTop: Spacing.xxs,
  },
  sendToCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  sendToLabel: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.s },
  sendToRow: { flexDirection: 'row', alignItems: 'center' },
  sendToAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  sendToInitial: { ...Typography.subhead, color: Colors.white, fontWeight: '700' },
  sendToInfo: { flex: 1 },
  sendToName: { ...Typography.headline, color: Colors.textPrimary },
  sendToPhone: { ...Typography.caption1, color: Colors.textTertiary },
  confirmCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    margin: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.md,
  },
  confirmTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginBottom: Spacing.l,
    textAlign: 'center',
  },
  confirmAmount: { alignItems: 'center', marginBottom: Spacing.l },
  confirmAmountText: { fontSize: 48, fontWeight: '700', color: Colors.textPrimary },
  confirmCurrency: { ...Typography.subhead, color: Colors.textTertiary, marginTop: Spacing.xxs },
  confirmDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  confirmDetailLabel: { ...Typography.body, color: Colors.textTertiary },
  confirmDetailValue: { ...Typography.headline, color: Colors.textPrimary },
  confirmTotalValue: { ...Typography.title3, color: Colors.primary },
  divider: { height: 1, backgroundColor: Colors.border },
  feeNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: Spacing.l,
    padding: Spacing.s,
    backgroundColor: Colors.info + '10',
    borderRadius: BorderRadius.s,
  },
  feeNoticeText: { ...Typography.caption1, color: Colors.info, flex: 1 },
});

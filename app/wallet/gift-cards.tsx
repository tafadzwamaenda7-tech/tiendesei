import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { createGiftCard } from '../../src/services/prdServices';
import Colors, { SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { StatusBadge } from '../../src/components/Badge';
import { QRCode } from '../../src/components/QRCode';

export default function GiftCardsScreen() {
  const safeBack = useSafeBack();
  const { user, giftCards, addGiftCard, redeemGiftCardByCode } = useApp();

  const [activeTab, setActiveTab] = useState<'my-cards' | 'send' | 'redeem'>('my-cards');
  const [showSendModal, setShowSendModal] = useState(false);
  const [recipientPhone, setRecipientPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [redeemCode, setRedeemCode] = useState('');

  const handleSend = () => {
    if (!recipientPhone || !amount) return;
    const card = createGiftCard(user.id, recipientPhone, parseFloat(amount));
    addGiftCard(card);
    setShowSendModal(false);
    setRecipientPhone('');
    setAmount('');
    setMessage('');
  };

  const handleRedeem = () => {
    if (!redeemCode) return;
    redeemGiftCardByCode(redeemCode);
    setShowRedeemModal(false);
    setRedeemCode('');
  };

  const AMOUNT_PRESETS = [15, 25, 50, 100, 250, 500];

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Gift Cards</Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={s.tabContainer}>
        <TouchableOpacity
          style={[s.tab, activeTab === 'my-cards' && s.tabActive]}
          onPress={() => setActiveTab('my-cards')}
          activeOpacity={0.7}
        >
          <Text style={[s.tabText, activeTab === 'my-cards' && s.tabTextActive]}>My Cards</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, activeTab === 'send' && s.tabActive]}
          onPress={() => setActiveTab('send')}
          activeOpacity={0.7}
        >
          <Text style={[s.tabText, activeTab === 'send' && s.tabTextActive]}>Send</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.tab, activeTab === 'redeem' && s.tabActive]}
          onPress={() => setActiveTab('redeem')}
          activeOpacity={0.7}
        >
          <Text style={[s.tabText, activeTab === 'redeem' && s.tabTextActive]}>Redeem</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'my-cards' &&
          (giftCards.length === 0 ? (
            <View style={s.emptyState}>
              <Icon name="gift" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No gift cards yet</Text>
              <Text style={s.emptyText}>
                Send gift cards to friends and family, or redeem a code.
              </Text>
              <Button
                title="Send a Gift Card"
                onPress={() => setShowSendModal(true)}
                style={{ marginTop: Spacing.l, alignSelf: 'stretch' }}
              />
            </View>
          ) : (
            <View style={s.cardsList}>
              {giftCards.map((card) => (
                <View key={card.id} style={s.giftCardItem}>
                  <View style={s.cardFront}>
                    <View style={s.cardHeader}>
                      <Text style={s.cardTitle}>Tiendesei Gift Card</Text>
                      <View style={s.cardAmount}>
                        <Text style={s.cardCurrency}>USD</Text>
                        <Text style={s.cardValue}>${card.amountUsd.toFixed(2)}</Text>
                      </View>
                      <Text style={s.cardSubtitle}>Balance</Text>
                      <StatusBadge status={card.status} size="small" />
                    </View>

                    <View style={s.cardQr}>
                      <QRCode
                        value={card.code}
                        size={120}
                        color={Colors.textPrimary}
                        bgColor={Colors.white}
                      />
                      <Text style={s.cardCode}>Code: {card.code}</Text>
                      <Text style={s.cardDate}>
                        {new Date(card.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={s.cardActionsRow}>
                      <Button
                        title="Redeem"
                        onPress={() => redeemGiftCardByCode(card.code)}
                        variant="secondary"
                        size="small"
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ))}

        {activeTab === 'send' && (
          <View style={s.sendSection}>
            <Text style={s.sectionTitle}>Send a Gift Card</Text>
            <View style={s.formCard}>
              <Text style={s.fieldLabel}>Recipient Phone</Text>
              <TextInput
                style={s.input}
                value={recipientPhone}
                onChangeText={setRecipientPhone}
                placeholder="+1 (555) 123-4567"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="phone-pad"
              />

              <Text style={s.fieldLabel}>Amount (USD)</Text>
              <View style={s.presetRow}>
                {AMOUNT_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    style={[s.presetBtn, amount === String(preset) && s.presetBtnActive]}
                    onPress={() => setAmount(String(preset))}
                    activeOpacity={0.7}
                  >
                    <Text style={[s.presetText, amount === String(preset) && s.presetTextActive]}>
                      ${preset}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={s.input}
                value={amount}
                onChangeText={setAmount}
                placeholder="Or enter custom amount"
                placeholderTextColor={Colors.textTertiary}
                keyboardType="number-pad"
                maxLength={6}
              />

              <Text style={s.fieldLabel}>Message (optional)</Text>
              <TextInput
                style={[s.input, { height: 80, textAlignVertical: 'top' }]}
                value={message}
                onChangeText={setMessage}
                placeholder="Add a personal message"
                placeholderTextColor={Colors.textTertiary}
                multiline
              />

              <View style={s.formActions}>
                <Button
                  title="Send Gift Card"
                  onPress={handleSend}
                  disabled={!recipientPhone || !amount}
                />
              </View>
            </View>
          </View>
        )}

        {activeTab === 'redeem' && (
          <View style={s.redeemSection}>
            <Text style={s.sectionTitle}>Redeem a Gift Card</Text>
            <View style={s.formCard}>
              <Text style={s.fieldLabel}>Gift Card Code</Text>
              <TextInput
                style={s.input}
                value={redeemCode}
                onChangeText={setRedeemCode}
                placeholder="Enter code"
                placeholderTextColor={Colors.textTertiary}
                autoCapitalize="characters"
              />

              <View style={s.formActions}>
                <Button title="Redeem" onPress={handleRedeem} disabled={!redeemCode} />
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <Modal visible={showSendModal} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Send Gift Card</Text>
            <Text style={s.modalBody}>Send a gift card to a friend or family member.</Text>
            <View style={s.modalActions}>
              <Button
                title="Go to Send Tab"
                onPress={() => {
                  setShowSendModal(false);
                  setActiveTab('send');
                }}
                variant="outline"
              />
              <Button title="Cancel" onPress={() => setShowSendModal(false)} variant="ghost" />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showRedeemModal} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={s.modalTitle}>Redeem Gift Card</Text>
            <Text style={s.modalBody}>Enter the gift card code you wish to redeem.</Text>
            <View style={s.modalActions}>
              <Button
                title="Go to Redeem Tab"
                onPress={() => {
                  setShowRedeemModal(false);
                  setActiveTab('redeem');
                }}
                variant="outline"
              />
              <Button title="Cancel" onPress={() => setShowRedeemModal(false)} variant="ghost" />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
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
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, flex: 1, textAlign: 'center' },
  tabContainer: {
    flexDirection: 'row',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    margin: Spacing.l,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  tabActive: { backgroundColor: Colors.primary },
  tabText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  tabTextActive: { color: Colors.textInverse, fontWeight: '700' },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  emptyState: { alignItems: 'center', padding: Spacing.xl, marginTop: Spacing.xl },
  emptyTitle: { ...Typography.title3, color: Colors.textPrimary, marginTop: Spacing.m },
  emptyText: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: Spacing.s,
  },
  cardsList: { paddingHorizontal: Spacing.l, gap: Spacing.l },
  giftCardItem: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    ...Shadow.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardFront: { padding: Spacing.l },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  cardTitle: { ...Typography.headline, color: Colors.textPrimary, flex: 1 },
  cardAmount: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.xxs },
  cardCurrency: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '700' },
  cardValue: { ...Typography.title2, color: Colors.textPrimary, fontWeight: '700' },
  cardSubtitle: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xs },
  cardQr: {
    alignItems: 'center',
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  cardCode: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginTop: Spacing.s,
    letterSpacing: 1,
  },
  cardDate: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xs },
  cardActionsRow: { flexDirection: 'row', padding: Spacing.l, gap: Spacing.s },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  sendSection: { paddingHorizontal: Spacing.l, paddingTop: Spacing.l },
  redeemSection: { paddingHorizontal: Spacing.l, paddingTop: Spacing.l },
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
    marginBottom: Spacing.s,
  },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s, marginBottom: Spacing.s },
  presetBtn: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceSecondary,
  },
  presetBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  presetText: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '600' },
  presetTextActive: { color: Colors.textInverse },
  formActions: { marginTop: Spacing.m },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.l,
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.xl,
    ...Shadow.lg,
    maxWidth: 360,
  },
  modalTitle: { ...Typography.title3, color: Colors.textPrimary, marginBottom: Spacing.s },
  modalBody: { ...Typography.body, color: Colors.textSecondary, marginBottom: Spacing.l },
  modalActions: { flexDirection: 'row', gap: Spacing.s },
});

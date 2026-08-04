import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import {
  issueCard,
  authorizeTransaction,
  freezeCard,
  unfreezeCard,
  getCardSummary,
  addToOfflineQueue,
  processOfflineQueue,
  ConnectCard,
  CardTransaction,
  OfflineQueue,
} from '../../../src/services/connectCard';

export default function ConnectCardScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [card, setCard] = useState<ConnectCard>(() =>
    issueCard({
      userId: 'usr_12345',
      cardholderName: 'James Moyo',
      provider: 'visa',
      isVirtual: true,
      dailyLimit: 500,
      monthlyLimit: 5000,
    })
  );
  const [transactions, setTransactions] = useState<CardTransaction[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueue>({
    queuedTransactions: [],
    lastSyncAt: null,
    pendingCount: 0,
  });
  const [activeTab, setActiveTab] = useState<'card' | 'activity' | 'offline'>('card');

  const summary = useMemo(() => getCardSummary(card), [card]);

  const handleSimulatePayment = (amount: number, merchant: string, offline: boolean) => {
    const result = authorizeTransaction(card, {
      amount,
      merchant,
      description: `Payment at ${merchant}`,
      isOffline: offline,
    });
    if (result.approved && result.transaction) {
      setCard(result.card);
      if (offline) {
        const updatedQueue = addToOfflineQueue(offlineQueue, result.transaction);
        setOfflineQueue(updatedQueue);
      }
      setTransactions((prev) => [result.transaction!, ...prev]);
    }
  };

  const handleToggleFreeze = () => {
    setCard(card.status === 'active' ? freezeCard(card) : unfreezeCard(card));
  };

  const handleSyncOffline = () => {
    const result = processOfflineQueue(card, offlineQueue);
    setCard(result.card);
    setOfflineQueue(result.queue);
  };

  const formatCardNumber = () => `•••• •••• •••• ${card.last4}`;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/wallet')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Connect Card</Text>
        <TouchableOpacity
          style={[
            s.backBtn,
            {
              backgroundColor:
                card.status === 'active' ? SemanticColors.eatLight : Colors.successLight,
            },
          ]}
          onPress={handleToggleFreeze}
        >
          <Icon
            name={card.status === 'active' ? 'snow' : 'checkmark'}
            size={18}
            color={card.status === 'active' ? SemanticColors.eat : Colors.success}
          />
        </TouchableOpacity>
      </View>

      <LinearGradient
        colors={card.status === 'active' ? ['#1A1F36', '#2D3748'] : ['#6B7280', '#9CA3AF']}
        style={s.cardHero}
      >
        <View style={s.cardTop}>
          <Text style={s.cardType}>{card.provider.toUpperCase()}</Text>
          {card.isVirtual && <Text style={s.cardVirtualBadge}>Virtual</Text>}
        </View>
        <Text style={s.cardNumber}>{formatCardNumber()}</Text>
        <View style={s.cardBottom}>
          <Text style={s.cardHolder}>{card.cardholderName}</Text>
          <Text style={s.cardExpiry}>
            {card.expiryMonth}/{card.expiryYear}
          </Text>
        </View>
        <View
          style={[
            s.cardStatusBadge,
            {
              backgroundColor:
                card.status === 'active' ? Colors.successLight : SemanticColors.eatLight,
            },
          ]}
        >
          <Text
            style={[
              s.cardStatusText,
              { color: card.status === 'active' ? Colors.success : SemanticColors.eat },
            ]}
          >
            {card.status}
          </Text>
        </View>
      </LinearGradient>

      <View style={s.limitRow}>
        <View style={s.limitCard}>
          <Text style={s.limitLabel}>Daily</Text>
          <Text style={s.limitValue}>
            ${card.spentToday.toFixed(2)} / ${card.dailyLimit.toFixed(2)}
          </Text>
          <View style={s.limitTrack}>
            <View style={[s.limitFill, { width: `${summary.dailyPercent}%` }]} />
          </View>
        </View>
        <View style={s.limitCard}>
          <Text style={s.limitLabel}>Monthly</Text>
          <Text style={s.limitValue}>
            ${card.spentThisMonth.toFixed(2)} / ${card.monthlyLimit.toFixed(2)}
          </Text>
          <View style={s.limitTrack}>
            <View style={[s.limitFill, { width: `${summary.monthlyPercent}%` }]} />
          </View>
        </View>
      </View>

      <View style={s.tabRow}>
        {(['card', 'activity', 'offline'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Icon
              name={tab === 'card' ? 'card' : tab === 'activity' ? 'receipt' : 'cloud'}
              size={14}
              color={activeTab === tab ? Colors.white : Colors.textSecondary}
            />
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'card' && (
          <>
            <View style={s.simSection}>
              <Text style={s.simTitle}>Simulate Payment</Text>
              <View style={s.simRow}>
                <TouchableOpacity
                  style={s.simBtn}
                  onPress={() => handleSimulatePayment(12.5, 'OK Zimbabwe', false)}
                >
                  <Text style={s.simBtnText}>$12.50 — Shop</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.simBtn}
                  onPress={() => handleSimulatePayment(8.0, 'Chicken Inn', false)}
                >
                  <Text style={s.simBtnText}>$8.00 — Eat</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.simBtn}
                  onPress={() => handleSimulatePayment(5.0, 'Ride', true)}
                >
                  <Text style={s.simBtnText}>$5.00 — Offline</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={s.infoCard}>
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Card Type</Text>
                <Text style={s.infoValue}>{card.isVirtual ? 'Virtual' : 'Physical'}</Text>
              </View>
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Network</Text>
                <Text style={s.infoValue}>{card.provider}</Text>
              </View>
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Linked Wallet</Text>
                <Text style={s.infoValue}>{card.linkedWalletId}</Text>
              </View>
              <View style={s.infoRow}>
                <Text style={s.infoLabel}>Issued</Text>
                <Text style={s.infoValue}>{new Date(card.createdAt).toLocaleDateString()}</Text>
              </View>
            </View>
          </>
        )}

        {activeTab === 'activity' && (
          <>
            {transactions.length === 0 ? (
              <View style={s.empty}>
                <Icon name="receipt-outline" size={48} color={Colors.textTertiary} />
                <Text style={s.emptyTitle}>No transactions yet</Text>
                <Text style={s.emptySub}>Use the simulate buttons to test payments</Text>
              </View>
            ) : (
              transactions.map((tx) => (
                <View key={tx.transactionId} style={s.txCard}>
                  <View style={s.txLeft}>
                    <View
                      style={[
                        s.txIcon,
                        {
                          backgroundColor:
                            tx.status === 'approved' ? Colors.successLight : Colors.errorLight,
                        },
                      ]}
                    >
                      <Icon
                        name={tx.offlineMode ? 'cloud-outline' : 'card'}
                        size={18}
                        color={tx.status === 'approved' ? Colors.success : Colors.error}
                      />
                    </View>
                    <View style={s.txInfo}>
                      <Text style={s.txMerchant}>{tx.merchant}</Text>
                      <Text style={s.txDesc}>{tx.description}</Text>
                      <Text style={s.txTime}>{new Date(tx.createdAt).toLocaleString()}</Text>
                    </View>
                  </View>
                  <View style={s.txRight}>
                    <Text style={s.txAmount}>-${tx.amount.toFixed(2)}</Text>
                    <View
                      style={[
                        s.txStatusBadge,
                        {
                          backgroundColor:
                            tx.syncStatus === 'synced'
                              ? Colors.successLight
                              : SemanticColors.eatLight,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          s.txStatusText,
                          {
                            color: tx.syncStatus === 'synced' ? Colors.success : SemanticColors.eat,
                          },
                        ]}
                      >
                        {tx.syncStatus}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </>
        )}

        {activeTab === 'offline' && (
          <>
            <View style={s.offlineCard}>
              <View style={s.offlineHeader}>
                <Icon name="cloud-outline" size={24} color={SemanticColors.errands} />
                <View style={{ marginLeft: Spacing.s }}>
                  <Text style={s.offlineTitle}>Offline Queue</Text>
                  <Text style={s.offlineCount}>
                    {offlineQueue.pendingCount} pending transactions
                  </Text>
                </View>
              </View>
              {offlineQueue.pendingCount > 0 && (
                <TouchableOpacity style={s.syncBtn} onPress={handleSyncOffline}>
                  <Icon name="sync" size={16} color={Colors.white} />
                  <Text style={s.syncBtnText}>Sync Now</Text>
                </TouchableOpacity>
              )}
              {offlineQueue.lastSyncAt && (
                <Text style={s.syncTime}>
                  Last synced: {new Date(offlineQueue.lastSyncAt).toLocaleString()}
                </Text>
              )}
            </View>
            {offlineQueue.queuedTransactions
              .filter((tx) => tx.syncStatus === 'pending')
              .map((tx) => (
                <View key={tx.transactionId} style={s.offlineTx}>
                  <Icon name="time" size={16} color={SemanticColors.eat} />
                  <Text style={s.offlineTxMerchant}>{tx.merchant}</Text>
                  <Text style={s.offlineTxAmount}>${tx.amount.toFixed(2)}</Text>
                </View>
              ))}
            {offlineQueue.pendingCount === 0 && offlineQueue.lastSyncAt && (
              <View style={s.empty}>
                <Icon name="checkmark-circle-outline" size={48} color={Colors.success} />
                <Text style={s.emptyTitle}>All synced</Text>
              </View>
            )}
          </>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  cardHero: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    minHeight: 180,
    justifyContent: 'space-between',
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardType: {
    ...Typography.subhead,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1,
  },
  cardVirtualBadge: {
    ...Typography.caption2,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
    textTransform: 'none',
    letterSpacing: 0,
  },
  cardNumber: {
    ...Typography.title1,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 3,
    marginVertical: Spacing.m,
  },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  cardHolder: { ...Typography.subhead, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },
  cardExpiry: { ...Typography.subhead, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },
  cardStatusBadge: {
    position: 'absolute',
    top: Spacing.m,
    right: Spacing.m,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  cardStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  limitRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  limitCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  limitLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  limitValue: {
    ...Typography.caption1,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  limitTrack: { height: 4, backgroundColor: Colors.borderLight, borderRadius: BorderRadius.full },
  limitFill: {
    height: '100%',
    backgroundColor: SemanticColors.ride,
    borderRadius: BorderRadius.full,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginTop: Spacing.m,
    marginBottom: Spacing.m,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: SemanticColors.ride },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  simSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    marginBottom: Spacing.m,
  },
  simTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  simRow: { gap: Spacing.s },
  simBtn: {
    backgroundColor: SemanticColors.rideLight,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    alignItems: 'center',
  },
  simBtnText: { ...Typography.subhead, fontWeight: '700', color: SemanticColors.ride },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  infoLabel: { ...Typography.caption1, color: Colors.textSecondary },
  infoValue: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  empty: { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyTitle: { ...Typography.headline, color: Colors.textTertiary, marginTop: Spacing.s },
  emptySub: { ...Typography.subhead, color: Colors.textTertiary, marginTop: Spacing.xxs },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  txLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  txIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: { marginLeft: Spacing.s, flex: 1 },
  txMerchant: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  txDesc: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  txTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  txRight: { alignItems: 'flex-end' },
  txAmount: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  txStatusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.xxs,
  },
  txStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  offlineCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    marginBottom: Spacing.m,
  },
  offlineHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m },
  offlineTitle: { ...Typography.headline, color: Colors.textPrimary },
  offlineCount: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    marginBottom: Spacing.s,
  },
  syncBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  syncTime: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  offlineTx: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    padding: Spacing.ms,
    marginBottom: Spacing.xxs,
  },
  offlineTxMerchant: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },
  offlineTxAmount: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
});

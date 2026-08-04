import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import {
  createRequest,
  generateQuote,
  acceptQuote,
  estimateTotalCost,
  addSourcingNote,
  ConciergeRequest,
  ConciergeQuote,
  RequestCategory,
  FulfillmentSpeed,
} from '../../src/services/concierge';

const CATEGORIES: { key: RequestCategory; label: string; icon: string }[] = [
  { key: 'groceries', label: 'Groceries', icon: 'cart' },
  { key: 'electronics', label: 'Electronics', icon: 'laptop' },
  { key: 'clothing', label: 'Clothing', icon: 'shirt' },
  { key: 'medicine', label: 'Medicine', icon: 'medkit' },
  { key: 'gifts', label: 'Gifts', icon: 'gift' },
  { key: 'documents', label: 'Documents', icon: 'document' },
  { key: 'custom', label: 'Custom', icon: 'add' },
];

const SPEEDS: { key: FulfillmentSpeed; label: string; days: number }[] = [
  { key: 'economy', label: 'Economy', days: 14 },
  { key: 'standard', label: 'Standard', days: 10 },
  { key: 'express', label: 'Express', days: 5 },
  { key: 'priority', label: 'Priority', days: 2 },
];

export default function ConciergeScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<'request' | 'track' | 'remit'>('request');
  const [requests, setRequests] = useState<ConciergeRequest[]>([]);
  const [quotes, setQuotes] = useState<ConciergeQuote[]>([]);

  const [cat, setCat] = useState<RequestCategory>('groceries');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [budget, setBudget] = useState('');
  const [destCountry, setDestCountry] = useState('UK');
  const [destCity, setDestCity] = useState('London');
  const [recipient, setRecipient] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [speed, setSpeed] = useState<FulfillmentSpeed>('standard');

  const costEstimate = useMemo(() => {
    const b = parseFloat(budget) || 0;
    return b > 0
      ? estimateTotalCost({ itemCost: b, destinationCountry: destCountry, fulfillmentSpeed: speed })
      : null;
  }, [budget, destCountry, speed]);

  const handleSubmit = () => {
    if (!title || !budget) return;
    const req = createRequest({
      userId: 'usr_12345',
      userName: 'James M.',
      category: cat,
      title,
      description: desc || title,
      maxBudget: parseFloat(budget),
      destinationCountry: destCountry,
      destinationCity: destCity,
      recipientName: recipient || 'Self',
      recipientPhone: recipientPhone,
      fulfillmentSpeed: speed,
    });
    const quote = generateQuote(req);
    const accepted = acceptQuote(req, quote);
    setRequests((prev) => [accepted.request, ...prev]);
    setQuotes((prev) => [accepted.quote, ...prev]);
    setActiveTab('track');
    setTitle('');
    setDesc('');
    setBudget('');
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Concierge</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="headset" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <LinearGradient colors={['#004D40', '#80CBC4']} style={s.hero}>
        <Text style={s.heroTitle}>Shopping Concierge</Text>
        <Text style={s.heroSub}>We source, buy, pack & ship — anywhere in the world</Text>
      </LinearGradient>

      {/* Diaspora Remittance Banner */}
      <TouchableOpacity
        style={s.remitBanner}
        activeOpacity={0.8}
        onPress={() => setActiveTab('remit')}
      >
        <LinearGradient colors={['#065F46', '#34D399']} style={s.remitBannerGradient}>
          <Icon name="paper-plane" size={20} color={Colors.white} />
          <View style={s.remitBannerText}>
            <Text style={s.remitBannerTitle}>Send Money Home</Text>
            <Text style={s.remitBannerSub}>Fast & affordable diaspora remittance to Zimbabwe</Text>
          </View>
          <Icon name="chevron-forward" size={18} color="rgba(255,255,255,0.7)" />
        </LinearGradient>
      </TouchableOpacity>

      <View style={s.tabRow}>
        {(['request', 'track'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Icon
              name={tab === 'request' ? 'add-circle' : 'locate'}
              size={14}
              color={activeTab === tab ? Colors.white : Colors.textSecondary}
            />
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab === 'request' ? 'New Request' : `Track (${requests.length})`}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[s.tab, activeTab === 'remit' && s.tabActive]}
          onPress={() => setActiveTab('remit')}
        >
          <Icon
            name="paper-plane"
            size={14}
            color={activeTab === 'remit' ? Colors.white : Colors.textSecondary}
          />
          <Text style={[s.tabText, activeTab === 'remit' && s.tabTextActive]}>Remit</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'request' && (
          <>
            <View style={s.formCard}>
              <Text style={s.fieldLabel}>Category</Text>
              <View style={s.catRow}>
                {CATEGORIES.map((c) => (
                  <TouchableOpacity
                    key={c.key}
                    style={[s.catPill, cat === c.key && s.catPillActive]}
                    onPress={() => setCat(c.key)}
                  >
                    <Icon
                      name={c.icon}
                      size={14}
                      color={cat === c.key ? Colors.white : SemanticColors.shop}
                    />
                    <Text style={[s.catText, cat === c.key && s.catTextActive]}>{c.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.fieldLabel}>What do you need?</Text>
              <TextInput
                style={s.input}
                placeholder="e.g. MacBook Pro M3"
                placeholderTextColor={Colors.textTertiary}
                value={title}
                onChangeText={setTitle}
              />
              <TextInput
                style={[s.input, s.inputArea]}
                placeholder="Details (brand, size, color, etc.)"
                placeholderTextColor={Colors.textTertiary}
                value={desc}
                onChangeText={setDesc}
                multiline
              />

              <Text style={s.fieldLabel}>Max Budget ($)</Text>
              <TextInput
                style={s.input}
                placeholder="0.00"
                placeholderTextColor={Colors.textTertiary}
                value={budget}
                onChangeText={setBudget}
                keyboardType="numeric"
              />

              <Text style={s.fieldLabel}>Destination</Text>
              <TextInput
                style={s.input}
                placeholder="Country"
                placeholderTextColor={Colors.textTertiary}
                value={destCountry}
                onChangeText={setDestCountry}
              />
              <TextInput
                style={s.input}
                placeholder="City"
                placeholderTextColor={Colors.textTertiary}
                value={destCity}
                onChangeText={setDestCity}
              />

              <Text style={s.fieldLabel}>Recipient</Text>
              <TextInput
                style={s.input}
                placeholder="Full name"
                placeholderTextColor={Colors.textTertiary}
                value={recipient}
                onChangeText={setRecipient}
              />
              <TextInput
                style={s.input}
                placeholder="Phone number"
                placeholderTextColor={Colors.textTertiary}
                value={recipientPhone}
                onChangeText={setRecipientPhone}
                keyboardType="phone-pad"
              />

              <Text style={s.fieldLabel}>Shipping Speed</Text>
              <View style={s.speedRow}>
                {SPEEDS.map((sp) => (
                  <TouchableOpacity
                    key={sp.key}
                    style={[s.speedPill, speed === sp.key && s.speedPillActive]}
                    onPress={() => setSpeed(sp.key)}
                  >
                    <Text style={[s.speedText, speed === sp.key && s.speedTextActive]}>
                      {sp.label}
                    </Text>
                    <Text style={[s.speedDays, speed === sp.key && s.speedTextActive]}>
                      {sp.days} days
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {costEstimate && (
                <View style={s.estCard}>
                  <Text style={s.estTitle}>Estimated Cost</Text>
                  <View style={s.estRow}>
                    <Text style={s.estLabel}>Item</Text>
                    <Text style={s.estValue}>${costEstimate.itemCost.toFixed(2)}</Text>
                  </View>
                  <View style={s.estRow}>
                    <Text style={s.estLabel}>Service Fee (12%)</Text>
                    <Text style={s.estValue}>${costEstimate.serviceFee.toFixed(2)}</Text>
                  </View>
                  <View style={s.estRow}>
                    <Text style={s.estLabel}>Shipping</Text>
                    <Text style={s.estValue}>${costEstimate.shippingCost.toFixed(2)}</Text>
                  </View>
                  <View style={[s.estRow, s.estTotal]}>
                    <Text style={s.estTotalLabel}>Total</Text>
                    <Text style={s.estTotalValue}>${costEstimate.total.toFixed(2)}</Text>
                  </View>
                  <Text style={s.estDelivery}>
                    Estimated delivery: {costEstimate.estimatedDays} days
                  </Text>
                </View>
              )}

              <TouchableOpacity style={s.submitBtn} onPress={handleSubmit}>
                <Icon name="paper-plane" size={18} color={Colors.white} />
                <Text style={s.submitBtnText}>Submit Request</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {activeTab === 'track' && (
          <>
            {requests.length === 0 ? (
              <View style={s.empty}>
                <Icon name="cube-outline" size={48} color={SemanticColors.shop} />
                <Text style={s.emptyTitle}>No requests yet</Text>
                <Text style={s.emptySub}>Submit your first concierge request above</Text>
              </View>
            ) : (
              requests.map((req, idx) => {
                const q = quotes[idx];
                return (
                  <View key={req.requestId} style={s.trackCard}>
                    <View style={s.trackHeader}>
                      <Text style={s.trackTitle}>{req.title}</Text>
                      <View
                        style={[
                          s.trackBadge,
                          {
                            backgroundColor:
                              req.status === 'sourcing'
                                ? SemanticColors.shopLight
                                : req.status === 'shipped'
                                  ? Colors.successLight
                                  : SemanticColors.eatLight,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            s.trackBadgeText,
                            {
                              color:
                                req.status === 'sourcing'
                                  ? SemanticColors.shop
                                  : req.status === 'shipped'
                                    ? Colors.success
                                    : SemanticColors.eat,
                            },
                          ]}
                        >
                          {req.status}
                        </Text>
                      </View>
                    </View>
                    <View style={s.trackDetails}>
                      <View style={s.trackDetailRow}>
                        <Icon name="location" size={14} color={SemanticColors.shop} />
                        <Text style={s.trackDetailText}>
                          {req.destinationCity}, {req.destinationCountry}
                        </Text>
                      </View>
                      <View style={s.trackDetailRow}>
                        <Icon name="speedometer" size={14} color={SemanticColors.shop} />
                        <Text style={s.trackDetailText}>{req.fulfillmentSpeed}</Text>
                      </View>
                      {q && (
                        <View style={s.trackDetailRow}>
                          <Icon name="cash" size={14} color={Colors.success} />
                          <Text style={s.trackDetailText}>${q.total.toFixed(2)} total</Text>
                        </View>
                      )}
                    </View>
                    {req.estimatedDelivery && (
                      <Text style={s.trackEta}>
                        Estimated delivery: {new Date(req.estimatedDelivery).toLocaleDateString()}
                      </Text>
                    )}
                    {req.trackingNumber && (
                      <View style={s.trackTracking}>
                        <Icon name="locate" size={16} color={Colors.success} />
                        <Text style={s.trackTrackingText}>{req.trackingNumber}</Text>
                      </View>
                    )}
                  </View>
                );
              })
            )}
          </>
        )}

        {activeTab === 'remit' && (
          <>
            <View style={s.remitCard}>
              <LinearGradient colors={['#064E3B', '#2E7D32']} style={s.remitHero}>
                <Icon name="globe" size={36} color={Colors.white} />
                <Text style={s.remitHeroTitle}>Diaspora Remittance</Text>
                <Text style={s.remitHeroSub}>
                  Send money to Zimbabwe from anywhere in the world
                </Text>
              </LinearGradient>

              <View style={s.remitRateCard}>
                <Icon name="trending-up" size={20} color={Colors.success} />
                <View style={s.remitRateInfo}>
                  <Text style={s.remitRateLabel}>Current Rate</Text>
                  <Text style={s.remitRateValue}>1 USD = 13,450 ZiG</Text>
                </View>
              </View>

              <Text style={s.remitSectionTitle}>Popular corridors</Text>
              <View style={s.remitCorridors}>
                <TouchableOpacity
                  style={s.remitCorridor}
                  activeOpacity={0.7}
                  onPress={() => router.push('/wallet/send')}
                >
                  <Icon name="flag" size={18} color={SemanticColors.errands} />
                  <View style={s.remitCorridorInfo}>
                    <Text style={s.remitCorridorTitle}>UK → Zimbabwe</Text>
                    <Text style={s.remitCorridorSub}>GBP to ZiG • 1-2 days</Text>
                  </View>
                  <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.remitCorridor}
                  activeOpacity={0.7}
                  onPress={() => router.push('/wallet/send')}
                >
                  <Icon name="flag" size={18} color={SemanticColors.ride} />
                  <View style={s.remitCorridorInfo}>
                    <Text style={s.remitCorridorTitle}>USA → Zimbabwe</Text>
                    <Text style={s.remitCorridorSub}>USD to ZiG • 1-3 days</Text>
                  </View>
                  <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.remitCorridor}
                  activeOpacity={0.7}
                  onPress={() => router.push('/wallet/send')}
                >
                  <Icon name="flag" size={18} color={SemanticColors.shop} />
                  <View style={s.remitCorridorInfo}>
                    <Text style={s.remitCorridorTitle}>EU → Zimbabwe</Text>
                    <Text style={s.remitCorridorSub}>EUR to ZiG • 2-4 days</Text>
                  </View>
                  <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={s.remitCta}
                activeOpacity={0.8}
                onPress={() => router.push('/wallet/send')}
              >
                <Icon name="paper-plane" size={20} color={Colors.white} />
                <Text style={s.remitCtaText}>Send Money Now</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.diasporaLink}
                activeOpacity={0.7}
                onPress={() => router.push('/diaspora' as any)}
              >
                <Icon name="globe" size={18} color={SemanticColors.shop} />
                <Text style={s.diasporaLinkText}>
                  Full Diaspora Hub — stablecoin wallet & family fund
                </Text>
                <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
              </TouchableOpacity>
            </View>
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
  hero: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
  },

  /* Remittance Banner */
  remitBanner: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.s,
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
  },
  remitBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    padding: Spacing.ms,
  },
  remitBannerText: { flex: 1 },
  remitBannerTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  remitBannerSub: {
    ...Typography.caption2,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0,
    textTransform: 'none',
  },

  /* Remittance Tab */
  remitCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.md,
  },
  remitHero: { alignItems: 'center', padding: Spacing.l, gap: Spacing.s },
  remitHeroTitle: { ...Typography.title2, fontWeight: '800', color: Colors.white },
  remitHeroSub: { ...Typography.subhead, color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  remitRateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    backgroundColor: Colors.successLight,
    padding: Spacing.ms,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.m,
    borderRadius: BorderRadius.m,
  },
  remitRateInfo: { flex: 1 },
  remitRateLabel: {
    ...Typography.caption2,
    color: Colors.textSecondary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  remitRateValue: { ...Typography.headline, fontWeight: '700', color: Colors.success },
  remitSectionTitle: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.m,
    marginBottom: Spacing.s,
  },
  remitCorridors: { marginHorizontal: Spacing.m, gap: Spacing.s, marginBottom: Spacing.m },
  remitCorridor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    backgroundColor: Colors.surfaceSecondary,
    padding: Spacing.ms,
    borderRadius: BorderRadius.m,
  },
  remitCorridorInfo: { flex: 1 },
  remitCorridorTitle: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  remitCorridorSub: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  remitCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.success,
    paddingVertical: Spacing.ms,
    marginHorizontal: Spacing.m,
    marginBottom: Spacing.l,
    borderRadius: BorderRadius.m,
    minHeight: 48,
  },
  remitCtaText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },

  diasporaLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    marginBottom: Spacing.l,
  },
  diasporaLinkText: {
    flex: 1,
    ...Typography.subhead,
    color: SemanticColors.shop,
    fontWeight: '600',
  },

  heroTitle: {
    ...Typography.title2,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: Spacing.xxs,
  },
  heroSub: { ...Typography.subhead, color: 'rgba(255,255,255,0.85)' },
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
  tabActive: { backgroundColor: SemanticColors.shop },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  fieldLabel: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.s,
  },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s, marginBottom: Spacing.m },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.shopLight,
  },
  catPillActive: { backgroundColor: SemanticColors.shop },
  catText: { ...Typography.caption1, fontWeight: '600', color: SemanticColors.shop },
  catTextActive: { color: Colors.white },
  input: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    ...Typography.subhead,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
    minHeight: 48,
  },
  inputArea: { height: 80, textAlignVertical: 'top', paddingTop: Spacing.ms },
  speedRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  speedPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  speedPillActive: { backgroundColor: SemanticColors.shop, borderColor: SemanticColors.shop },
  speedText: {
    ...Typography.caption2,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  speedDays: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  speedTextActive: { color: Colors.white },
  estCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  estTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  estRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.xxs },
  estLabel: { ...Typography.caption1, color: Colors.textSecondary },
  estValue: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  estTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.s,
    marginTop: Spacing.xs,
  },
  estTotalLabel: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  estTotalValue: { ...Typography.subhead, fontWeight: '800', color: SemanticColors.shop },
  estDelivery: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.s,
    textTransform: 'none',
    letterSpacing: 0,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.shop,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    minHeight: 48,
  },
  submitBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyTitle: { ...Typography.headline, color: Colors.textTertiary, marginTop: Spacing.s },
  emptySub: { ...Typography.subhead, color: Colors.textTertiary, marginTop: Spacing.xxs },
  trackCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  trackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  trackTitle: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary, flex: 1 },
  trackBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  trackBadgeText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'capitalize',
    letterSpacing: 0,
  },
  trackDetails: { marginBottom: Spacing.s },
  trackDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xxs,
  },
  trackDetailText: { ...Typography.caption1, color: Colors.textSecondary },
  trackEta: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxs,
    textTransform: 'none',
    letterSpacing: 0,
  },
  trackTracking: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.s,
    padding: Spacing.s,
  },
  trackTrackingText: { ...Typography.caption1, fontWeight: '700', color: Colors.success },
});

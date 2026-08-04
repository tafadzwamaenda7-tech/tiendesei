import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';
import { StatusBadge, Badge } from '../../../src/components/Badge';
import Colors, { SemanticColors } from '../../../src/theme/colors';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';

type VendorTab = 'listings' | 'orders' | 'inbox' | 'earnings';

const LISTINGS = [
  {
    id: 'L-001',
    name: 'iPhone 15 Pro Max',
    price: 1299,
    views: 234,
    favorites: 18,
    status: 'active' as const,
    iconName: 'phone-portrait',
    category: 'Electronics',
    created: 'Jul 1, 2026',
  },
  {
    id: 'L-002',
    name: 'MacBook Air M3',
    price: 1099,
    views: 189,
    favorites: 12,
    status: 'active' as const,
    iconName: 'laptop',
    category: 'Electronics',
    created: 'Jun 15, 2026',
  },
  {
    id: 'L-003',
    name: 'AirPods Pro 2',
    price: 249,
    views: 312,
    favorites: 25,
    status: 'active' as const,
    iconName: 'headset',
    category: 'Electronics',
    created: 'Jul 10, 2026',
  },
  {
    id: 'L-004',
    name: 'iPad Air',
    price: 599,
    views: 156,
    favorites: 8,
    status: 'draft' as const,
    iconName: 'tablet-portrait',
    category: 'Electronics',
    created: 'Jul 20, 2026',
  },
  {
    id: 'L-005',
    name: 'Samsung TV 65"',
    price: 500,
    views: 89,
    favorites: 3,
    status: 'archived' as const,
    iconName: 'tv',
    category: 'Electronics',
    created: 'May 1, 2026',
  },
];

const ORDERS: {
  id: string;
  buyer: string;
  buyerPhone: string;
  item: string;
  qty: number;
  total: number;
  status: string;
  address: string;
  date: string;
  tracking?: string;
}[] = [
  {
    id: '#VEN-401',
    buyer: 'Chiedza M.',
    buyerPhone: '+263 77 111 2222',
    item: 'iPhone 15 Pro Max',
    qty: 1,
    total: 1299,
    status: 'pending',
    address: '123 Main St, Harare',
    date: 'Jul 28, 2026',
  },
  {
    id: '#VEN-402',
    buyer: 'Tendai K.',
    buyerPhone: '+263 77 333 4444',
    item: 'MacBook Air M3',
    qty: 1,
    total: 1099,
    status: 'confirmed',
    address: '456 High St, Harare',
    date: 'Jul 27, 2026',
    tracking: 'TRK-124',
  },
  {
    id: '#VEN-403',
    buyer: 'Farai N.',
    buyerPhone: '+263 77 555 6666',
    item: 'AirPods Pro 2',
    qty: 2,
    total: 498,
    status: 'shipped',
    address: '789 Elm St, Harare',
    date: 'Jul 26, 2026',
    tracking: 'TRK-125',
  },
  {
    id: '#VEN-404',
    buyer: 'Grace M.',
    buyerPhone: '+263 77 777 8888',
    item: 'Phone Case',
    qty: 1,
    total: 15,
    status: 'completed',
    address: '321 Oak St, Harare',
    date: 'Jul 25, 2026',
  },
];

const INBOX = [
  {
    id: 'MSG-001',
    buyer: 'Tinashe M.',
    phone: '+263 77 123 4567',
    message: 'Is the iPhone 15 Pro Max still available? I can pick it up today.',
    listing: 'iPhone 15 Pro Max',
    time: '2 mins ago',
    read: false,
  },
  {
    id: 'MSG-002',
    buyer: 'Sarah T.',
    phone: '+263 77 987 6543',
    message: 'Can you deliver to Borrowdale? Willing to pay extra for delivery.',
    listing: 'MacBook Air M3',
    time: '1 hour ago',
    read: false,
  },
  {
    id: 'MSG-003',
    buyer: 'Tendai R.',
    phone: '+263 77 456 7890',
    message: 'Thanks for the quick delivery! The iPhone is perfect.',
    listing: 'iPhone 15 Pro Max',
    time: 'Yesterday',
    read: true,
  },
  {
    id: 'MSG-004',
    buyer: 'Chiedza M.',
    phone: '+263 77 111 2222',
    message: 'Do you have the iPad Air in Space Gray?',
    listing: 'iPad Air',
    time: '2 days ago',
    read: true,
  },
];

const EARNINGS = {
  total: 8950,
  pending: 1299,
  payouts: [
    { date: 'Jul 15, 2026', amount: 3200, status: 'completed' as const },
    { date: 'Jul 8, 2026', amount: 2500, status: 'completed' as const },
    { date: 'Jul 1, 2026', amount: 1800, status: 'completed' as const },
  ],
  nextPayout: 'Aug 1, 2026',
  method: 'EcoCash',
  details: '0774567890',
};

const WHATSAPP_TEMPLATES = [
  "We're open! Check out my latest listings.",
  'New arrivals! Just listed: iPhone 15 Pro Max.',
  'Flash sale! 10% off electronics this weekend.',
  'Available now! Order for same-day delivery in Harare.',
];

const vendorColor = SemanticColors.bills;
const vendorLight = SemanticColors.billsLight;

export default function VendorDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user } = useApp();
  const [activeTab, setActiveTab] = useState<VendorTab>('listings');
  const [orders, setOrders] = useState(ORDERS);
  const [listings, setListings] = useState(LISTINGS);
  const [selectedMsg, setSelectedMsg] = useState<(typeof INBOX)[0] | null>(null);
  const [showNewListing, setShowNewListing] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);
  const [listingStatus, setListingStatus] = useState<'all' | 'active' | 'draft' | 'archived'>(
    'all'
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={100} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 8,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
          ))}
        </View>
        <SkeletonLoader
          width="60%"
          height={18}
          style={{ marginLeft: Spacing.m, marginBottom: Spacing.s }}
        />
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const advanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const next =
          o.status === 'pending'
            ? 'confirmed'
            : o.status === 'confirmed'
              ? 'shipped'
              : o.status === 'shipped'
                ? 'completed'
                : o.status;
        return { ...o, status: next };
      })
    );
  };

  const toggleListingStatus = (listingId: string, newStatus: 'active' | 'draft' | 'archived') => {
    setListings((prev) => prev.map((l) => (l.id === listingId ? { ...l, status: newStatus } : l)));
  };

  const filteredListings =
    listingStatus === 'all' ? listings : listings.filter((l) => l.status === listingStatus);

  const unreadCount = INBOX.filter((m) => !m.read).length;
  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed');

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerCard}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
              <Icon name="chevron-back" size={20} color={Colors.textInverse} />
            </TouchableOpacity>
            <View style={s.headerTextWrap}>
              <Text style={s.greeting}>{getGreeting()}</Text>
              <View style={s.nameRow}>
                <Text style={s.providerName}>{user.name}</Text>
                <View style={s.verifiedBadge}>
                  <Icon name="checkmark-circle" size={14} color={Colors.success} />
                  <Text style={s.verifiedText}>Verified</Text>
                </View>
              </View>
            </View>
            <RoleSwitcher />
            <TouchableOpacity
              onPress={() => setShowWhatsApp(true)}
              activeOpacity={0.7}
              style={s.whatsappBtn}
            >
              <Icon name="logo-whatsapp" size={20} color={Colors.textInverse} family="ionicons" />
            </TouchableOpacity>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.infoLight }]}>
                <Icon name="bag-handle" size={18} color={Colors.info} />
              </View>
              <Text style={s.statAmount}>
                {listings.filter((l) => l.status === 'active').length}
              </Text>
              <Text style={s.statLabel}>Active</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.warningLight }]}>
                <Icon name="cart" size={18} color={Colors.warning} />
              </View>
              <Text style={s.statAmount}>{pendingOrders.length}</Text>
              <Text style={s.statLabel}>Pending</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statAmount}>${EARNINGS.total.toLocaleString()}</Text>
              <Text style={s.statLabel}>Earned</Text>
            </View>
          </View>
        </View>

        <View style={s.tabRow}>
          {[
            {
              key: 'listings' as VendorTab,
              label: 'Listings',
              count: listings.filter((l) => l.status === 'active').length,
            },
            { key: 'orders' as VendorTab, label: 'Orders', count: pendingOrders.length },
            { key: 'inbox' as VendorTab, label: 'Inbox', count: unreadCount },
            { key: 'earnings' as VendorTab, label: 'Earnings' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[s.tab, activeTab === tab.key && s.tabActive]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.7}
            >
              <Text style={[s.tabText, activeTab === tab.key && s.tabTabTextActive]}>
                {tab.label}
              </Text>
              {tab.count !== undefined && tab.count > 0 && (
                <View style={s.tabBadge}>
                  <Text style={s.tabBadgeText}>{tab.count}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'listings' && (
          <View style={s.section}>
            <View style={s.filterRow}>
              {(['all', 'active', 'draft', 'archived'] as const).map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[s.filterChip, listingStatus === f && s.filterChipActive]}
                  onPress={() => setListingStatus(f)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.filterChipText, listingStatus === f && s.filterChipTextActive]}>
                    {f.charAt(0).toUpperCase() + f.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {filteredListings.map((item) => (
              <View key={item.id} style={s.listingCard}>
                <View style={s.listingTop}>
                  <View style={[s.listingImage, { backgroundColor: vendorLight }]}>
                    <Icon name={item.iconName} size={24} color={vendorColor} />
                  </View>
                  <View style={s.listingInfo}>
                    <Text style={s.listingName}>{item.name}</Text>
                    <Text style={s.listingPrice}>${item.price.toLocaleString()}</Text>
                    <Text style={s.listingCategory}>{item.category}</Text>
                  </View>
                  <StatusBadge status={item.status} />
                </View>
                <View style={s.listingMeta}>
                  <View style={s.metaItem}>
                    <Icon name="eye" size={12} color={Colors.textTertiary} />
                    <Text style={s.metaText}>{item.views}</Text>
                  </View>
                  <View style={s.metaItem}>
                    <Icon name="heart" size={12} color={Colors.textTertiary} />
                    <Text style={s.metaText}>{item.favorites}</Text>
                  </View>
                  <Text style={s.metaDate}>{item.created}</Text>
                </View>
                <View style={s.listingActions}>
                  <Button
                    title="Edit"
                    variant="ghost"
                    size="small"
                    fullWidth={false}
                    onPress={() => {}}
                  />
                  {item.status !== 'active' && (
                    <Button
                      title="Publish"
                      variant="primary"
                      size="small"
                      fullWidth={false}
                      onPress={() => toggleListingStatus(item.id, 'active')}
                    />
                  )}
                  {item.status === 'active' && (
                    <Button
                      title="Archive"
                      variant="outline"
                      size="small"
                      fullWidth={false}
                      onPress={() => toggleListingStatus(item.id, 'archived')}
                    />
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'orders' && (
          <View style={s.section}>
            {orders.map((order, i) => (
              <View key={order.id} style={s.card}>
                <View style={[s.cardAccent, { backgroundColor: vendorColor }]} />
                <View style={s.orderTop}>
                  <View>
                    <Text style={s.orderId}>{order.id}</Text>
                    <Text style={s.orderBuyer}>
                      {order.buyer} • {order.buyerPhone}
                    </Text>
                  </View>
                  <StatusBadge status={order.status} />
                </View>
                <Text style={s.orderItem}>
                  {order.item} x{order.qty}
                </Text>
                <Text style={s.orderAddress}>{order.address}</Text>
                {order.tracking && <Text style={s.orderTracking}>Tracking: {order.tracking}</Text>}
                <View style={s.orderBottom}>
                  <Text style={s.orderTotal}>${order.total.toLocaleString()}</Text>
                  {order.status !== 'completed' && order.status !== 'cancelled' && (
                    <Button
                      title={
                        order.status === 'pending'
                          ? 'Confirm'
                          : order.status === 'confirmed'
                            ? 'Ship'
                            : 'Mark Complete'
                      }
                      variant="primary"
                      size="small"
                      fullWidth={false}
                      onPress={() => advanceOrderStatus(order.id)}
                    />
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'inbox' && (
          <View style={s.section}>
            {INBOX.length === 0 ? (
              <View style={s.emptyState}>
                <Icon name="chatbubbles" size={48} color={Colors.textMuted} />
                <Text style={s.emptyTitle}>No messages yet</Text>
                <Text style={s.emptySubtitle}>Buyer inquiries will appear here</Text>
              </View>
            ) : (
              INBOX.map((msg) => (
                <TouchableOpacity
                  key={msg.id}
                  style={s.msgCard}
                  onPress={() => setSelectedMsg(msg)}
                  activeOpacity={0.7}
                >
                  <View style={[s.msgDot, !msg.read && s.msgDotUnread]} />
                  <View style={s.msgContent}>
                    <View style={s.msgTop}>
                      <Text style={s.msgBuyer}>{msg.buyer}</Text>
                      <Text style={s.msgTime}>{msg.time}</Text>
                    </View>
                    <Text style={s.msgListing}>Re: {msg.listing}</Text>
                    <Text style={s.msgText} numberOfLines={2}>
                      {msg.message}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {activeTab === 'earnings' && (
          <View style={s.section}>
            <View style={s.earningsHero}>
              <Text style={s.earningsHeroLabel}>Total Earnings</Text>
              <Text style={s.earningsHeroAmount}>${EARNINGS.total.toLocaleString()}</Text>
              <View style={s.earningsHeroRow}>
                <View style={s.earningsHeroItem}>
                  <Text style={s.heroItemLabel}>Pending</Text>
                  <Text style={s.heroItemValue}>${EARNINGS.pending.toLocaleString()}</Text>
                </View>
                <View style={s.earningsHeroItem}>
                  <Text style={s.heroItemLabel}>Next Payout</Text>
                  <Text style={s.heroItemValue}>{EARNINGS.nextPayout}</Text>
                </View>
              </View>
              <View style={s.payoutMethod}>
                <Icon name="card" size={16} color={Colors.textInverse} />
                <Text style={s.payoutMethodText}>
                  {EARNINGS.method} • {EARNINGS.details}
                </Text>
              </View>
            </View>

            <Text style={s.sectionTitle}>Payout History</Text>
            {EARNINGS.payouts.map((p, i) => (
              <View key={i} style={s.payoutRow}>
                <View style={s.payoutLeft}>
                  <View style={[s.payoutIcon, { backgroundColor: Colors.successLight }]}>
                    <Icon name="cash" size={16} color={Colors.success} />
                  </View>
                  <View>
                    <Text style={s.payoutAmount}>${p.amount.toLocaleString()}</Text>
                    <Text style={s.payoutDate}>{p.date}</Text>
                  </View>
                </View>
                <StatusBadge status={p.status === 'completed' ? 'active' : 'pending'} />
              </View>
            ))}
          </View>
        )}

        <View style={s.bottomSpacer} />
      </ScrollView>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setShowNewListing(true)}
        style={s.fabWrapper}
      >
        <View style={s.fab}>
          <Icon name="add" size={28} color={Colors.textInverse} />
        </View>
      </TouchableOpacity>

      <Modal visible={!!selectedMsg} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            {selectedMsg && (
              <>
                <View style={s.modalHeader}>
                  <TouchableOpacity onPress={() => setSelectedMsg(null)} activeOpacity={0.7}>
                    <Icon name="close" size={24} color={Colors.textPrimary} />
                  </TouchableOpacity>
                  <View>
                    <Text style={s.modalTitle}>{selectedMsg.buyer}</Text>
                    <Text style={s.modalSubtitle}>{selectedMsg.phone}</Text>
                  </View>
                  <View style={{ width: 24 }} />
                </View>
                <View style={s.modalBody}>
                  <View style={s.msgDetailCard}>
                    <View style={s.typeBadge}>
                      <Text style={s.typeBadgeText}>{selectedMsg.listing}</Text>
                    </View>
                    <Text style={s.msgDetailText}>{selectedMsg.message}</Text>
                    <Text style={s.msgDetailTime}>{selectedMsg.time}</Text>
                  </View>
                  <View style={s.msgActions}>
                    <Button
                      title="Reply via Chat"
                      variant="primary"
                      fullWidth={false}
                      onPress={() => {}}
                    />
                    <Button
                      title="Call Buyer"
                      variant="outline"
                      fullWidth={false}
                      onPress={() => {}}
                    />
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal visible={showWhatsApp} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <TouchableOpacity onPress={() => setShowWhatsApp(false)} activeOpacity={0.7}>
                <Icon name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={s.modalTitle}>WhatsApp Status</Text>
              <View style={{ width: 24 }} />
            </View>
            <View style={s.modalBody}>
              <Text style={s.whatsappInfo}>
                Post a status update to your WhatsApp contacts to let them know you're open for
                business.
              </Text>
              {WHATSAPP_TEMPLATES.map((tpl, i) => (
                <TouchableOpacity key={i} style={s.whatsappTemplate} activeOpacity={0.7}>
                  <View style={s.templateLeft}>
                    <View style={s.templateIcon}>
                      <Icon
                        name="logo-whatsapp"
                        size={20}
                        color={Colors.success}
                        family="ionicons"
                      />
                    </View>
                    <Text style={s.templateText}>{tpl}</Text>
                  </View>
                  <Icon name="arrow-forward" size={16} color={Colors.textTertiary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showNewListing} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <TouchableOpacity onPress={() => setShowNewListing(false)} activeOpacity={0.7}>
                <Icon name="close" size={24} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={s.modalTitle}>New Listing</Text>
              <View style={{ width: 24 }} />
            </View>
            <View style={s.modalBody}>
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Product Name</Text>
                <TextInput
                  style={s.formInput}
                  placeholder="e.g. iPhone 15 Pro Max"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Price (USD)</Text>
                <TextInput
                  style={s.formInput}
                  placeholder="e.g. 1299"
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="numeric"
                />
              </View>
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Category</Text>
                <TextInput
                  style={s.formInput}
                  placeholder="e.g. Electronics"
                  placeholderTextColor={Colors.textTertiary}
                />
              </View>
              <View style={s.formGroup}>
                <Text style={s.formLabel}>Description</Text>
                <TextInput
                  style={[s.formInput, s.formTextarea]}
                  placeholder="Describe your product..."
                  placeholderTextColor={Colors.textTertiary}
                  multiline
                  numberOfLines={4}
                />
              </View>
              <View style={s.formActions}>
                <Button
                  title="Save as Draft"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => setShowNewListing(false)}
                />
                <Button
                  title="Publish Now"
                  variant="primary"
                  fullWidth={false}
                  onPress={() => setShowNewListing(false)}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  content: { paddingBottom: 120 },
  headerCard: {
    backgroundColor: SemanticColors.bills,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.s,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: { flex: 1, marginLeft: Spacing.s },
  greeting: {
    ...Typography.subhead,
    color: Colors.textInverse,
    opacity: 0.7,
    marginBottom: Spacing.xxs,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  providerName: { ...Typography.title1, color: Colors.textInverse },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22,163,74,0.2)',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xxxs,
  },
  verifiedText: { ...Typography.caption2, color: Colors.white, fontWeight: '600' },
  whatsappBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingHorizontal: Spacing.ml,
    marginTop: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.l,
    padding: Spacing.ms,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statAmount: { ...Typography.headline, color: Colors.textInverse },
  statLabel: { ...Typography.caption1, color: Colors.textInverse, opacity: 0.7 },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.m,
    marginTop: Spacing.ms,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.s,
    gap: Spacing.xs,
    minHeight: 44,
  },
  tabActive: { backgroundColor: Colors.surface },
  tabText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '500' },
  tabTabTextActive: { color: Colors.textPrimary, fontWeight: '600' },
  tabBadge: {
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  tabBadgeText: { fontSize: 11, fontWeight: '700', color: Colors.white },
  section: { marginTop: Spacing.l, paddingHorizontal: Spacing.m },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.ms },
  filterRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.ms },
  filterChip: {
    paddingVertical: Spacing.xxs,
    paddingHorizontal: Spacing.ms,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  filterChipActive: { backgroundColor: vendorColor },
  filterChipText: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '500' },
  filterChipTextActive: { color: Colors.white, fontWeight: '600' },
  listingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listingTop: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.s },
  listingImage: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listingInfo: { flex: 1 },
  listingName: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  listingPrice: { ...Typography.headline, color: vendorColor, marginTop: Spacing.xxxs },
  listingCategory: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  listingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    marginBottom: Spacing.s,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  metaText: { ...Typography.caption1, color: Colors.textTertiary },
  metaDate: { ...Typography.caption1, color: Colors.textTertiary, marginLeft: 'auto' },
  listingActions: { flexDirection: 'row', gap: Spacing.s },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: BorderRadius.l,
    borderBottomLeftRadius: BorderRadius.l,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
    marginLeft: Spacing.ms,
  },
  orderId: { ...Typography.headline, color: Colors.textPrimary },
  orderBuyer: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  orderItem: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxs,
    marginLeft: Spacing.ms,
  },
  orderAddress: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginLeft: Spacing.ms,
    marginBottom: Spacing.xxs,
  },
  orderTracking: {
    ...Typography.caption1,
    color: Colors.info,
    marginLeft: Spacing.ms,
    marginBottom: Spacing.xxs,
  },
  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: Spacing.ms,
  },
  orderTotal: { ...Typography.headline, color: Colors.success },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: Spacing.s },
  emptyTitle: { ...Typography.title3, color: Colors.textPrimary },
  emptySubtitle: { ...Typography.subhead, color: Colors.textTertiary },
  msgCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
  },
  msgDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  msgDotUnread: { backgroundColor: vendorColor },
  msgContent: { flex: 1 },
  msgTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxs,
  },
  msgBuyer: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  msgTime: { ...Typography.caption1, color: Colors.textTertiary },
  msgListing: {
    ...Typography.caption1,
    color: vendorColor,
    fontWeight: '500',
    marginBottom: Spacing.xxs,
  },
  msgText: { ...Typography.subhead, color: Colors.textSecondary, lineHeight: 20 },
  earningsHero: {
    backgroundColor: vendorColor,
    borderRadius: BorderRadius.l,
    padding: Spacing.ml,
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  earningsHeroLabel: { ...Typography.subhead, color: Colors.textInverse, opacity: 0.8 },
  earningsHeroAmount: {
    ...Typography.largeTitle,
    color: Colors.textInverse,
    fontWeight: '700',
    marginVertical: Spacing.s,
  },
  earningsHeroRow: { flexDirection: 'row', gap: Spacing.xl, marginBottom: Spacing.ms },
  earningsHeroItem: { alignItems: 'center' },
  heroItemLabel: { ...Typography.caption1, color: Colors.textInverse, opacity: 0.7 },
  heroItemValue: { ...Typography.headline, color: Colors.textInverse, marginTop: Spacing.xxxs },
  payoutMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.s,
  },
  payoutMethodText: { ...Typography.caption1, color: Colors.textInverse },
  payoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  payoutLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  payoutIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  payoutAmount: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  payoutDate: { ...Typography.caption1, color: Colors.textTertiary },
  typeBadge: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    alignSelf: 'flex-start',
  },
  typeBadgeText: { ...Typography.caption2, color: Colors.primary, fontWeight: '600' },
  fabWrapper: { position: 'absolute', bottom: 30, right: 20, zIndex: 100 },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: vendorColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSpacer: { height: 100 },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '80%',
    paddingBottom: Spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { ...Typography.title3, color: Colors.textPrimary },
  modalSubtitle: { ...Typography.caption1, color: Colors.textTertiary },
  modalBody: { padding: Spacing.ml },
  msgDetailCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    gap: Spacing.s,
    marginBottom: Spacing.l,
  },
  msgDetailText: { ...Typography.callout, color: Colors.textPrimary, lineHeight: 22 },
  msgDetailTime: { ...Typography.caption1, color: Colors.textTertiary },
  msgActions: { flexDirection: 'row', gap: Spacing.s },
  whatsappInfo: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    marginBottom: Spacing.m,
    lineHeight: 20,
  },
  whatsappTemplate: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  templateLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  templateIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  templateText: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },
  formGroup: { marginBottom: Spacing.ms },
  formLabel: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  formInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 48,
    ...Typography.callout,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  formTextarea: { height: 100, paddingVertical: Spacing.s, textAlignVertical: 'top' },
  formActions: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.l },
});

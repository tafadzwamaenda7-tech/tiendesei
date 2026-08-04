import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { BorderRadius, Shadow, Spacing, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { Toast } from '../../src/components/Toast';

const GROUP_CART = {
  id: 'gc1',
  name: 'Weekend Braai',
  owner: { name: 'You', avatar: 'YO' },
  createdAt: '2 hours ago',
  shareCode: 'BRAAI-2026',
};

const INITIAL_PARTICIPANTS = [
  { id: 'p1', name: 'You', avatar: 'YO', amount: 45.0, color: Colors.primary },
  { id: 'p2', name: 'Rudo M.', avatar: 'RM', amount: 32.5, color: Colors.info },
  { id: 'p3', name: 'Tatenda K.', avatar: 'TK', amount: 28.0, color: Colors.success },
];

const INITIAL_ITEMS = [
  { id: 'i1', name: 'Braai Pack (1kg)', qty: 2, price: 25.0, addedBy: 'p1', shop: 'OK Zimbabwe' },
  {
    id: 'i2',
    name: 'Bread Rolls (12pk)',
    qty: 3,
    price: 4.5,
    addedBy: 'p2',
    shop: 'Takada Yashumbumba',
  },
  { id: 'i3', name: 'Cool Drink 2L', qty: 4, price: 2.0, addedBy: 'p1', shop: 'OK Zimbabwe' },
  { id: 'i4', name: 'Chips (Large)', qty: 2, price: 3.5, addedBy: 'p3', shop: 'Electrosales' },
  { id: 'i5', name: 'Salad Mix', qty: 1, price: 5.0, addedBy: 'p2', shop: 'Takada Yashumbumba' },
  { id: 'i6', name: 'Charcoal 5kg', qty: 1, price: 8.0, addedBy: 'p3', shop: 'OK Zimbabwe' },
];

interface SharedCartItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  addedBy: string;
  shop: string;
  included: boolean;
}

interface Participant {
  id: string;
  name: string;
  avatar: string;
  amount: number;
  color: string;
}

export default function CartSharingScreen() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const safeBack = useSafeBack();
  const { addToCart } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const [cartItems, setCartItems] = useState<SharedCartItem[]>(
    INITIAL_ITEMS.map((item) => ({ ...item, included: true }))
  );
  const [participants] = useState<Participant[]>(INITIAL_PARTICIPANTS);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const total = cartItems.filter((i) => i.included).reduce((sum, i) => sum + i.price * i.qty, 0);

  const includedCount = cartItems.filter((i) => i.included).length;

  const toggleItem = useCallback((id: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, included: !item.included } : item))
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
    setToastMessage('Item removed');
    setToastVisible(true);
  }, []);

  const handleCheckout = useCallback(() => {
    cartItems
      .filter((i) => i.included)
      .forEach((item) => {
        addToCart({
          id: item.id,
          name: item.name,
          qty: item.qty,
          price: { usd: item.price, zig: item.price * 36 },
          mode: 'shop',
          vendor: item.shop,
        });
      });
    setToastMessage(`${includedCount} items added to your cart`);
    setToastVisible(true);
    setTimeout(() => router.push('/cart'), 800);
  }, [cartItems, addToCart, includedCount, router]);

  const handleShare = useCallback(() => {
    setToastMessage('Share link copied to clipboard');
    setToastVisible(true);
  }, []);

  const handleAddMore = useCallback(() => {
    setToastMessage('Opening shop');
    setToastVisible(true);
    setTimeout(() => router.push('/shop'), 800);
  }, [router]);

  const getParticipant = useCallback(
    (id: string) => participants.find((p) => p.id === id),
    [participants]
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <SkeletonLoader width={44} height={44} borderRadius={12} />
            <SkeletonLoader width={140} height={22} style={{ marginLeft: 12 }} />
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.groupCard}>
            <View style={styles.groupCardTop}>
              <View style={{ flex: 1, gap: 8 }}>
                <SkeletonLoader width="60%" height={20} />
                <SkeletonLoader width="40%" height={14} />
              </View>
              <SkeletonLoader width={80} height={28} borderRadius={14} />
            </View>
            <SkeletonLoader width="100%" height={44} borderRadius={12} style={{ marginTop: 12 }} />
          </View>
          <SkeletonLoader width={100} height={14} style={{ marginBottom: 12 }} />
          <View style={{ flexDirection: 'row', gap: 16, marginBottom: 16 }}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={{ alignItems: 'center', gap: 8 }}>
                <SkeletonLoader width={44} height={44} borderRadius={22} />
                <SkeletonLoader width={60} height={14} />
                <SkeletonLoader width={40} height={14} />
              </View>
            ))}
          </View>
          <SkeletonLoader width={80} height={14} style={{ marginBottom: 12 }} />
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.itemCard}>
              <SkeletonLoader width={24} height={24} borderRadius={7} />
              <View style={{ flex: 1, marginLeft: 12, gap: 4 }}>
                <SkeletonLoader width="70%" height={16} />
                <SkeletonLoader width="50%" height={12} />
              </View>
              <SkeletonLoader width={60} height={16} />
            </View>
          ))}
          <SkeletonLoader width={80} height={14} style={{ marginBottom: 12 }} />
          <View style={styles.splitCard}>
            <SkeletonLoader width={120} height={20} style={{ marginBottom: 12 }} />
            {[1, 2, 3].map((i) => (
              <View key={i} style={[styles.splitRow, i < 3 && styles.splitRowBorder]}>
                <SkeletonLoader width={36} height={36} borderRadius={18} />
                <SkeletonLoader width="40%" height={16} style={{ marginLeft: 12 }} />
                <SkeletonLoader width={50} height={16} />
                <SkeletonLoader
                  width={60}
                  height={24}
                  borderRadius={12}
                  style={{ marginLeft: 8 }}
                />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => safeBack('/shop')}
            activeOpacity={0.7}
          >
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shared Cart</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.groupCard}>
          <View style={styles.groupCardTop}>
            <View style={styles.groupInfo}>
              <Text style={styles.groupName}>{GROUP_CART.name}</Text>
              <Text style={styles.groupMeta}>
                Created by {GROUP_CART.owner.name} · {GROUP_CART.createdAt}
              </Text>
            </View>
            <View style={styles.shareCodeBadge}>
              <Text style={styles.shareCodeText}>{GROUP_CART.shareCode}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.shareCartButton}
            onPress={handleShare}
            activeOpacity={0.7}
          >
            <Icon name="share-social" size={16} color={Colors.primary} />
            <Text style={styles.shareCartButtonText}>Share Cart</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>PARTICIPANTS</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.participantsRow}
        >
          {participants.map((p) => (
            <View key={p.id} style={styles.participantCard}>
              <View style={[styles.participantAvatar, { backgroundColor: p.color }]}>
                <Text style={styles.participantAvatarText}>{p.avatar}</Text>
              </View>
              <Text style={styles.participantName}>{p.name}</Text>
              <Text style={[styles.participantAmount, { color: p.color }]}>
                ${p.amount.toFixed(2)}
              </Text>
            </View>
          ))}
          <TouchableOpacity style={styles.addPersonCard} activeOpacity={0.7}>
            <View style={styles.addPersonIcon}>
              <Icon name="add" size={18} color={Colors.textTertiary} />
            </View>
            <Text style={styles.addPersonText}>Add Person</Text>
          </TouchableOpacity>
        </ScrollView>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
        </View>

        <Text style={styles.sectionLabel}>SHARED CART ITEMS</Text>
        {cartItems.map((item) => {
          const participant = getParticipant(item.addedBy);
          return (
            <View
              key={item.id}
              style={[styles.itemCard, !item.included && styles.itemCardUnchecked]}
            >
              <TouchableOpacity
                style={styles.itemCheckbox}
                onPress={() => toggleItem(item.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, item.included && styles.checkboxChecked]}>
                  {item.included && <Icon name="checkmark" size={12} color={Colors.white} />}
                </View>
              </TouchableOpacity>
              <View style={styles.itemBody}>
                <Text style={[styles.itemName, !item.included && styles.itemNameUnchecked]}>
                  {item.name}
                </Text>
                <Text style={styles.itemQty}>
                  Qty: {item.qty} · {item.shop}
                </Text>
                {participant && (
                  <View style={styles.addedByRow}>
                    <View style={[styles.addedByAvatar, { backgroundColor: participant.color }]}>
                      <Text style={styles.addedByAvatarText}>{participant.avatar}</Text>
                    </View>
                    <Text style={styles.addedByName}>{participant.name}</Text>
                  </View>
                )}
              </View>
              <View style={styles.itemRight}>
                <Text style={[styles.itemPrice, !item.included && styles.itemPriceUnchecked]}>
                  ${(item.price * item.qty).toFixed(2)}
                </Text>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => removeItem(item.id)}
                  activeOpacity={0.7}
                >
                  <Icon name="trash" size={14} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        <Text style={styles.sectionLabel}>SPLIT SUMMARY</Text>
        <View style={styles.splitCard}>
          <Text style={styles.splitTitle}>Split Summary</Text>
          {participants.map((p, index) => {
            const isYou = p.id === 'p1';
            return (
              <View
                key={p.id}
                style={[
                  styles.splitRow,
                  index < participants.length - 1 && styles.splitRowBorder,
                  isYou && styles.splitRowHighlighted,
                ]}
              >
                <View style={[styles.splitAvatar, { backgroundColor: p.color }]}>
                  <Text style={styles.splitAvatarText}>{p.avatar}</Text>
                </View>
                <Text style={[styles.splitName, isYou && styles.splitNameBold]}>{p.name}</Text>
                <Text style={styles.splitAmount}>${p.amount.toFixed(2)}</Text>
                <View
                  style={[styles.splitBadge, isYou ? styles.splitBadgePaid : styles.splitBadgeOwes]}
                >
                  <Text
                    style={[
                      styles.splitBadgeText,
                      isYou ? styles.splitBadgeTextPaid : styles.splitBadgeTextOwes,
                    ]}
                  >
                    {isYou ? 'Paid' : 'Owes'}
                  </Text>
                </View>
              </View>
            );
          })}
          <TouchableOpacity style={styles.settleUpButton} activeOpacity={0.7}>
            <Text style={styles.settleUpText}>Settle Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={handleCheckout}
          activeOpacity={0.7}
        >
          <Icon name="cart" size={20} color={Colors.white} />
          <Text style={styles.checkoutButtonText}>Checkout — ${total.toFixed(2)}</Text>
        </TouchableOpacity>
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={styles.addMoreButton}
            onPress={handleAddMore}
            activeOpacity={0.7}
          >
            <Icon name="add" size={18} color={Colors.textPrimary} />
            <Text style={styles.addMoreText}>Add More Items</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.whatsappButton} onPress={handleShare} activeOpacity={0.7}>
            <Icon name="logo-whatsapp" size={18} color={Colors.white} family="ionicons" />
            <Text style={styles.whatsappText}>Share via WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type="success"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingBottom: 220,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: Spacing.m,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
    marginLeft: Spacing.s,
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
  groupCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  groupCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.m,
  },
  groupInfo: {
    flex: 1,
  },
  groupName: {
    ...Typography.title3,
    marginBottom: Spacing.xxs,
  },
  groupMeta: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  shareCodeBadge: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  shareCodeText: {
    ...Typography.caption1,
    color: Colors.primary,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '700',
  },
  shareCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    height: 44,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  shareCartButtonText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.primary,
  },
  sectionLabel: {
    ...Typography.caption2,
    marginBottom: Spacing.s,
    paddingHorizontal: Spacing.xxxs,
  },
  participantsRow: {
    paddingRight: Spacing.l,
    gap: Spacing.m,
    marginBottom: Spacing.m,
  },
  participantCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    minWidth: 110,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  participantAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  participantAvatarText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '700',
  },
  participantName: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxxs,
  },
  participantAmount: {
    ...Typography.subhead,
    fontWeight: '700',
  },
  addPersonCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 110,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.border,
  },
  addPersonIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  addPersonText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  totalLabel: {
    ...Typography.headline,
  },
  totalValue: {
    ...Typography.priceLarge,
    color: Colors.primary,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  itemCardUnchecked: {
    opacity: 0.6,
  },
  itemCheckbox: {
    marginRight: Spacing.m,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  itemBody: {
    flex: 1,
  },
  itemName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  itemNameUnchecked: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  itemQty: {
    ...Typography.caption1,
    marginBottom: Spacing.xxs,
    color: Colors.textTertiary,
  },
  addedByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxxs,
  },
  addedByAvatar: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedByAvatarText: {
    fontSize: 8,
    fontWeight: '700',
    color: Colors.white,
  },
  addedByName: {
    ...Typography.caption2,
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 10,
    fontWeight: '500',
    color: Colors.textTertiary,
  },
  itemRight: {
    alignItems: 'flex-end',
    marginLeft: Spacing.m,
  },
  itemPrice: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  itemPriceUnchecked: {
    color: Colors.textTertiary,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  splitTitle: {
    ...Typography.headline,
    marginBottom: Spacing.m,
  },
  splitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
  },
  splitRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  splitRowHighlighted: {
    backgroundColor: Colors.primarySurface,
    marginHorizontal: -Spacing.m,
    paddingHorizontal: Spacing.m,
    borderRadius: BorderRadius.s,
  },
  splitAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  splitAvatarText: {
    ...Typography.caption1,
    color: Colors.white,
    fontWeight: '700',
  },
  splitName: {
    ...Typography.subhead,
    flex: 1,
  },
  splitNameBold: {
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  splitAmount: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginRight: Spacing.m,
  },
  splitBadge: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  splitBadgePaid: {
    backgroundColor: Colors.successLight,
  },
  splitBadgeOwes: {
    backgroundColor: Colors.warningLight,
  },
  splitBadgeText: {
    ...Typography.caption2,
    textTransform: 'none',
    letterSpacing: 0,
    fontSize: 11,
  },
  splitBadgeTextPaid: {
    color: Colors.success,
  },
  splitBadgeTextOwes: {
    color: Colors.warning,
  },
  settleUpButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.m,
  },
  settleUpText: {
    ...Typography.buttonPrimary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.l,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    paddingTop: Spacing.m,
    backgroundColor: Colors.background,
    ...Shadow.lg,
  },
  checkoutButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  checkoutButtonText: {
    ...Typography.buttonPrimary,
  },
  bottomActions: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  addMoreButton: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  addMoreText: {
    ...Typography.buttonSecondary,
  },
  whatsappButton: {
    flex: 1,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.m,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  whatsappText: {
    ...Typography.buttonPrimary,
  },
});

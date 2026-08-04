import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Modal,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { useSafeBack } from '../../src/utils/navigation';
import { Toast } from '../../src/components/Toast';

type ActiveTab = 'my_lists' | 'shared' | 'discover';

interface Collection {
  id: string;
  name: string;
  itemCount: number;
  isShared?: boolean;
  collaborators?: string[];
  color: string;
  icon: string;
  lastUpdated: string;
  owner?: string;
}

interface CollectionItem {
  id: string;
  name: string;
  qty: number;
  price: number;
  checked: boolean;
  addedBy: string;
}

const MY_COLLECTIONS: Collection[] = [
  {
    id: 'c1',
    name: 'Weekly Groceries',
    itemCount: 12,
    isShared: true,
    collaborators: ['RM', 'TK'],
    color: Colors.primary,
    icon: 'cart-outline',
    lastUpdated: '2 hours ago',
  },
  {
    id: 'c2',
    name: 'Party Supplies',
    itemCount: 8,
    isShared: false,
    collaborators: [],
    color: Colors.info,
    icon: 'gift-outline',
    lastUpdated: '1 day ago',
  },
  {
    id: 'c3',
    name: 'Back to School',
    itemCount: 15,
    isShared: true,
    collaborators: ['AB'],
    color: Colors.success,
    icon: 'school-outline',
    lastUpdated: '3 days ago',
  },
  {
    id: 'c4',
    name: 'New Apartment',
    itemCount: 23,
    isShared: true,
    collaborators: ['RM', 'TK', 'AB'],
    color: '#004D40',
    icon: 'home-outline',
    lastUpdated: '1 week ago',
  },
];

const SHARED_WITH_ME: Collection[] = [
  {
    id: 's1',
    name: 'Family Groceries',
    itemCount: 18,
    owner: 'Rudo M.',
    color: Colors.warning,
    icon: 'cart-outline',
    lastUpdated: '30 min ago',
  },
  {
    id: 's2',
    name: 'Office Supplies',
    itemCount: 6,
    owner: 'Tatenda K.',
    color: Colors.info,
    icon: 'briefcase-outline',
    lastUpdated: '2 hours ago',
  },
];

const COLLECTION_ITEMS: CollectionItem[] = [
  { id: 'i1', name: 'Sugar 2kg', qty: 2, price: 8.0, checked: true, addedBy: 'You' },
  { id: 'i2', name: 'Rice 5kg', qty: 1, price: 12.5, checked: false, addedBy: 'Rudo M.' },
  { id: 'i3', name: 'Cooking Oil 1L', qty: 1, price: 3.5, checked: true, addedBy: 'You' },
  { id: 'i4', name: 'Bread (2 loaves)', qty: 3, price: 2.0, checked: false, addedBy: 'Tatenda K.' },
  { id: 'i5', name: 'Eggs (10)', qty: 1, price: 4.0, checked: false, addedBy: 'You' },
];

const TABS: { key: ActiveTab; label: string }[] = [
  { key: 'my_lists', label: 'My Lists' },
  { key: 'shared', label: 'Shared With Me' },
  { key: 'discover', label: 'Discover' },
];

const COLOR_OPTIONS = [Colors.primary, Colors.info, Colors.success, Colors.warning, '#004D40'];
const ICON_OPTIONS = [
  'cart-outline',
  'gift-outline',
  'school-outline',
  'home-outline',
  'briefcase-outline',
];

export default function CollectionsScreen() {
  const [loading, setLoading] = useState(true);
  const goBack = useSafeBack();
  const router = useRouter();
  const { addToCart } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('my_lists');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [newName, setNewName] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);
  const [selectedIcon, setSelectedIcon] = useState(ICON_OPTIONS[0]);
  const [newItemText, setNewItemText] = useState('');

  const getCollections = (): Collection[] => {
    switch (activeTab) {
      case 'my_lists':
        return MY_COLLECTIONS;
      case 'shared':
        return SHARED_WITH_ME;
      case 'discover':
        return [...MY_COLLECTIONS, ...SHARED_WITH_ME];
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const toggleChecked = (itemId: string) => {
    setCheckedItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const addAllToCart = () => {
    COLLECTION_ITEMS.forEach((item) => {
      if (!checkedItems[item.id]) {
        addToCart({
          id: item.id,
          name: item.name,
          qty: item.qty,
          price: { usd: item.price, zig: item.price * 25 },
          mode: 'shop',
          vendor: 'Collection',
        });
      }
    });
    setToast({ visible: true, message: 'All items added to cart' });
  };

  const handleCreate = () => {
    if (!newName.trim()) return;
    setShowCreateModal(false);
    setNewName('');
    setToast({ visible: true, message: 'Collection created' });
  };

  const handleAddItem = () => {
    if (!newItemText.trim()) return;
    setNewItemText('');
    setToast({ visible: true, message: 'Item added to list' });
  };

  const handleShare = () => {
    setToast({ visible: true, message: 'Share link copied' });
  };

  const renderCollaboratorAvatars = (collaborators: string[]) => (
    <View style={s.avatarRow}>
      {collaborators.slice(0, 3).map((initials, i) => (
        <View key={i} style={[s.avatar, { marginLeft: i > 0 ? -8 : 0 }]}>
          <Text style={s.avatarText}>{initials}</Text>
        </View>
      ))}
      {collaborators.length > 3 && (
        <View style={[s.avatar, s.avatarMore, { marginLeft: -8 }]}>
          <Text style={s.avatarMoreText}>+{collaborators.length - 3}</Text>
        </View>
      )}
    </View>
  );

  const renderCollectionCard = (collection: Collection) => {
    const isExpanded = expandedId === collection.id;

    return (
      <TouchableOpacity
        key={collection.id}
        style={s.collectionCard}
        activeOpacity={0.7}
        onPress={() => toggleExpand(collection.id)}
      >
        <View style={s.cardHeader}>
          <IconCircle
            iconName={collection.icon}
            iconSize={18}
            backgroundColor={collection.color}
            size={44}
          />
          <View style={s.cardInfo}>
            <Text style={s.cardName} numberOfLines={1}>
              {collection.name}
            </Text>
            <Text style={s.cardItemCount}>{collection.itemCount} items</Text>
          </View>
          <View style={s.cardHeaderRight}>
            {collection.collaborators &&
              collection.collaborators.length > 0 &&
              renderCollaboratorAvatars(collection.collaborators)}
            <Icon
              name={isExpanded ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.textTertiary}
            />
          </View>
        </View>

        <View style={s.cardFooter}>
          <View style={s.cardFooterLeft}>
            {collection.isShared && (
              <View style={s.sharedBadge}>
                <Icon name="people-outline" size={10} color={Colors.primary} />
                <Text style={s.sharedBadgeText}>Shared</Text>
              </View>
            )}
            {collection.owner && (
              <View style={s.ownerBadge}>
                <Text style={s.ownerBadgeText}>{collection.owner}</Text>
              </View>
            )}
          </View>
          <Text style={s.lastUpdated}>{collection.lastUpdated}</Text>
        </View>

        {isExpanded && (
          <View style={s.expandedSection}>
            <View style={s.divider} />
            {COLLECTION_ITEMS.map((item) => {
              const isChecked = checkedItems[item.id] ?? item.checked;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={s.itemRow}
                  activeOpacity={0.7}
                  onPress={() => toggleChecked(item.id)}
                >
                  <View style={[s.checkbox, isChecked && s.checkboxChecked]}>
                    {isChecked && <Icon name="checkmark" size={14} color={Colors.white} />}
                  </View>
                  <View style={s.itemDetails}>
                    <Text style={[s.itemName, isChecked && s.itemNameChecked]} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <View style={s.itemMeta}>
                      <Text style={s.itemQty}>x{item.qty}</Text>
                      <View style={s.addedByDot} />
                      <Text style={s.addedBy}>{item.addedBy}</Text>
                    </View>
                  </View>
                  <Text style={s.itemPrice}>${item.price.toFixed(2)}</Text>
                </TouchableOpacity>
              );
            })}

            <View style={s.addItemRow}>
              <TextInput
                style={s.addItemInput}
                placeholder="Add new item..."
                placeholderTextColor={Colors.textTertiary}
                value={newItemText}
                onChangeText={setNewItemText}
                onSubmitEditing={handleAddItem}
              />
              <TouchableOpacity style={s.addItemBtn} activeOpacity={0.7} onPress={handleAddItem}>
                <Icon name="add" size={18} color={Colors.white} />
              </TouchableOpacity>
            </View>

            <View style={s.actionRow}>
              <TouchableOpacity style={s.primaryBtn} activeOpacity={0.7} onPress={addAllToCart}>
                <Icon name="cart-outline" size={16} color={Colors.white} />
                <Text style={s.primaryBtnText}>Add All to Cart</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.secondaryBtn} activeOpacity={0.7} onPress={handleShare}>
                <Icon name="share-outline" size={16} color={Colors.textSecondary} />
                <Text style={s.secondaryBtnText}>Share List</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safeArea}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={12} />
          <SkeletonLoader width={160} height={22} />
          <SkeletonLoader width={44} height={44} borderRadius={12} />
        </View>
        <View style={s.tabBar}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={[s.tab, i === 1 && s.tabActive]}>
              <SkeletonLoader width={60} height={16} />
            </View>
          ))}
        </View>
        <ScrollView
          style={s.content}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3].map((i) => (
            <View key={i} style={s.collectionCard}>
              <View style={s.cardHeader}>
                <SkeletonLoader width={44} height={44} borderRadius={12} />
                <View style={{ flex: 1, gap: 4 }}>
                  <SkeletonLoader width="60%" height={16} />
                  <SkeletonLoader width="30%" height={12} />
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <SkeletonLoader width={26} height={26} borderRadius={13} />
                  <SkeletonLoader width={18} height={18} borderRadius={9} />
                </View>
              </View>
              <View style={s.cardFooter}>
                <SkeletonLoader width={80} height={20} borderRadius={10} />
                <SkeletonLoader width={60} height={12} />
              </View>
            </View>
          ))}
        </ScrollView>
        <SkeletonLoader
          width={56}
          height={56}
          borderRadius={28}
          style={{ position: 'absolute', bottom: 24, right: 24 }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safeArea}>
      <Toast
        message={toast.message}
        visible={toast.visible}
        onHide={() => setToast({ visible: false, message: '' })}
      />

      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} activeOpacity={0.7} onPress={() => goBack('/shop')}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>My Collections</Text>
        <TouchableOpacity
          style={s.newBtn}
          activeOpacity={0.7}
          onPress={() => setShowCreateModal(true)}
        >
          <Icon name="add" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={s.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[s.tab, isActive && s.tabActive]}
              activeOpacity={0.7}
              onPress={() => {
                setActiveTab(tab.key);
                setExpandedId(null);
              }}
            >
              <Text style={[s.tabText, isActive && s.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        style={s.content}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {getCollections().length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon name="folder-outline" size={32} color={Colors.textTertiary} />
            </View>
            <Text style={s.emptyTitle}>No collections yet</Text>
            <Text style={s.emptySubtitle}>Create a collection to start sharing lists</Text>
          </View>
        ) : (
          getCollections().map(renderCollectionCard)
        )}
      </ScrollView>

      <TouchableOpacity style={s.fab} activeOpacity={0.8} onPress={() => setShowCreateModal(true)}>
        <Icon name="add" size={28} color={Colors.white} />
      </TouchableOpacity>

      <Modal visible={showCreateModal} transparent animationType="fade">
        <TouchableOpacity
          style={s.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCreateModal(false)}
        >
          <View style={s.modalContainer}>
            <TouchableOpacity activeOpacity={1}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>New Collection</Text>
                <TouchableOpacity activeOpacity={0.7} onPress={() => setShowCreateModal(false)}>
                  <Icon name="close" size={20} color={Colors.textTertiary} />
                </TouchableOpacity>
              </View>

              <Text style={s.modalLabel}>Collection Name</Text>
              <TextInput
                style={s.modalInput}
                placeholder="e.g. Weekend BBQ"
                placeholderTextColor={Colors.textTertiary}
                value={newName}
                onChangeText={setNewName}
              />

              <Text style={s.modalLabel}>Color</Text>
              <View style={s.colorPicker}>
                {COLOR_OPTIONS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      s.colorOption,
                      { backgroundColor: color },
                      selectedColor === color && s.colorSelected,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedColor(color)}
                  />
                ))}
              </View>

              <Text style={s.modalLabel}>Icon</Text>
              <View style={s.iconPicker}>
                {ICON_OPTIONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[s.iconOption, selectedIcon === icon && s.iconSelected]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    <IconCircle
                      iconName={icon}
                      iconSize={16}
                      backgroundColor={
                        selectedIcon === icon ? selectedColor : Colors.surfaceSecondary
                      }
                      size={40}
                      iconColor={selectedIcon === icon ? Colors.white : Colors.textSecondary}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity style={s.createBtn} activeOpacity={0.7} onPress={handleCreate}>
                <Text style={s.createBtnText}>Create</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.s,
    backgroundColor: Colors.surface,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
  },
  newBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingHorizontal: Spacing.l,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.m,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: Colors.primary,
  },
  tabText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: '700',
  },

  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.l,
    paddingBottom: 100,
  },

  collectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  cardItemCount: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
    color: Colors.textTertiary,
  },
  cardHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.m,
  },
  cardFooterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  avatarText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  avatarMore: {
    backgroundColor: Colors.surfaceSecondary,
  },
  avatarMoreText: {
    fontSize: 9,
    fontWeight: '600',
    color: Colors.textTertiary,
  },
  sharedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primarySurface,
  },
  sharedBadgeText: {
    ...Typography.caption1,
    color: Colors.primary,
    fontWeight: '600',
  },
  ownerBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  ownerBadgeText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  lastUpdated: {
    ...Typography.caption2,
  },

  expandedSection: {
    marginTop: Spacing.m,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginBottom: Spacing.m,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.s,
    gap: Spacing.m,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  itemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxxs,
  },
  itemQty: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  addedByDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textMuted,
  },
  addedBy: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontStyle: 'italic',
  },
  itemPrice: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },

  addItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  addItemInput: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  addItemBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    gap: Spacing.xs,
  },
  primaryBtnText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '600',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  secondaryBtnText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '600',
  },

  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.lg,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.m,
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalContainer: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.l,
    ...Shadow.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.l,
  },
  modalTitle: {
    ...Typography.headline,
  },
  modalLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    marginTop: Spacing.m,
  },
  modalInput: {
    height: 48,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  colorPicker: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  colorSelected: {
    borderWidth: 3,
    borderColor: Colors.textPrimary,
  },
  iconPicker: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  iconOption: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  iconSelected: {
    borderColor: Colors.primary,
  },
  createBtn: {
    height: 52,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.l,
  },
  createBtnText: {
    ...Typography.buttonPrimary,
  },
});

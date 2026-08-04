import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import {
  createListing,
  searchListings,
  calculateTrustScore,
  CommunityListing,
  ListingCategory,
} from '../../src/services/communityMarketplace';

const MOCK_LISTINGS: CommunityListing[] = [
  createListing({
    userId: 'u1',
    userName: 'Tafadzwa M.',
    userAvatar: 'TM',
    category: 'goods',
    title: 'iPhone 13 Pro - 256GB',
    description: 'Excellent condition, used 6 months',
    price: 650,
    location: 'Harare',
    tags: ['phone', 'apple', 'electronics'],
    isNegotiable: true,
  }),
  createListing({
    userId: 'u2',
    userName: 'Sarah C.',
    userAvatar: 'SC',
    category: 'services',
    title: 'Professional Photography',
    description: 'Event photography, portraits, product shoots',
    price: 85,
    location: 'Bulawayo',
    tags: ['photography', 'events'],
    isNegotiable: true,
  }),
  createListing({
    userId: 'u3',
    userName: 'Blessing N.',
    userAvatar: 'BN',
    category: 'housing',
    title: '2-Bedroom Apartment for Rent',
    description: 'CBD location, furnished, secure parking',
    price: 450,
    location: 'Harare',
    tags: ['apartment', 'rent'],
    isNegotiable: false,
  }),
  createListing({
    userId: 'u4',
    userName: 'Rutendo K.',
    userAvatar: 'RK',
    category: 'transport',
    title: 'Weekly Carpool to Mutare',
    description: 'Leave Harare Fridays, return Sundays',
    price: 15,
    location: 'Harare-Mutare',
    tags: ['carpool', 'travel'],
    isUrgent: true,
    isNegotiable: true,
  }),
  createListing({
    userId: 'u5',
    userName: 'Tanaka G.',
    userAvatar: 'TG',
    category: 'food',
    title: 'Fresh Organic Vegetables',
    description: 'Straight from farm — tomatoes, onions, greens',
    price: 8,
    location: 'Mbare',
    tags: ['organic', 'fresh', 'farm'],
    isNegotiable: true,
  }),
  createListing({
    userId: 'u6',
    userName: 'Farai N.',
    userAvatar: 'FN',
    category: 'goods',
    title: 'Mountain Bike - Almost New',
    description: 'Giant brand, 27.5 wheels, disc brakes',
    price: 320,
    location: 'Gweru',
    tags: ['bike', 'sports'],
    isUrgent: true,
    isNegotiable: true,
  }),
];

const CATEGORIES: { key: ListingCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all', label: 'All', icon: 'apps' },
  { key: 'goods', label: 'Goods', icon: 'cube' },
  { key: 'services', label: 'Services', icon: 'construct' },
  { key: 'housing', label: 'Housing', icon: 'home' },
  { key: 'transport', label: 'Transport', icon: 'car' },
  { key: 'food', label: 'Food', icon: 'restaurant' },
];

export default function CommunityScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeCat, setActiveCat] = useState<ListingCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [showPostForm, setShowPostForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCat, setFormCat] = useState<ListingCategory>('goods');

  const listings = useMemo(
    () =>
      searchListings(MOCK_LISTINGS, {
        category: activeCat === 'all' ? undefined : activeCat,
        query: search || undefined,
        sortBy: 'recent',
      }),
    [activeCat, search]
  );

  const handlePost = () => {
    if (!formTitle || !formPrice) return;
    createListing({
      userId: 'usr_12345',
      userName: 'James M.',
      userAvatar: 'JM',
      category: formCat,
      title: formTitle,
      description: formDesc,
      price: parseFloat(formPrice),
      location: 'Harare',
    });
    setShowPostForm(false);
    setFormTitle('');
    setFormDesc('');
    setFormPrice('');
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Community Marketplace</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowPostForm(!showPostForm)}>
          <Icon name={showPostForm ? 'close' : 'add'} size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <View style={s.searchRow}>
        <View style={s.searchBar}>
          <Icon name="search" size={16} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search listings..."
            placeholderTextColor={Colors.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={s.catRow}
        contentContainerStyle={s.catContent}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[s.catPill, activeCat === cat.key && s.catPillActive]}
            onPress={() => setActiveCat(cat.key)}
          >
            <Icon
              name={cat.icon}
              size={14}
              color={activeCat === cat.key ? Colors.white : SemanticColors.errands}
            />
            <Text style={[s.catText, activeCat === cat.key && s.catTextActive]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {showPostForm && (
        <View style={s.formCard}>
          <Text style={s.formTitle}>New Listing</Text>
          <View style={s.catRow}>
            {(['goods', 'services', 'housing', 'transport', 'food'] as ListingCategory[]).map(
              (c) => (
                <TouchableOpacity
                  key={c}
                  style={[s.catPill, formCat === c && s.catPillActive]}
                  onPress={() => setFormCat(c)}
                >
                  <Text style={[s.catText, formCat === c && s.catTextActive]}>{c}</Text>
                </TouchableOpacity>
              )
            )}
          </View>
          <TextInput
            style={s.input}
            placeholder="Title"
            placeholderTextColor={Colors.textTertiary}
            value={formTitle}
            onChangeText={setFormTitle}
          />
          <TextInput
            style={[s.input, s.inputArea]}
            placeholder="Description"
            placeholderTextColor={Colors.textTertiary}
            value={formDesc}
            onChangeText={setFormDesc}
            multiline
          />
          <TextInput
            style={s.input}
            placeholder="Price ($)"
            placeholderTextColor={Colors.textTertiary}
            value={formPrice}
            onChangeText={setFormPrice}
            keyboardType="numeric"
          />
          <TouchableOpacity style={s.submitBtn} onPress={handlePost}>
            <Text style={s.submitBtnText}>Post Listing</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        {listings.map((l) => (
          <TouchableOpacity key={l.listingId} style={s.listingCard} activeOpacity={0.7}>
            <View style={s.listingTop}>
              <View style={s.listingAvatar}>
                <Text style={s.listingAvatarText}>{l.userAvatar}</Text>
              </View>
              <View style={s.listingInfo}>
                <Text style={s.listingName}>{l.userName}</Text>
                <Text style={s.listingLocation}>{l.location}</Text>
              </View>
              {l.isUrgent && (
                <View style={s.urgentBadge}>
                  <Text style={s.urgentText}>URGENT</Text>
                </View>
              )}
            </View>
            <Text style={s.listingTitle}>{l.title}</Text>
            <Text style={s.listingDesc} numberOfLines={2}>
              {l.description}
            </Text>
            <View style={s.listingBottom}>
              <Text style={s.listingPrice}>${l.price.toFixed(2)}</Text>
              <View style={s.listingMeta}>
                <Icon name="chatbubble-outline" size={12} color={Colors.textTertiary} />
                <Text style={s.listingMetaText}>{l.offerCount} offers</Text>
                {l.isNegotiable && <Text style={s.negoBadge}>Negotiable</Text>}
              </View>
            </View>
          </TouchableOpacity>
        ))}
        {listings.length === 0 && (
          <View style={s.empty}>
            <Icon name="search-outline" size={48} color={Colors.textTertiary} />
            <Text style={s.emptyTitle}>No listings found</Text>
          </View>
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
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errands,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: { paddingHorizontal: Spacing.l, paddingVertical: Spacing.s },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    gap: Spacing.s,
    minHeight: 40,
  },
  searchInput: { flex: 1, ...Typography.subhead, color: Colors.textPrimary, padding: 0 },
  catRow: { maxHeight: 44, marginBottom: Spacing.s },
  catContent: { paddingHorizontal: Spacing.l, gap: Spacing.s, flexDirection: 'row' },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  catPillActive: { backgroundColor: SemanticColors.errands },
  catText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  catTextActive: { color: Colors.white },
  formCard: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.l,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  formTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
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
  submitBtn: {
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
    minHeight: 48,
  },
  submitBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  list: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  listingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  listingTop: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  listingAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listingAvatarText: { ...Typography.caption1, fontWeight: '800', color: SemanticColors.errands },
  listingInfo: { flex: 1, marginLeft: Spacing.s },
  listingName: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  listingLocation: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  urgentBadge: {
    backgroundColor: Colors.errorLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
  },
  urgentText: {
    ...Typography.caption2,
    fontWeight: '800',
    color: Colors.error,
    textTransform: 'none',
    letterSpacing: 0,
  },
  listingTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxs,
  },
  listingDesc: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.s },
  listingBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  listingPrice: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  listingMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  listingMetaText: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  negoBadge: {
    ...Typography.caption2,
    fontWeight: '600',
    color: SemanticColors.errands,
    backgroundColor: SemanticColors.errandsLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
    marginLeft: Spacing.xxs,
    textTransform: 'none',
    letterSpacing: 0,
  },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyTitle: { ...Typography.headline, color: Colors.textTertiary, marginTop: Spacing.s },
});

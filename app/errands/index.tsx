import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';
import {
  mockServiceCatalog,
  SERVICE_CATEGORIES,
  getPriceRange,
  getServiceById,
} from '../../src/data/serviceCatalog';
import type { ServiceConfig, ServiceCategory } from '../../src/types';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.l;
const GRID_GAP = Spacing.s + 4;
const CARD_W = (W - PAD * 2 - GRID_GAP) / 2;

const ACTIVE_STATUSES = ['posted', 'accepted', 'in_progress', 'en_route', 'checked_in'];

const CATEGORY_CHIPS: { id: 'All' | ServiceCategory; label: string; icon: string }[] = [
  { id: 'All', label: 'All', icon: 'grid' },
  ...SERVICE_CATEGORIES,
];

const STATUS_LABELS: Record<string, string> = {
  posted: 'Posted',
  accepted: 'Accepted',
  checked_in: 'On-site',
  in_progress: 'In Progress',
  en_route: 'En Route',
};

export default function ErrandsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { errandsTasks } = useApp();
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ServiceCategory>('All');

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const activeTasks = errandsTasks.filter((t) => ACTIVE_STATUSES.includes(t.status));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mockServiceCatalog.filter((s) => {
      const matchesCategory = activeCategory === 'All' || s.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.typicalTasks.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, activeCategory]);

  const countFor = (cat: 'All' | ServiceCategory) =>
    cat === 'All'
      ? mockServiceCatalog.length
      : mockServiceCatalog.filter((s) => s.category === cat).length;

  const goToService = (service: ServiceConfig) => {
    haptics.impact('light');
    router.push(`/errands/service-form?serviceId=${service.id}`);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <View style={s.header}>
          <View>
            <SkeletonLoader width={90} height={22} />
            <SkeletonLoader width={130} height={12} style={{ marginTop: 6 }} />
          </View>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View style={{ paddingHorizontal: PAD }}>
          <SkeletonLoader height={48} borderRadius={14} style={{ marginTop: Spacing.m }} />
          <SkeletonLoader width={220} height={16} style={{ marginTop: Spacing.l }} />
          <View
            style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GRID_GAP, marginTop: Spacing.s }}
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <SkeletonLoader key={i} width={CARD_W} height={210} borderRadius={BorderRadius.l} />
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.headerTitle}>Errands</Text>
            <Text style={s.headerSub}>Get anything done, fast</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.75}
            style={s.historyBtn}
            onPress={() => router.push('/errands/history')}
            accessibilityLabel="Task history"
          >
            <Icon name="time-outline" size={20} color={SemanticColors.errands} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={s.searchWrap}>
          <Icon name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search 15 services..."
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} activeOpacity={0.7}>
              <Icon name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Active tasks */}
        {activeTasks.length > 0 && (
          <View style={s.activeSection}>
            <View style={s.sectionHeadRow}>
              <Text style={s.sectionTitle}>Active tasks</Text>
              <Text style={s.sectionCount}>{activeTasks.length}</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.activeRow}
            >
              {activeTasks.map((t) => {
                const svc = getServiceById(t.serviceId);
                const color = svc?.color ?? SemanticColors.errands;
                const lightBg = svc?.lightBg ?? SemanticColors.errandsLight;
                return (
                  <TouchableOpacity
                    key={t.id}
                    style={s.activeCard}
                    activeOpacity={0.85}
                    onPress={() => router.push(`/errands/task-details/${t.id}`)}
                  >
                    <View style={[s.activeIcon, { backgroundColor: lightBg }]}>
                      <Icon name={svc?.iconName ?? 'briefcase'} size={20} color={color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.activeTitle} numberOfLines={1}>
                        {t.title}
                      </Text>
                      <Text style={s.activeDetail} numberOfLines={1}>
                        {t.schedule} · {t.time}
                      </Text>
                      <View style={[s.activeStatus, { backgroundColor: lightBg }]}>
                        <Text style={[s.activeStatusText, { color }]}>
                          {STATUS_LABELS[t.status] ?? t.status}
                        </Text>
                      </View>
                    </View>
                    <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Category chips */}
        <View style={s.chipRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.chipContent}
          >
            {CATEGORY_CHIPS.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[s.chip, active && { backgroundColor: SemanticColors.errands }]}
                  activeOpacity={0.75}
                  onPress={() => {
                    haptics.selection();
                    setActiveCategory(cat.id);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${cat.label} services`}
                >
                  <Icon
                    name={cat.icon}
                    size={14}
                    color={active ? Colors.white : SemanticColors.errands}
                  />
                  <Text style={[s.chipText, active && { color: Colors.white }]}>{cat.label}</Text>
                  <Text style={[s.chipCount, active && { color: 'rgba(255,255,255,0.85)' }]}>
                    {countFor(cat.id)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Services grid */}
        <View style={s.section}>
          <View style={s.sectionHeadRow}>
            <Text style={s.sectionTitle}>
              {activeCategory === 'All' ? 'All Services' : activeCategory}
            </Text>
            <Text style={s.sectionCount}>{filtered.length} services</Text>
          </View>

          {filtered.length === 0 ? (
            <View style={s.emptyWrap}>
              <View style={s.emptyIconWrap}>
                <Icon name="search" size={26} color={Colors.textTertiary} />
              </View>
              <Text style={s.emptyTitle}>No services found</Text>
              <Text style={s.emptyText}>Try a different search or category.</Text>
            </View>
          ) : (
            <View style={s.grid}>
              {filtered.map((service) => (
                <TouchableOpacity
                  key={service.id}
                  style={s.card}
                  activeOpacity={0.9}
                  onPress={() => goToService(service)}
                  accessibilityRole="button"
                  accessibilityLabel={`Book ${service.name}`}
                >
                  <View style={[s.cardIcon, { backgroundColor: service.lightBg }]}>
                    <Icon name={service.iconName} size={26} color={service.color} />
                  </View>

                  <Text style={s.cardName} numberOfLines={2}>
                    {service.name}
                  </Text>

                  <View style={s.cardRating}>
                    <Icon name="star" size={12} color={Colors.star} />
                    <Text style={s.cardRatingValue}>{service.rating.toFixed(1)}</Text>
                    <Text style={s.cardRatingCount}>({service.reviewCount})</Text>
                  </View>

                  <Text style={[s.cardPrice, { color: service.color }]}>
                    {getPriceRange(service)}
                  </Text>

                  <View style={s.cardMeta}>
                    <Icon name="time-outline" size={12} color={Colors.textTertiary} />
                    <Text style={s.cardMetaText}>{service.durationLabel}</Text>
                    <View style={s.cardDot} />
                    <Text style={s.cardMetaText}>{service.category}</Text>
                  </View>

                  <View style={[s.bookBtn, { backgroundColor: service.lightBg }]}>
                    <Text style={[s.bookBtnText, { color: service.color }]}>Book</Text>
                    <Icon name="arrow-forward" size={14} color={service.color} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Quick post */}
        <View style={s.section}>
          <TouchableOpacity
            style={s.quickPost}
            activeOpacity={0.85}
            onPress={() => {
              haptics.impact('medium');
              router.push('/errands/post-task');
            }}
          >
            <View style={s.quickPostIcon}>
              <Icon name="add" size={22} color={Colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.quickPostTitle}>Browse all services</Text>
              <Text style={s.quickPostSub}>
                Full profiles, requirements & pricing for every service
              </Text>
            </View>
            <Icon name="chevron-forward" size={18} color={SemanticColors.errands} />
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingBottom: Spacing.xl },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingTop: Spacing.s,
  },
  headerTitle: { fontSize: 26, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: Colors.textTertiary, fontWeight: '500', marginTop: 1 },
  historyBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    height: 50,
    marginTop: Spacing.m,
    marginHorizontal: PAD,
    ...Shadow.xs,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.textPrimary, fontWeight: '500' },

  activeSection: { marginTop: Spacing.l, paddingLeft: PAD },
  sectionHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: PAD,
    marginBottom: Spacing.s,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  sectionCount: { fontSize: 12, fontWeight: '700', color: Colors.textTertiary },
  activeRow: { flexDirection: 'row', gap: Spacing.s, paddingRight: PAD },
  activeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.ms,
    width: 290,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  activeIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  activeDetail: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  activeStatus: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.xs,
  },
  activeStatusText: { fontSize: 10, fontWeight: '700' },

  chipRow: { marginTop: Spacing.l },
  chipContent: { flexDirection: 'row', gap: Spacing.s, paddingHorizontal: PAD },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipText: { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  chipCount: { fontSize: 11, fontWeight: '700', color: Colors.textTertiary },

  section: { marginTop: Spacing.l, paddingHorizontal: PAD },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GRID_GAP },
  card: {
    width: CARD_W,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  cardIcon: {
    width: 54,
    height: 54,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 20,
    minHeight: 40,
  },
  cardRating: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: Spacing.xs },
  cardRatingValue: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  cardRatingCount: { fontSize: 11, color: Colors.textTertiary },
  cardPrice: { fontSize: 14, fontWeight: '800', marginTop: Spacing.xs },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.xs },
  cardMetaText: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500' },
  cardDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 2,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 34,
    borderRadius: BorderRadius.m,
    marginTop: Spacing.ms,
  },
  bookBtnText: { fontSize: 13, fontWeight: '800' },

  emptyWrap: { alignItems: 'center', paddingVertical: Spacing.xxxl },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  emptyText: { fontSize: 13, color: Colors.textTertiary, marginTop: Spacing.xs },

  quickPost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
    ...Shadow.sm,
  },
  quickPostIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.errands,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickPostTitle: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary },
  quickPostSub: { fontSize: 12, color: Colors.textTertiary, marginTop: 2 },
});

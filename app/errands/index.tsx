import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';

const { width: W } = Dimensions.get('window');
const PAD = Spacing.m;
const CAT_GAP = 8;
const CAT_COLS = 4;
const CAT_W = (W - PAD * 2 - CAT_GAP * (CAT_COLS - 1)) / CAT_COLS;

const SERVICE_CATEGORIES = [
  { label: 'Cleaning', icon: 'brush', color: '#6366F1', desc: 'Home & office' },
  { label: 'Delivery', icon: 'bicycle', color: '#2E7D32', desc: 'Same-day' },
  { label: 'Handyman', icon: 'hammer', color: '#F59E0B', desc: 'Repairs' },
  { label: 'Gardening', icon: 'leaf', color: '#00897B', desc: 'Lawn & garden' },
  { label: 'Moving', icon: 'cube', color: '#EC4899', desc: 'Help moving' },
  { label: 'Pet Care', icon: 'paw', color: '#8B5CF6', desc: 'Walking & sitting' },
  { label: 'Tutoring', icon: 'school', color: '#F97316', desc: 'All subjects' },
  { label: 'Tech Help', icon: 'laptop', color: '#D32F2F', desc: 'IT support' },
];

const FEATURED_TASKERS = [
  { id: 't1', name: 'Tafadzwa M.', skills: 'Cleaning, Handyman', rating: 4.9, jobs: 156 },
  { id: 't2', name: 'Chipo D.', skills: 'Delivery, Shopping', rating: 4.8, jobs: 203 },
  { id: 't3', name: 'Mike S.', skills: 'Gardening, Moving', rating: 4.7, jobs: 89 },
  { id: 't4', name: 'Sarah K.', skills: 'Pet Care, Tutoring', rating: 4.9, jobs: 112 },
];

const TASKER_OFFERS = [
  { title: 'First task discount', subtitle: '20% off your first booking', color: '#2E7D32' },
  { title: 'Bundle & save', subtitle: 'Book 3+ hours, get 15% off', color: '#6366F1' },
];

const ACTIVE_STATUSES = ['posted', 'accepted', 'in_progress', 'en_route'];

const STATUS_LABELS: Record<string, string> = {
  posted: 'Posted',
  accepted: 'Accepted',
  in_progress: 'In Progress',
  en_route: 'En Route',
};

const CATEGORY_ICONS: Record<string, string> = {
  cleaning: 'brush',
  logistics: 'bicycle',
  personal_shopping: 'cart',
  household_help: 'hammer',
  other: 'briefcase',
};

export default function ErrandsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { errandsTasks } = useApp();
  const [loading, setLoading] = useState(true);
  const [showAllServices, setShowAllServices] = useState(false);

  const activeTasks = errandsTasks.filter((t) => ACTIVE_STATUSES.includes(t.status));

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.root}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={80} height={18} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View style={{ paddingHorizontal: PAD, marginTop: Spacing.m }}>
          <SkeletonLoader height={44} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={130} borderRadius={16} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width={180} height={20} style={{ marginBottom: 10 }} />
          <View style={{ flexDirection: 'row', gap: CAT_GAP, flexWrap: 'wrap' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <SkeletonLoader key={i} width={CAT_W} height={88} borderRadius={12} />
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} activeOpacity={0.7} style={s.circleBtn}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Errands</Text>
          <TouchableOpacity
            activeOpacity={0.75}
            style={s.historyBtn}
            onPress={() => router.push('/errands/history')}
          >
            <Icon name="time-outline" size={20} color={SemanticColors.errands} />
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={s.heroCard}>
          <Image source={require('../../assets/images/hero_food.jpg')} style={s.heroImage} />
          <View style={s.heroOverlay} />
          <View style={s.heroContent}>
            <Text style={s.heroTitle}>Need a hand?</Text>
            <Text style={s.heroSub}>Get tasks done, fast</Text>
          </View>
        </View>

        {/* Search */}
        <UnifiedSearchBar placeholder="Find a service or tasker..." context="Errands" />

        {/* Offers */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.offerRow}
        >
          {TASKER_OFFERS.map((o, idx) => (
            <TouchableOpacity
              key={idx}
              style={[s.offerCard, { backgroundColor: o.color + '10' }]}
              activeOpacity={0.85}
            >
              <View style={[s.offerDot, { backgroundColor: o.color }]} />
              <View>
                <Text style={[s.offerTitle, { color: o.color }]}>{o.title}</Text>
                <Text style={s.offerSub}>{o.subtitle}</Text>
              </View>
              <Icon name="chevron-forward" size={14} color={o.color} />
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Service Categories */}
        <View style={s.section}>
          <View style={s.sectionHeadRow}>
            <Text style={s.sectionTitle}>What do you need done?</Text>
            <TouchableOpacity
              style={s.seeAllBtn}
              activeOpacity={0.7}
              onPress={() => {
                haptics.selection();
                setShowAllServices((v) => !v);
              }}
            >
              <Text style={s.seeAllText}>{showAllServices ? 'Show less' : 'See all'}</Text>
              <Icon
                name={showAllServices ? 'chevron-up' : 'chevron-forward'}
                size={14}
                color={SemanticColors.errands}
              />
            </TouchableOpacity>
          </View>
          <View style={s.catGrid}>
            {(showAllServices ? SERVICE_CATEGORIES : SERVICE_CATEGORIES.slice(0, 6)).map(
              (cat, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[s.catCard, { borderColor: cat.color + '25' }]}
                  activeOpacity={0.75}
                  onPress={() => {
                    haptics.selection();
                    router.push(`/errands/tasker-search?q=${encodeURIComponent(cat.label)}`);
                  }}
                >
                  <View style={[s.catIconWrap, { backgroundColor: cat.color + '15' }]}>
                    <Icon name={cat.icon} size={22} color={cat.color} />
                  </View>
                  <Text style={s.catLabel}>{cat.label}</Text>
                  <Text style={s.catDesc}>{cat.desc}</Text>
                </TouchableOpacity>
              )
            )}
          </View>
        </View>

        {/* Active Tasks */}
        {activeTasks.length > 0 && (
          <View style={s.section}>
            <Text style={[s.sectionTitle, { marginBottom: Spacing.s }]}>Your active tasks</Text>
            {activeTasks.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={s.taskCard}
                activeOpacity={0.8}
                onPress={() => router.push(`/errands/task-details/${t.id}`)}
              >
                <View style={s.taskIconWrap}>
                  <Icon
                    name={CATEGORY_ICONS[t.category] || 'briefcase'}
                    size={20}
                    color={SemanticColors.errands}
                  />
                </View>
                <View style={s.taskInfo}>
                  <Text style={s.taskTitle}>{t.title}</Text>
                  <Text style={s.taskDetail}>
                    {t.taskerName || 'Searching for tasker'} — {t.schedule || 'Not scheduled'}
                  </Text>
                </View>
                <View
                  style={[
                    s.taskStatus,
                    {
                      backgroundColor:
                        t.status === 'in_progress' ? Colors.infoLight : SemanticColors.errandsLight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.taskStatusText,
                      {
                        color: t.status === 'in_progress' ? Colors.info : SemanticColors.errands,
                      },
                    ]}
                  >
                    {STATUS_LABELS[t.status] || t.status}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Featured Taskers */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { marginBottom: Spacing.s }]}>Top taskers</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.taskerRow}
          >
            {FEATURED_TASKERS.map((t) => (
              <TouchableOpacity
                key={t.id}
                style={s.taskerCard}
                activeOpacity={0.85}
                onPress={() => router.push(`/errands/tasker/${t.id}` as any)}
              >
                <View style={s.taskerAvatar}>
                  <Text style={s.taskerAvatarText}>{t.name[0]}</Text>
                </View>
                <View style={s.taskerInfo}>
                  <Text style={s.taskerName}>{t.name}</Text>
                  <Text style={s.taskerSkills} numberOfLines={1}>
                    {t.skills}
                  </Text>
                  <View style={s.taskerMeta}>
                    <Icon name="star" size={11} color="#F59E0B" />
                    <Text style={s.taskerRating}>{t.rating}</Text>
                    <Text style={s.taskerJobs}>({t.jobs} jobs)</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Post a task CTA */}
        <View style={s.section}>
          <TouchableOpacity
            style={s.ctaBtn}
            activeOpacity={0.85}
            onPress={() => {
              haptics.impact('medium');
              router.push('/errands/post-task' as any);
            }}
          >
            <Icon name="add-circle" size={20} color={Colors.white} />
            <Text style={s.ctaText}>Post a new task</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 60 }} />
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
    paddingVertical: Spacing.s,
  },
  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  historyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroCard: {
    marginHorizontal: PAD,
    height: 130,
    borderRadius: BorderRadius.l,
    overflow: 'hidden',
  },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15,23,42,0.35)' },
  heroContent: { position: 'absolute', bottom: Spacing.m, left: Spacing.m },
  heroTitle: { color: Colors.white, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, fontWeight: '500', marginTop: 2 },

  offerRow: { flexDirection: 'row', gap: 8, paddingLeft: PAD, marginTop: Spacing.m },
  offerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: BorderRadius.m,
    minWidth: 200,
  },
  offerDot: { width: 8, height: 8, borderRadius: 4 },
  offerTitle: { fontSize: 13, fontWeight: '700' },
  offerSub: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500' },

  section: { marginTop: Spacing.l, paddingHorizontal: PAD },
  sectionHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.s,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
  },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: 12, fontWeight: '700', color: SemanticColors.errands },

  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: CAT_GAP },
  catCard: {
    width: CAT_W,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  catIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  catLabel: { fontSize: 11, fontWeight: '700', color: Colors.textPrimary, textAlign: 'center' },
  catDesc: { fontSize: 9, color: Colors.textTertiary, textAlign: 'center', marginTop: 1 },

  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  taskIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  taskDetail: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  taskStatus: {
    paddingHorizontal: 10,
    height: 26,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskStatusText: { fontSize: 11, fontWeight: '700' },

  taskerRow: { flexDirection: 'row', gap: 10, paddingRight: PAD },
  taskerCard: {
    width: 150,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
    alignItems: 'center',
  },
  taskerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  taskerAvatarText: { fontSize: 18, fontWeight: '700', color: SemanticColors.errands },
  taskerInfo: { alignItems: 'center' },
  taskerName: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  taskerSkills: { fontSize: 10, color: Colors.textTertiary, marginTop: 1 },
  taskerMeta: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 4 },
  taskerRating: { fontSize: 11, fontWeight: '700', color: Colors.textSecondary },
  taskerJobs: { fontSize: 10, color: Colors.textTertiary },

  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    height: 52,
  },
  ctaText: { color: Colors.white, fontSize: 17, fontWeight: '700' },
});

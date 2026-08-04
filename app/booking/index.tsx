import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { Button } from '../../src/components/Button';

const SERVICE_CATEGORIES = [
  { id: 'cleaning', icon: 'sparkles-outline', label: 'Cleaning', color: SemanticColors.errands },
  { id: 'repair', icon: 'wrench-outline', label: 'Repairs', color: SemanticColors.ride },
  { id: 'wellness', icon: 'fitness-outline', label: 'Wellness', color: SemanticColors.eat },
  {
    id: 'consultation',
    icon: 'chatbubbles-outline',
    label: 'Consultation',
    color: SemanticColors.shop,
  },
  { id: 'photography', icon: 'camera-outline', label: 'Photography', color: SemanticColors.bills },
  { id: 'tutoring', icon: 'school-outline', label: 'Tutoring', color: Colors.info },
  { id: 'events', icon: 'calendar-outline', label: 'Events', color: Colors.warning },
  { id: 'other', icon: 'grid-outline', label: 'Other', color: Colors.textSecondary },
];

const PROVIDERS = [
  {
    id: 'p1',
    name: 'Sara Cleaning',
    rating: 4.8,
    jobs: 152,
    category: 'cleaning',
    color: SemanticColors.errands,
  },
  {
    id: 'p2',
    name: 'FixIt Pro',
    rating: 4.6,
    jobs: 89,
    category: 'repair',
    color: SemanticColors.ride,
  },
  {
    id: 'p3',
    name: 'Zen Massage',
    rating: 4.9,
    jobs: 234,
    category: 'wellness',
    color: SemanticColors.eat,
  },
  {
    id: 'p4',
    name: 'LegalEase',
    rating: 4.7,
    jobs: 56,
    category: 'consultation',
    color: SemanticColors.shop,
  },
];

const DATES = ['Mon 28', 'Tue 29', 'Wed 30', 'Thu 31', 'Fri 01', 'Sat 02', 'Sun 03'];

const TIME_SLOTS = [
  '8:00 AM',
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
];

const MY_BOOKINGS = [
  {
    id: 'b1',
    service: 'House Cleaning',
    provider: 'Sara Cleaning',
    date: '28 Jul 2026',
    time: '10:00 AM',
    status: 'upcoming' as const,
    price: 35,
  },
  {
    id: 'b2',
    service: 'Massage Therapy',
    provider: 'Zen Massage',
    date: '25 Jul 2026',
    time: '2:00 PM',
    status: 'completed' as const,
    price: 50,
  },
  {
    id: 'b3',
    service: 'Phone Repair',
    provider: 'FixIt Pro',
    date: '20 Jul 2026',
    time: '11:00 AM',
    status: 'cancelled' as const,
    price: 25,
  },
];

export default function BookingScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [tab, setTab] = useState<'book' | 'my'>('book');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState('Wed 30');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [step, setStep] = useState<'service' | 'confirm'>('service');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={100} height={20} />
            <SkeletonLoader width={36} height={36} borderRadius={18} />
          </View>
          <ScrollView contentContainerStyle={{ padding: Spacing.m }}>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.m }}>
              {[1, 2, 3, 4].map((i) => (
                <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
              ))}
            </View>
            <SkeletonLoader height={160} borderRadius={12} style={{ marginBottom: Spacing.m }} />
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  const filtered = selectedCategory
    ? PROVIDERS.filter((p) => p.category === selectedCategory)
    : PROVIDERS;

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Bookings</Text>
          <View style={s.headerBtn} />
        </View>

        <View style={s.tabBar}>
          <TouchableOpacity
            style={[s.tab, tab === 'book' && s.tabActive]}
            onPress={() => {
              setTab('book');
              setStep('service');
            }}
            activeOpacity={0.7}
          >
            <Text style={[s.tabText, tab === 'book' && s.tabTextActive]}>Book New</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.tab, tab === 'my' && s.tabActive]}
            onPress={() => setTab('my')}
            activeOpacity={0.7}
          >
            <Text style={[s.tabText, tab === 'my' && s.tabTextActive]}>My Bookings</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
          {tab === 'my' && (
            <View style={s.section}>
              {MY_BOOKINGS.map((b) => (
                <View key={b.id} style={s.bookingCard}>
                  <View style={s.bookingTop}>
                    <View style={s.bookingInfo}>
                      <Text style={s.bookingService}>{b.service}</Text>
                      <Text style={s.bookingProvider}>{b.provider}</Text>
                    </View>
                    <View
                      style={[
                        s.statusBadge,
                        b.status === 'upcoming' && s.statusUpcoming,
                        b.status === 'completed' && s.statusCompleted,
                        b.status === 'cancelled' && s.statusCancelled,
                      ]}
                    >
                      <Text
                        style={[
                          s.statusText,
                          b.status === 'upcoming' && s.statusTextUpcoming,
                          b.status === 'completed' && s.statusTextCompleted,
                          b.status === 'cancelled' && s.statusTextCancelled,
                        ]}
                      >
                        {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                  <View style={s.bookingMeta}>
                    <View style={s.metaItem}>
                      <Icon name="calendar-outline" size={14} color={Colors.textTertiary} />
                      <Text style={s.metaText}>{b.date}</Text>
                    </View>
                    <View style={s.metaItem}>
                      <Icon name="time-outline" size={14} color={Colors.textTertiary} />
                      <Text style={s.metaText}>{b.time}</Text>
                    </View>
                    <Text style={s.bookingPrice}>${b.price}</Text>
                  </View>
                  {b.status === 'upcoming' && (
                    <View style={s.bookingActions}>
                      <Button
                        title="Reschedule"
                        onPress={() => {}}
                        variant="outline"
                        size="small"
                      />
                      <Button title="Cancel" onPress={() => {}} variant="ghost" size="small" />
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {tab === 'book' && step === 'service' && (
            <>
              <View style={s.section}>
                <Text style={s.sectionTitle}>What service do you need?</Text>
                <View style={s.categoriesGrid}>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat.id}
                      style={[s.catCard, selectedCategory === cat.id && s.catCardActive]}
                      onPress={() =>
                        setSelectedCategory(selectedCategory === cat.id ? null : cat.id)
                      }
                      activeOpacity={0.7}
                    >
                      <View style={[s.catIcon, { backgroundColor: cat.color + '15' }]}>
                        <Icon name={cat.icon} size={22} color={cat.color} />
                      </View>
                      <Text style={s.catLabel}>{cat.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Choose Provider</Text>
                {filtered.map((p) => (
                  <TouchableOpacity
                    key={p.id}
                    style={[s.providerCard, selectedProvider === p.id && s.providerCardActive]}
                    onPress={() => setSelectedProvider(p.id)}
                    activeOpacity={0.7}
                  >
                    <View style={[s.providerAvatar, { backgroundColor: p.color }]}>
                      <Text style={s.providerInitial}>{p.name.charAt(0)}</Text>
                    </View>
                    <View style={s.providerInfo}>
                      <Text style={s.providerName}>{p.name}</Text>
                      <View style={s.providerRating}>
                        <Icon name="star" size={14} color={Colors.star} />
                        <Text style={s.ratingText}>{p.rating}</Text>
                        <Text style={s.jobsText}>({p.jobs} jobs)</Text>
                      </View>
                    </View>
                    <Icon name="chevron-forward" size={18} color={Colors.textTertiary} />
                  </TouchableOpacity>
                ))}
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Pick a Date</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={s.datesScroll}
                >
                  {DATES.map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[s.dateChip, selectedDate === d && s.dateChipActive]}
                      onPress={() => setSelectedDate(d)}
                      activeOpacity={0.7}
                    >
                      <Text style={[s.dateText, selectedDate === d && s.dateTextActive]}>{d}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Pick a Time</Text>
                <View style={s.timeGrid}>
                  {TIME_SLOTS.map((t) => (
                    <TouchableOpacity
                      key={t}
                      style={[s.timeSlot, selectedTime === t && s.timeSlotActive]}
                      onPress={() => setSelectedTime(t)}
                      activeOpacity={0.7}
                    >
                      <Text style={[s.timeText, selectedTime === t && s.timeTextActive]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={s.section}>
                <Button
                  title="Review Booking"
                  onPress={() => setStep('confirm')}
                  variant="primary"
                  disabled={!selectedProvider || !selectedTime}
                />
              </View>
            </>
          )}

          {tab === 'book' && step === 'confirm' && (
            <View style={s.section}>
              <View style={s.confirmCard}>
                <Text style={s.confirmTitle}>Confirm Booking</Text>
                {PROVIDERS.filter((p) => p.id === selectedProvider).map((p) => (
                  <View key={p.id} style={s.confirmRow}>
                    <View style={[s.confirmAvatar, { backgroundColor: p.color }]}>
                      <Text style={s.confirmInitial}>{p.name.charAt(0)}</Text>
                    </View>
                    <View style={s.confirmInfo}>
                      <Text style={s.confirmName}>{p.name}</Text>
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs }}
                      >
                        <Icon name="star" size={12} color={Colors.star} />
                        <Text style={s.confirmRating}>{p.rating}</Text>
                      </View>
                    </View>
                  </View>
                ))}
                <View style={s.divider} />
                <View style={s.confirmDetail}>
                  <Icon name="calendar-outline" size={16} color={Colors.textSecondary} />
                  <Text style={s.confirmDetailText}>
                    {selectedDate} at {selectedTime}
                  </Text>
                </View>
                <View style={s.divider} />
                <View style={s.confirmDetail}>
                  <Icon name="cash-outline" size={16} color={Colors.textSecondary} />
                  <Text style={s.confirmDetailText}>$35.00 — Fixed price</Text>
                </View>
                <View style={s.divider} />
                <View style={s.confirmTotal}>
                  <Text style={s.confirmTotalLabel}>Total</Text>
                  <Text style={s.confirmTotalValue}>$35.00</Text>
                </View>
              </View>

              <View style={{ marginTop: Spacing.l }}>
                <Button
                  title="Confirm & Book"
                  onPress={() => {
                    setTab('my');
                    setStep('service');
                  }}
                  variant="primary"
                />
              </View>
              <View style={{ marginTop: Spacing.s }}>
                <Button title="Back" onPress={() => setStep('service')} variant="ghost" />
              </View>
            </View>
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
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.l,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.primary },
  tabText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '600' },
  tabTextActive: { color: Colors.primary },
  scrollContent: { paddingBottom: Spacing.xxl },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  catCard: {
    width: '23%',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  catCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '06' },
  catIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  catLabel: {
    ...Typography.caption1,
    color: Colors.textPrimary,
    fontWeight: '500',
    textAlign: 'center',
  },
  providerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  providerCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '06' },
  providerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  providerInitial: { ...Typography.title3, color: Colors.white, fontWeight: '700' },
  providerInfo: { flex: 1 },
  providerName: { ...Typography.headline, color: Colors.textPrimary },
  providerRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxxs,
  },
  ratingText: { ...Typography.footnote, color: Colors.textPrimary, fontWeight: '600' },
  jobsText: { ...Typography.caption1, color: Colors.textTertiary },
  datesScroll: { gap: Spacing.s, paddingRight: Spacing.l },
  dateChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  dateText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '600' },
  dateTextActive: { color: Colors.white },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  timeSlot: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
    minWidth: '22%',
    alignItems: 'center',
  },
  timeSlotActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  timeText: { ...Typography.footnote, color: Colors.textSecondary, fontWeight: '500' },
  timeTextActive: { color: Colors.white },
  confirmCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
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
  confirmRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.m },
  confirmAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  confirmInitial: { ...Typography.title3, color: Colors.white, fontWeight: '700' },
  confirmInfo: { flex: 1 },
  confirmName: { ...Typography.headline, color: Colors.textPrimary },
  confirmRating: { ...Typography.footnote, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border },
  confirmDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.m,
  },
  confirmDetailText: { ...Typography.body, color: Colors.textPrimary, flex: 1 },
  confirmTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.m,
  },
  confirmTotalLabel: { ...Typography.headline, color: Colors.textPrimary },
  confirmTotalValue: { ...Typography.title3, color: Colors.primary },
  bookingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  bookingTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.s },
  bookingInfo: { flex: 1 },
  bookingService: { ...Typography.headline, color: Colors.textPrimary },
  bookingProvider: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.xs,
  },
  statusUpcoming: { backgroundColor: Colors.infoLight },
  statusCompleted: { backgroundColor: Colors.successLight },
  statusCancelled: { backgroundColor: Colors.errorLight },
  statusText: { ...Typography.caption1, fontWeight: '600' },
  statusTextUpcoming: { color: Colors.info },
  statusTextCompleted: { color: Colors.success },
  statusTextCancelled: { color: Colors.error },
  bookingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.s,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  metaText: { ...Typography.footnote, color: Colors.textTertiary },
  bookingPrice: { ...Typography.headline, color: Colors.textPrimary, marginLeft: 'auto' },
  bookingActions: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
});

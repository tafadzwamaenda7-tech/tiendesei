import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { mockTaskers } from '../../src/data/mockData';

const AVAILABILITY_FILTERS = ['All', 'Weekdays', 'Weekends', 'Evenings'] as const;
type AvailabilityFilter = (typeof AVAILABILITY_FILTERS)[number];
type SortOption = 'Highest Rated' | 'Most Tasks' | 'Nearest';

const AVAILABILITY_MAP: Record<string, string[]> = {
  Weekdays: ['8 AM - 5 PM', '9 AM - 6 PM', '7 AM - 5 PM', '8 AM - 4 PM'],
  Weekends: ['7 AM - 7 PM', '6 AM - 8 PM'],
  Evenings: ['6 AM - 8 PM', '7 AM - 7 PM'],
};

export default function TaskerSearchScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const params = useLocalSearchParams<{ q?: string }>();

  const [searchQuery, setSearchQuery] = useState(params.q ?? '');
  const [minRating, setMinRating] = useState(0);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('Highest Rated');
  const [showSortPicker, setShowSortPicker] = useState(false);

  const allSkills = useMemo(() => {
    const skillSet = new Set<string>();
    mockTaskers.forEach((t) => t.skills.forEach((sk) => skillSet.add(sk)));
    return Array.from(skillSet).sort();
  }, []);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const filtered = useMemo(() => {
    let result = mockTaskers.filter((tasker) => {
      const matchesSearch =
        tasker.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tasker.skills.some((sk) => sk.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesRating = tasker.rating >= minRating;
      const matchesSkills =
        selectedSkills.length === 0 || selectedSkills.some((sk) => tasker.skills.includes(sk));
      const matchesAvailability =
        availabilityFilter === 'All' ||
        AVAILABILITY_MAP[availabilityFilter]?.includes(tasker.availability);
      return matchesSearch && matchesRating && matchesSkills && matchesAvailability;
    });

    switch (sortBy) {
      case 'Highest Rated':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'Most Tasks':
        result.sort((a, b) => b.totalTasks - a.totalTasks);
        break;
      case 'Nearest':
        result.sort((a, b) => a.location.localeCompare(b.location));
        break;
    }

    return result;
  }, [searchQuery, minRating, selectedSkills, availabilityFilter, sortBy]);

  const RATING_OPTIONS = [0, 4, 4.5, 4.8];

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Find Taskers</Text>
        <View style={s.headerRight} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <View style={s.searchWrap}>
          <Icon name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name or skill..."
            placeholderTextColor={Colors.textTertiary}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Icon name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={s.filterSection}>
          <Text style={s.filterLabel}>Minimum Rating</Text>
          <View style={s.ratingOptions}>
            {RATING_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt}
                style={[s.ratingPill, minRating === opt && s.ratingPillActive]}
                activeOpacity={0.7}
                onPress={() => setMinRating(opt)}
              >
                <Icon
                  name="star"
                  size={12}
                  color={minRating === opt ? Colors.white : Colors.star}
                />
                <Text style={[s.ratingPillText, minRating === opt && s.ratingPillTextActive]}>
                  {opt === 0 ? 'Any' : `${opt}+`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.filterSection}>
          <Text style={s.filterLabel}>Skills</Text>
          <View style={s.skillsWrap}>
            {allSkills.map((skill) => (
              <TouchableOpacity
                key={skill}
                style={[s.skillChip, selectedSkills.includes(skill) && s.skillChipActive]}
                activeOpacity={0.7}
                onPress={() => toggleSkill(skill)}
              >
                <Text
                  style={[s.skillChipText, selectedSkills.includes(skill) && s.skillChipTextActive]}
                >
                  {skill}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.filterSection}>
          <Text style={s.filterLabel}>Availability</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.availRow}
          >
            {AVAILABILITY_FILTERS.map((filter) => (
              <TouchableOpacity
                key={filter}
                style={[s.availPill, availabilityFilter === filter && s.availPillActive]}
                activeOpacity={0.7}
                onPress={() => setAvailabilityFilter(filter)}
              >
                <Text
                  style={[s.availPillText, availabilityFilter === filter && s.availPillTextActive]}
                >
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={s.resultsHeader}>
          <Text style={s.resultsCount}>
            {filtered.length} tasker{filtered.length !== 1 ? 's' : ''} found
          </Text>
          <TouchableOpacity
            style={s.sortBtn}
            activeOpacity={0.7}
            onPress={() => setShowSortPicker(!showSortPicker)}
          >
            <Icon name="swap-vertical" size={14} color={SemanticColors.errands} />
            <Text style={s.sortBtnText}>{sortBy}</Text>
          </TouchableOpacity>
        </View>

        {showSortPicker && (
          <View style={s.sortPicker}>
            {(['Highest Rated', 'Most Tasks', 'Nearest'] as SortOption[]).map((option) => (
              <TouchableOpacity
                key={option}
                style={[s.sortOption, sortBy === option && s.sortOptionActive]}
                activeOpacity={0.7}
                onPress={() => {
                  setSortBy(option);
                  setShowSortPicker(false);
                }}
              >
                <Text style={[s.sortOptionText, sortBy === option && s.sortOptionTextActive]}>
                  {option}
                </Text>
                {sortBy === option && (
                  <Icon name="checkmark" size={16} color={SemanticColors.errands} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {filtered.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIcon}>
              <Icon
                name="account-search"
                size={40}
                color={Colors.textTertiary}
                family="material-community"
              />
            </View>
            <Text style={s.emptyTitle}>No taskers found</Text>
            <Text style={s.emptySubtitle}>Try adjusting your filters</Text>
          </View>
        ) : (
          filtered.map((tasker) => (
            <TouchableOpacity
              key={tasker.id}
              style={s.taskerCard}
              activeOpacity={0.7}
              onPress={() => router.push(`/errands/tasker/${tasker.id}`)}
            >
              <View style={s.cardTop}>
                <View style={s.avatar}>
                  <Icon name="person" size={24} color={SemanticColors.errands} />
                </View>
                <View style={s.taskerInfo}>
                  <View style={s.nameRow}>
                    <Text style={s.taskerName}>{tasker.name}</Text>
                    {tasker.verified && (
                      <Icon name="checkmark-circle" size={16} color={Colors.success} />
                    )}
                  </View>
                  <View style={s.ratingRow}>
                    <Icon name="star" size={14} color={Colors.star} />
                    <Text style={s.ratingText}>{tasker.rating.toFixed(1)}</Text>
                    <Text style={s.taskCount}>· {tasker.totalTasks} tasks</Text>
                  </View>
                </View>
              </View>

              <View style={s.skillsRow}>
                {tasker.skills.slice(0, 3).map((skill) => (
                  <View key={skill} style={s.skillPill}>
                    <Text style={s.skillPillText}>{skill}</Text>
                  </View>
                ))}
              </View>

              <View style={s.cardBottom}>
                <View style={s.locationRow}>
                  <Icon name="location" size={14} color={Colors.textTertiary} />
                  <Text style={s.locationText}>{tasker.location}</Text>
                </View>
                <Text style={s.availText}>{tasker.availability}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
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
  headerTitle: {
    flex: 1,
    ...Typography.largeTitle,
    color: Colors.textPrimary,
    marginLeft: Spacing.s,
  },
  headerRight: { width: 40 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 48,
    gap: Spacing.s,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  searchInput: { flex: 1, ...Typography.subhead, color: Colors.textPrimary },
  filterSection: { marginBottom: Spacing.l },
  filterLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  ratingOptions: { flexDirection: 'row', gap: Spacing.s },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ratingPillActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  ratingPillText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  ratingPillTextActive: { color: Colors.white },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  skillChip: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  skillChipActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  skillChipText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  skillChipTextActive: { color: Colors.white },
  availRow: { gap: Spacing.s },
  availPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  availPillActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  availPillText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  availPillTextActive: { color: Colors.white },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  resultsCount: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  sortBtnText: { ...Typography.caption1, fontWeight: '600', color: SemanticColors.errands },
  sortPicker: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.m,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  sortOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  sortOptionActive: { backgroundColor: SemanticColors.errandsLight },
  sortOptionText: { ...Typography.subhead, color: Colors.textSecondary },
  sortOptionTextActive: { color: SemanticColors.errands, fontWeight: '600' },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.xs },
  emptySubtitle: { ...Typography.subhead, color: Colors.textTertiary, textAlign: 'center' },
  taskerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskerInfo: { flex: 1, marginLeft: Spacing.ms },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  taskerName: { ...Typography.headline, color: Colors.textPrimary },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.xxs,
  },
  ratingText: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  taskCount: { ...Typography.caption1, color: Colors.textTertiary },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.s,
  },
  skillPill: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
  },
  skillPillText: { ...Typography.caption2, color: SemanticColors.errands, fontWeight: '600' },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  locationText: { ...Typography.caption1, color: Colors.textTertiary },
  availText: { ...Typography.caption1, color: Colors.textTertiary },
});

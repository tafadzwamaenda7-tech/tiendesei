import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
const QUICK_TAGS = ['Punctual', 'Professional', 'Friendly', 'Skilled', 'Clean', 'Would hire again'];

export default function RateTaskerScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getErrandsTask, rateErrandsTask } = useApp();

  const task = getErrandsTask(id);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [review, setReview] = useState('');

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a star rating before submitting.');
      return;
    }
    const fullReview = selectedTags.length > 0 ? `${selectedTags.join(', ')}. ${review}` : review;
    rateErrandsTask(id, rating, fullReview);
    router.replace('/errands' as any);
  };

  const handleSkip = () => {
    router.replace('/errands' as any);
  };

  if (!task) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Rate Tasker</Text>
          <View style={s.headerRight} />
        </View>
        <View style={s.notFound}>
          <Icon name="alert-circle" size={48} color={Colors.textTertiary} />
          <Text style={s.notFoundText}>Task not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={120} height={20} style={{ marginLeft: 16 }} />
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Rate Tasker</Text>
        <View style={s.headerRight} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <View style={s.taskerCard}>
          <View style={s.avatar}>
            <Icon name="person" size={36} color={SemanticColors.errands} />
          </View>
          <Text style={s.taskerName}>{task.taskerName}</Text>
          <Text style={s.serviceName}>{task.serviceName}</Text>
          <Text style={s.taskTitle}>{task.title}</Text>
        </View>

        <View style={s.ratingSection}>
          <View style={s.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                style={s.starBtn}
                activeOpacity={0.7}
                onPress={() => setRating(star)}
              >
                <Icon
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={48}
                  color={star <= rating ? Colors.star : Colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          <Text style={s.ratingLabel}>{rating > 0 ? RATING_LABELS[rating] : 'Tap to rate'}</Text>
        </View>

        <View style={s.tagsSection}>
          <Text style={s.sectionLabel}>Quick Tags</Text>
          <View style={s.tagsRow}>
            {QUICK_TAGS.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[s.tag, selectedTags.includes(tag) && s.tagActive]}
                activeOpacity={0.7}
                onPress={() => toggleTag(tag)}
              >
                <Text style={[s.tagText, selectedTags.includes(tag) && s.tagTextActive]}>
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={s.reviewSection}>
          <Text style={s.sectionLabel}>Your Review</Text>
          <TextInput
            style={s.reviewInput}
            value={review}
            onChangeText={setReview}
            placeholder="Tell us about your experience..."
            placeholderTextColor={Colors.textTertiary}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[s.submitBtn, rating === 0 && s.submitBtnDisabled]}
          activeOpacity={0.7}
          onPress={handleSubmit}
        >
          <Text style={s.submitBtnText}>Submit Review</Text>
        </TouchableOpacity>

        <TouchableOpacity style={s.skipBtn} activeOpacity={0.7} onPress={handleSkip}>
          <Text style={s.skipBtnText}>Skip for now</Text>
        </TouchableOpacity>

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
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.m,
  },
  notFoundText: { ...Typography.headline, color: Colors.textTertiary },
  taskerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.xl,
    alignItems: 'center',
    marginTop: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  taskerName: { ...Typography.title2, color: Colors.textPrimary, marginBottom: Spacing.xs },
  serviceName: {
    ...Typography.subhead,
    color: SemanticColors.errands,
    fontWeight: '600',
    marginBottom: Spacing.xxs,
  },
  taskTitle: { ...Typography.caption1, color: Colors.textTertiary, textAlign: 'center' },
  ratingSection: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.l,
  },
  starsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  starBtn: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingLabel: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginTop: Spacing.s,
  },
  tagsSection: { marginBottom: Spacing.l },
  sectionLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  tag: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  tagText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tagTextActive: { color: Colors.white },
  reviewSection: { marginBottom: Spacing.l },
  reviewInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.m,
    ...Typography.body,
    color: Colors.textPrimary,
    minHeight: 120,
    ...Shadow.xs,
  },
  submitBtn: {
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
    ...Shadow.sm,
  },
  submitBtnDisabled: {
    backgroundColor: Colors.border,
  },
  submitBtnText: { ...Typography.buttonPrimary, color: Colors.white },
  skipBtn: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtnText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '500' },
});

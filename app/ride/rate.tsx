import React, { useState, useEffect, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const MOCK_DRIVER = {
  name: 'Tinashe M.',
  initials: 'TM',
  vehicle: 'Toyota Vitz',
  plate: 'ABC 1234',
};

const FEEDBACK_TAGS = [
  'Great conversation',
  'Clean car',
  'Smooth ride',
  'Knew the route',
  'Safe driving',
  'Good music',
];

const TIP_OPTIONS = [0, 1, 2, 5] as const;

export default function RateDriverScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [rating, setRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [selectedTip, setSelectedTip] = useState<number>(0);

  const handleTagToggle = useCallback((tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleSubmit = useCallback(() => {
    if (rating === 0) {
      Alert.alert('Rating required', 'Please select a star rating before submitting.');
      return;
    }
    Alert.alert('Review submitted', 'Thank you for your feedback!');
    router.replace('/');
  }, [rating, router]);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 44 }} />
        </View>
        <View style={s.scrollContent}>
          <SkeletonLoader height={80} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={120} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={100} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={80} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={80} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Rate Your Trip</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Driver Card */}
        <View style={s.card}>
          <View style={s.driverRow}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{MOCK_DRIVER.initials}</Text>
            </View>
            <View style={s.driverInfo}>
              <Text style={s.driverName}>{MOCK_DRIVER.name}</Text>
              <Text style={s.driverVehicle}>
                {MOCK_DRIVER.vehicle} · {MOCK_DRIVER.plate}
              </Text>
            </View>
          </View>
        </View>

        {/* Star Rating */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>How was your trip?</Text>
          <View style={s.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                activeOpacity={0.7}
                onPress={() => setRating(star)}
                style={s.starBtn}
              >
                <Icon
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={32}
                  color={star <= rating ? Colors.star : Colors.border}
                />
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={s.ratingText}>
              {rating === 1 && 'Poor'}
              {rating === 2 && 'Fair'}
              {rating === 3 && 'Good'}
              {rating === 4 && 'Great'}
              {rating === 5 && 'Excellent'}
            </Text>
          )}
        </View>

        {/* Feedback Tags */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>What went well?</Text>
          <View style={s.tagsGrid}>
            {FEEDBACK_TAGS.map((tag) => {
              const isActive = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  activeOpacity={0.7}
                  onPress={() => handleTagToggle(tag)}
                  style={[s.tag, isActive ? s.tagActive : s.tagInactive]}
                >
                  <Text style={[s.tagText, isActive ? s.tagTextActive : s.tagTextInactive]}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Comment */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Leave a comment</Text>
          <TextInput
            style={s.commentInput}
            multiline
            numberOfLines={3}
            placeholder="Tell us more..."
            placeholderTextColor={Colors.textTertiary}
            value={comment}
            onChangeText={setComment}
            textAlignVertical="top"
          />
        </View>

        {/* Tip */}
        <View style={s.card}>
          <Text style={s.sectionTitle}>Add a tip</Text>
          <View style={s.tipRow}>
            {TIP_OPTIONS.map((tip) => {
              const isActive = selectedTip === tip;
              return (
                <TouchableOpacity
                  key={tip}
                  activeOpacity={0.7}
                  onPress={() => setSelectedTip(tip)}
                  style={[s.tipBtn, isActive ? s.tipBtnActive : s.tipBtnInactive]}
                >
                  <Text
                    style={[s.tipBtnText, isActive ? s.tipBtnTextActive : s.tipBtnTextInactive]}
                  >
                    {tip === 0 ? '$0' : `$${tip}`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Submit */}
        <TouchableOpacity activeOpacity={0.7} style={s.submitBtn} onPress={handleSubmit}>
          <Text style={s.submitBtnText}>Submit Review</Text>
        </TouchableOpacity>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  headerTitle: { flex: 1, textAlign: 'center', ...Typography.largeTitle, fontSize: 20 },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingTop: Spacing.m, gap: Spacing.m },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },

  driverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.headline,
    color: Colors.textInverse,
    fontSize: 18,
  },
  driverInfo: {
    flex: 1,
  },
  driverName: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  driverVehicle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: 2,
  },

  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.l,
  },
  starBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
    fontWeight: '500',
  },

  tagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  tag: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagActive: {
    backgroundColor: Colors.info,
  },
  tagInactive: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tagText: {
    ...Typography.subhead,
    fontWeight: '500',
  },
  tagTextActive: {
    color: Colors.textInverse,
  },
  tagTextInactive: {
    color: Colors.textSecondary,
  },

  commentInput: {
    ...Typography.body,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    minHeight: 100,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceSecondary,
  },

  tipRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  tipBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: BorderRadius.m,
  },
  tipBtnActive: {
    backgroundColor: Colors.primary,
  },
  tipBtnInactive: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipBtnText: {
    ...Typography.headline,
  },
  tipBtnTextActive: {
    color: Colors.textInverse,
  },
  tipBtnTextInactive: {
    color: Colors.textSecondary,
  },

  submitBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.info,
    height: 52,
    borderRadius: BorderRadius.m,
  },
  submitBtnText: { ...Typography.buttonPrimary },
});

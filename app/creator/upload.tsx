import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const RESTAURANTS = [
  { id: 'r1', name: 'Chicken Inn', icon: 'restaurant' },
  { id: 'r2', name: "Galito's", icon: 'flame' },
  { id: 'r3', name: 'Pizzinni', icon: 'pizza' },
  { id: 'r4', name: 'Amanzi', icon: 'water' },
  { id: 'r5', name: 'Ocean Basket', icon: 'fish' },
];

const MENU_ITEMS: Record<string, { id: string; name: string; price: string }[]> = {
  r1: [
    { id: 'm1', name: 'Classic Smash Burger', price: '$8.50' },
    { id: 'm2', name: 'Chicken Wings Bucket', price: '$12.00' },
    { id: 'm3', name: 'Loaded Fries', price: '$5.50' },
    { id: 'm4', name: 'Grilled Chicken Wrap', price: '$7.00' },
  ],
  r2: [
    { id: 'm5', name: 'Spicy Peri-Peri Chicken', price: '$11.00' },
    { id: 'm6', name: 'Peri-Peri Wings', price: '$9.50' },
    { id: 'm7', name: 'Burger Meal', price: '$8.00' },
  ],
  r3: [
    { id: 'm8', name: 'Truffle Mushroom Pizza', price: '$14.00' },
    { id: 'm9', name: 'Pepperoni Pizza', price: '$12.00' },
    { id: 'm10', name: 'Margherita', price: '$10.00' },
  ],
  r4: [
    { id: 'm11', name: 'Wagyu Beef Steak', price: '$32.00' },
    { id: 'm12', name: 'Grilled Salmon', price: '$18.00' },
  ],
  r5: [
    { id: 'm13', name: 'Japanese Salmon Roll', price: '$16.00' },
    { id: 'm14', name: 'Calamari Starter', price: '$9.00' },
    { id: 'm15', name: 'Fish & Chips', price: '$11.00' },
  ],
};

type UploadState = 'idle' | 'uploading' | 'submitted';

export default function UploadVideoScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [progress, setProgress] = useState(0);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [selectedMenuItem, setSelectedMenuItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const filteredRestaurants = RESTAURANTS.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const menuItems = selectedRestaurant ? MENU_ITEMS[selectedRestaurant] || [] : [];

  const handleSelectRestaurant = useCallback((id: string) => {
    setSelectedRestaurant(id);
    setSelectedMenuItem(null);
  }, []);

  const handleStartUpload = useCallback(() => {
    setUploadState('uploading');
    setProgress(0);
    let currentProgress = 0;
    progressRef.current = setInterval(() => {
      currentProgress += Math.random() * 8 + 2;
      if (currentProgress >= 100) {
        currentProgress = 100;
        if (progressRef.current) clearInterval(progressRef.current);
        setProgress(100);
        setTimeout(() => setUploadState('idle'), 500);
      } else {
        setProgress(Math.min(Math.round(currentProgress), 100));
      }
    }, 300);
  }, []);

  const handleSubmit = useCallback(() => {
    setUploadState('submitted');
  }, []);

  useEffect(() => {
    return () => {
      if (progressRef.current) clearInterval(progressRef.current);
    };
  }, []);

  const selectedRestaurantData = RESTAURANTS.find((r) => r.id === selectedRestaurant);
  const selectedMenuItemData = menuItems.find((m) => m.id === selectedMenuItem);
  const canSubmit = selectedRestaurant && selectedMenuItem && uploadState === 'idle';

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader height={30} width="40%" style={{ marginBottom: 16 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  if (uploadState === 'submitted') {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
              <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
            <Text style={s.headerTitle}>Upload Video</Text>
            <View style={s.headerBtn} />
          </View>
          <View style={s.successContainer}>
            <View style={s.successIconCircle}>
              <Icon name="checkmark-circle" size={64} color={Colors.success} />
            </View>
            <Text style={s.successTitle}>Submitted!</Text>
            <Text style={s.successSubtitle}>
              Your video is under AI review.{'\n'}We will notify you once it is approved.
            </Text>
            <TouchableOpacity
              style={s.backToHubBtn}
              activeOpacity={0.7}
              onPress={() => router.push('/creator')}
            >
              <Text style={s.backToHubText}>Back to Creator Hub</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Upload Video</Text>
          <View style={s.headerBtn} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={s.uploadZone}
            activeOpacity={0.7}
            onPress={uploadState === 'idle' ? handleStartUpload : undefined}
          >
            <View style={s.uploadIconCircle}>
              <Icon name="videocam" size={32} color={SemanticColors.eat} />
            </View>
            <Text style={s.uploadTitle}>
              {uploadState === 'uploading' ? 'Uploading...' : 'Tap to Upload'}
            </Text>
            <Text style={s.uploadSubtitle}>1080x1920 min, 30 FPS</Text>
            {uploadState === 'uploading' && (
              <View style={s.progressBarContainer}>
                <View style={s.progressBarBg}>
                  <View style={[s.progressBarFill, { width: `${progress}%` }]} />
                </View>
                <Text style={s.progressText}>{progress}%</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={s.sectionLabel}>
            <Icon name="location" size={16} color={SemanticColors.eat} />
            <Text style={s.sectionLabelText}>Tag Restaurant</Text>
          </View>

          <View style={s.searchContainer}>
            <Icon name="search" size={18} color={Colors.textTertiary} />
            <TextInput
              style={s.searchInput}
              placeholder="Search restaurants..."
              placeholderTextColor={Colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <View style={s.chipRow}>
            {filteredRestaurants.map((restaurant) => {
              const isSelected = selectedRestaurant === restaurant.id;
              return (
                <TouchableOpacity
                  key={restaurant.id}
                  style={[s.chip, isSelected && s.chipSelected]}
                  activeOpacity={0.7}
                  onPress={() => handleSelectRestaurant(restaurant.id)}
                >
                  <Icon
                    name={restaurant.icon}
                    size={16}
                    color={isSelected ? Colors.white : SemanticColors.eat}
                  />
                  <Text style={[s.chipText, isSelected && s.chipTextSelected]}>
                    {restaurant.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selectedRestaurant && (
            <>
              <View style={s.sectionLabel}>
                <Icon name="restaurant" size={16} color={SemanticColors.eat} />
                <Text style={s.sectionLabelText}>Tag Menu Item</Text>
              </View>

              <View style={s.menuList}>
                {menuItems.map((item) => {
                  const isSelected = selectedMenuItem === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[s.menuItem, isSelected && s.menuItemSelected]}
                      activeOpacity={0.7}
                      onPress={() => setSelectedMenuItem(item.id)}
                    >
                      <View style={s.menuItemLeft}>
                        <View style={[s.menuRadio, isSelected && s.menuRadioSelected]}>
                          {isSelected && <Icon name="checkmark" size={14} color={Colors.white} />}
                        </View>
                        <View>
                          <Text style={[s.menuItemName, isSelected && s.menuItemNameSelected]}>
                            {item.name}
                          </Text>
                          <Text style={s.menuItemPrice}>{item.price}</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {selectedRestaurantData && selectedMenuItemData && (
            <View style={s.previewCard}>
              <Text style={s.previewLabel}>Preview</Text>
              <View style={s.previewRow}>
                <View style={[s.previewDot, { backgroundColor: SemanticColors.eat }]} />
                <Text style={s.previewText}>{selectedRestaurantData.name}</Text>
              </View>
              <View style={s.previewRow}>
                <View style={[s.previewDot, { backgroundColor: SemanticColors.eat }]} />
                <Text style={s.previewText}>
                  {selectedMenuItemData.name} ({selectedMenuItemData.price})
                </Text>
              </View>
            </View>
          )}

          <TouchableOpacity
            style={[s.submitBtn, !canSubmit && s.submitBtnDisabled]}
            activeOpacity={0.7}
            onPress={canSubmit ? handleSubmit : undefined}
            disabled={!canSubmit}
          >
            <Icon name="send" size={20} color={Colors.white} />
            <Text style={s.submitText}>Submit for Review</Text>
          </TouchableOpacity>

          <View style={{ height: Spacing.xxl }} />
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
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  uploadZone: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    height: 200,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  uploadIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  uploadTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  uploadSubtitle: {
    ...Typography.caption1,
    marginTop: Spacing.xxs,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.m,
    width: '100%',
    gap: Spacing.s,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.surfaceSecondary,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: SemanticColors.eat,
  },
  progressText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: SemanticColors.eat,
    minWidth: 36,
    textAlign: 'right',
  },

  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    marginBottom: Spacing.m,
    gap: Spacing.s,
  },
  sectionLabelText: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginHorizontal: Spacing.l,
    paddingHorizontal: Spacing.m,
    height: Layout.inputHeight,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    padding: 0,
  },

  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.m,
    gap: Spacing.s,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SemanticColors.eatLight,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
    gap: Spacing.xs,
  },
  chipSelected: {
    backgroundColor: SemanticColors.eat,
  },
  chipText: {
    ...Typography.subhead,
    fontWeight: '500',
    color: SemanticColors.eat,
  },
  chipTextSelected: {
    color: Colors.white,
  },

  menuList: {
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
  },
  menuItem: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 44,
    justifyContent: 'center',
    ...Shadow.xs,
  },
  menuItemSelected: {
    borderColor: SemanticColors.eat,
    backgroundColor: SemanticColors.eatLight,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  menuRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRadioSelected: {
    borderColor: SemanticColors.eat,
    backgroundColor: SemanticColors.eat,
  },
  menuItemName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  menuItemNameSelected: {
    color: SemanticColors.eat,
  },
  menuItemPrice: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },

  previewCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  previewLabel: {
    ...Typography.caption2,
    marginBottom: Spacing.s,
    color: Colors.textTertiary,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  previewDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  previewText: {
    ...Typography.subhead,
    color: Colors.textPrimary,
  },

  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
    height: Layout.buttonHeight,
    gap: Spacing.s,
    ...Shadow.sm,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitText: {
    ...Typography.buttonPrimary,
  },

  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  successIconCircle: {
    marginBottom: Spacing.l,
  },
  successTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  successSubtitle: {
    ...Typography.body,
    textAlign: 'center',
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  backToHubBtn: {
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.xl,
    height: Layout.buttonHeight,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  backToHubText: {
    ...Typography.buttonPrimary,
  },
});

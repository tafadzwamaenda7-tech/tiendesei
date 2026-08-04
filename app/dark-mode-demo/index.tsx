import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { ThemeMode, getThemeColors } from '../../src/theme/darkColors';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const THEME_OPTIONS: { label: string; value: ThemeMode }[] = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'System', value: 'dark' },
];

export default function DarkModeDemoScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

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

  const c = getThemeColors(themeMode);

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: c.background }]}>
      <View style={[s.container, { backgroundColor: c.background }]}>
        <View style={[s.header, { backgroundColor: c.surface }]}>
          <TouchableOpacity
            onPress={() => safeBack()}
            style={[s.backBtn, { backgroundColor: c.surfaceSecondary }]}
          >
            <Icon name="chevron-back" size={20} color={c.textPrimary} />
          </TouchableOpacity>
          <Text style={[s.headerTitle, { color: c.textPrimary }]}>Dark Mode</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={[s.section, { marginTop: Spacing.m }]}>
            <Text style={[s.sectionLabel, { color: c.textTertiary }]}>THEME</Text>
            <View style={[s.themeCard, { backgroundColor: c.surface }, Shadow.xs]}>
              <View style={[s.themeToggle, { backgroundColor: c.surfaceSecondary }]}>
                {THEME_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.label}
                    style={[s.themeBtn, themeMode === opt.value && { backgroundColor: c.primary }]}
                    activeOpacity={0.7}
                    onPress={() => setThemeMode(opt.value)}
                  >
                    <Text
                      style={[
                        s.themeBtnText,
                        { color: themeMode === opt.value ? '#212121' : c.textSecondary },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          <View style={s.section}>
            <Text style={[s.sectionLabel, { color: c.textTertiary }]}>PREVIEW</Text>

            <View style={[s.previewCard, { backgroundColor: c.surface }, Shadow.xs]}>
              <Text style={[s.previewTitle, { color: c.textPrimary }]}>Premium Bundle</Text>
              <Text style={[s.previewSubtitle, { color: c.textSecondary }]}>
                Everything you need in one package
              </Text>
              <View style={s.previewPriceRow}>
                <Text style={[s.previewPrice, { color: c.primary }]}>$49.99</Text>
                <Text style={[s.previewPriceStrike, { color: c.textTertiary }]}>$79.99</Text>
              </View>
            </View>

            <View style={[s.previewCard, { backgroundColor: c.surface }, Shadow.xs]}>
              <Text style={[s.sectionLabel, { color: c.textTertiary, marginBottom: Spacing.s }]}>
                BUTTON
              </Text>
              <TouchableOpacity
                style={[s.btnPrimary, { backgroundColor: c.primary }]}
                activeOpacity={0.7}
              >
                <Text style={s.btnPrimaryText}>Add to Cart</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.btnSecondary, { backgroundColor: c.surfaceSecondary }]}
                activeOpacity={0.7}
              >
                <Text style={[s.btnSecondaryText, { color: c.primary }]}>View Details</Text>
              </TouchableOpacity>
            </View>

            <View style={[s.previewCard, { backgroundColor: c.surface }, Shadow.xs]}>
              <Text style={[s.sectionLabel, { color: c.textTertiary, marginBottom: Spacing.s }]}>
                LIST ITEM
              </Text>
              <View style={[s.listItem, { borderBottomColor: c.border }]}>
                <Icon name="bag-handle" size={20} color={c.primary} />
                <View style={s.listItemContent}>
                  <Text style={[s.listItemTitle, { color: c.textPrimary }]}>Order #1234</Text>
                  <Text style={[s.listItemSubtitle, { color: c.textSecondary }]}>
                    Delivered 2 hours ago
                  </Text>
                </View>
                <Text style={[s.listItemRight, { color: c.success }]}>$25.00</Text>
              </View>
              <View style={s.listItem}>
                <Icon name="restaurant" size={20} color={c.primary} />
                <View style={s.listItemContent}>
                  <Text style={[s.listItemTitle, { color: c.textPrimary }]}>Lunch Order</Text>
                  <Text style={[s.listItemSubtitle, { color: c.textSecondary }]}>Preparing</Text>
                </View>
                <Text style={[s.listItemRight, { color: c.warning }]}>$12.50</Text>
              </View>
            </View>

            <View style={[s.previewCard, { backgroundColor: c.surface }, Shadow.xs]}>
              <Text style={[s.sectionLabel, { color: c.textTertiary, marginBottom: Spacing.s }]}>
                COLOR PALETTE
              </Text>
              <View style={s.swatchRow}>
                <View style={s.swatchCol}>
                  <View style={[s.swatch, { backgroundColor: c.primary }]} />
                  <Text style={[s.swatchLabel, { color: c.textSecondary }]}>Primary</Text>
                </View>
                <View style={s.swatchCol}>
                  <View style={[s.swatch, { backgroundColor: c.success }]} />
                  <Text style={[s.swatchLabel, { color: c.textSecondary }]}>Success</Text>
                </View>
                <View style={s.swatchCol}>
                  <View style={[s.swatch, { backgroundColor: c.warning }]} />
                  <Text style={[s.swatchLabel, { color: c.textSecondary }]}>Warning</Text>
                </View>
                <View style={s.swatchCol}>
                  <View style={[s.swatch, { backgroundColor: c.error }]} />
                  <Text style={[s.swatchLabel, { color: c.textSecondary }]}>Error</Text>
                </View>
                <View style={s.swatchCol}>
                  <View style={[s.swatch, { backgroundColor: c.info }]} />
                  <Text style={[s.swatchLabel, { color: c.textSecondary }]}>Info</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={s.section}>
            <Text style={[s.sectionLabel, { color: c.textTertiary }]}>ABOUT</Text>
            <View style={[s.infoCard, { backgroundColor: c.surface }, Shadow.xs]}>
              <Icon name="information-circle" size={24} color={c.info} />
              <View style={s.infoContent}>
                <Text style={[s.infoTitle, { color: c.textPrimary }]}>Theme System</Text>
                <Text style={[s.infoBody, { color: c.textSecondary }]}>
                  This app supports light and dark themes. Colors adapt automatically based on your
                  selection. System mode follows your device settings.
                </Text>
              </View>
            </View>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
  sectionLabel: {
    ...Typography.caption2,
    marginBottom: Spacing.s,
    marginLeft: Spacing.xxs,
  },

  themeCard: {
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
  },
  themeToggle: {
    flexDirection: 'row',
    borderRadius: BorderRadius.s,
    padding: Spacing.xxs,
  },
  themeBtn: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.s - 2,
  },
  themeBtnText: {
    ...Typography.subhead,
    fontWeight: '600',
  },

  previewCard: {
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  previewTitle: {
    ...Typography.headline,
    marginBottom: Spacing.xxxs,
  },
  previewSubtitle: {
    ...Typography.subhead,
    marginBottom: Spacing.ms,
  },
  previewPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  previewPrice: {
    ...Typography.priceLarge,
  },
  previewPriceStrike: {
    ...Typography.subhead,
    textDecorationLine: 'line-through',
  },

  btnPrimary: {
    borderRadius: BorderRadius.s,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  btnPrimaryText: {
    ...Typography.buttonPrimary,
  },
  btnSecondary: {
    borderRadius: BorderRadius.s,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
  },
  btnSecondaryText: {
    ...Typography.buttonSecondary,
  },

  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: Spacing.ms,
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    marginBottom: Spacing.xxxs,
  },
  listItemSubtitle: {
    ...Typography.caption1,
  },
  listItemRight: {
    ...Typography.subhead,
    fontWeight: '600',
  },

  swatchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  swatchCol: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
  },
  swatchLabel: {
    ...Typography.caption1,
  },

  infoCard: {
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    flexDirection: 'row',
    gap: Spacing.ms,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    ...Typography.subhead,
    fontWeight: '600',
    marginBottom: Spacing.xxxs,
  },
  infoBody: {
    ...Typography.caption1,
    lineHeight: 18,
  },
});

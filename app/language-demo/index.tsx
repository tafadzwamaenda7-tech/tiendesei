import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Icon } from '../../src/components/Icon';
import { useSafeBack } from '../../src/utils/navigation';
import { i18n } from '../../src/i18n';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow, Layout } from '../../src/theme/spacing';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

type LangOption = {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  available: boolean;
};

const LANGUAGES: LangOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: 'globe', available: true },
  { code: 'sn', name: 'Shona', nativeName: 'ChiShona', flag: 'globe', available: true },
  { code: 'nd', name: 'Ndebele', nativeName: 'isiNdebele', flag: 'globe', available: false },
];

export default function LanguageDemoScreen() {
  const goBack = useSafeBack();
  const [selectedLang, setSelectedLang] = useState(i18n.currentLang);
  const [, forceUpdate] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return i18n.addListener(() => forceUpdate((n) => n + 1));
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

  const handleSelect = async (lang: LangOption) => {
    if (!lang.available) return;
    setSelectedLang(lang.code);
    await i18n.setLanguage(lang.code);
  };

  const previewKeys = ['welcome', 'getStarted', 'home', 'shop', 'ride', 'eat'] as const;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => goBack()} style={styles.backButton}>
          <Icon name="chevron-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{i18n.t('language')}</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>SELECT LANGUAGE</Text>

        {LANGUAGES.map((lang) => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.languageCard,
              selectedLang === lang.code && styles.languageCardActive,
              !lang.available && styles.languageCardDisabled,
            ]}
            onPress={() => handleSelect(lang)}
            disabled={!lang.available}
            activeOpacity={0.7}
          >
            <View style={styles.languageLeft}>
              <View style={styles.flagContainer}>
                <Icon
                  name={lang.flag}
                  size={22}
                  color={selectedLang === lang.code ? Colors.primary : Colors.textSecondary}
                />
              </View>
              <View style={styles.languageInfo}>
                <Text
                  style={[
                    styles.languageName,
                    selectedLang === lang.code && styles.languageNameActive,
                  ]}
                >
                  {lang.name}
                </Text>
                <Text style={styles.languageNative}>{lang.nativeName}</Text>
              </View>
            </View>
            <View style={styles.languageRight}>
              {!lang.available && (
                <View style={styles.comingSoonBadge}>
                  <Text style={styles.comingSoonText}>Coming soon</Text>
                </View>
              )}
              {lang.available && (
                <View style={[styles.radio, selectedLang === lang.code && styles.radioActive]}>
                  {selectedLang === lang.code && <View style={styles.radioDot} />}
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}

        <Text style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>PREVIEW</Text>

        <View style={styles.previewCard}>
          {previewKeys.map((key, index) => (
            <View
              key={key}
              style={[styles.previewRow, index < previewKeys.length - 1 && styles.previewRowBorder]}
            >
              <Text style={styles.previewLabel}>{key}</Text>
              <Text style={styles.previewValue}>{i18n.t(key)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    height: Layout.headerHeight,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Layout.screenPaddingHorizontal,
    paddingBottom: Spacing.xxxl,
  },
  sectionTitle: {
    ...Typography.footnote,
    letterSpacing: 0.5,
    marginBottom: Spacing.m,
    marginTop: Spacing.s,
  },
  languageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  languageCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  languageCardDisabled: {
    opacity: 0.5,
  },
  languageLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  flagContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  languageInfo: {
    flex: 1,
  },
  languageName: {
    ...Typography.headline,
    fontSize: 16,
  },
  languageNameActive: {
    color: Colors.primaryDark,
  },
  languageNative: {
    ...Typography.caption1,
    marginTop: Spacing.xxxs,
  },
  languageRight: {
    alignItems: 'flex-end',
    marginLeft: Spacing.s,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: Colors.primary,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  comingSoonBadge: {
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.xs,
  },
  comingSoonText: {
    ...Typography.caption1,
    fontSize: 11,
    color: Colors.textTertiary,
  },
  previewCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.s,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  previewRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  previewLabel: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textTransform: 'capitalize' as const,
  },
  previewValue: {
    ...Typography.body,
    color: Colors.textPrimary,
  },
});

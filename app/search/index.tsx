import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Keyboard,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { haptics } from '../../src/utils/haptics';
import {
  RECENT_SEARCHES,
  TRENDING_SEARCHES,
  AUTO_SUGGESTIONS,
  MOCK_SEARCH_RESULTS,
  SEARCH_MODE_FILTERS,
  type SearchResult,
  type SearchModeFilter,
  type RecentSearch,
} from '../../src/data/searchData';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const PAD = Spacing.l;

const MODE_CONFIG: Record<string, { icon: string; color: string; bg: string; family?: string }> = {
  shop: { icon: 'bag-handle', color: SemanticColors.shop, bg: SemanticColors.shopLight },
  eat: { icon: 'restaurant', color: SemanticColors.eat, bg: SemanticColors.eatLight },
  ride: {
    icon: 'motorbike',
    color: SemanticColors.ride,
    bg: SemanticColors.rideLight,
    family: 'material-community',
  },
  errands: {
    icon: 'clipboard-list',
    color: SemanticColors.errands,
    bg: SemanticColors.errandsLight,
    family: 'material-community',
  },
  life_vault: { icon: 'lock-closed', color: Colors.info, bg: Colors.infoLight },
};

export default function SearchScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const inputRef = useRef<TextInput>(null);

  const [query, setQuery] = useState('');
  const [activeMode, setActiveMode] = useState<SearchModeFilter>('all');
  const [isListening, setIsListening] = useState(false);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(RECENT_SEARCHES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const hasQuery = query.trim().length > 0;
  const isFocused = query.length > 0;

  const suggestions = useMemo(() => {
    if (query.length < 2) return [];
    const key = query.toLowerCase().slice(0, 4);
    const matches = Object.entries(AUTO_SUGGESTIONS).filter(
      ([k]) => key.startsWith(k) || k.startsWith(key)
    );
    return matches.flatMap(([, v]) => v).slice(0, 8);
  }, [query]);

  const filteredResults = useMemo(() => {
    if (!hasQuery) return [];
    let results = MOCK_SEARCH_RESULTS.filter((r) => {
      const matchesQuery =
        r.title.toLowerCase().includes(query.toLowerCase()) ||
        r.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        (r.vendor && r.vendor.toLowerCase().includes(query.toLowerCase()));
      const matchesMode = activeMode === 'all' || r.mode === activeMode;
      return matchesQuery && matchesMode;
    });
    results.sort((a, b) => b.relevanceScore - a.relevanceScore);
    return results;
  }, [query, activeMode, hasQuery]);

  const handleSearch = useCallback(
    (term: string) => {
      setQuery(term);
      Keyboard.dismiss();
      if (term.trim().length > 0) {
        const exists = recentSearches.find((r) => r.query === term);
        if (!exists) {
          setRecentSearches((prev) =>
            [{ id: `r${Date.now()}`, query: term, timestamp: 'Just now' }, ...prev].slice(0, 8)
          );
        }
      }
    },
    [recentSearches]
  );

  const removeRecent = useCallback((id: string) => {
    setRecentSearches((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleVoice = useCallback(() => {
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      handleSearch('Wireless Earbuds Pro');
    }, 2500);
  }, [handleSearch]);

  const handleResultPress = useCallback(
    (result: SearchResult) => {
      haptics.impact('light');
      router.push(result.route as any);
    },
    [router]
  );

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(timer);
  }, []);

  const renderEmptyState = () => (
    <View style={s.emptyWrap}>
      <View style={s.emptyIcon}>
        <Icon name="search" size={32} color={Colors.textTertiary} />
      </View>
      <Text style={s.emptyTitle}>Search Tiendesei</Text>
      <Text style={s.emptySub}>Find products, food, rides, tasks, and more</Text>
    </View>
  );

  const renderRecent = () => {
    if (hasQuery || recentSearches.length === 0) return null;
    return (
      <View style={s.section}>
        <View style={s.sectionHead}>
          <Text style={s.sectionLabel}>Recent</Text>
          <TouchableOpacity onPress={() => setRecentSearches([])} activeOpacity={0.6}>
            <Text style={s.clearText}>Clear</Text>
          </TouchableOpacity>
        </View>
        {recentSearches.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={s.listRow}
            onPress={() => handleSearch(item.query)}
            activeOpacity={0.6}
          >
            <Icon name="time-outline" size={18} color={Colors.textTertiary} />
            <Text style={s.listRowText}>{item.query}</Text>
            <TouchableOpacity
              onPress={() => removeRecent(item.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.6}
            >
              <Icon name="close" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderTrending = () => {
    if (hasQuery) return null;
    return (
      <View style={s.section}>
        <Text style={s.sectionLabel}>Trending</Text>
        {TRENDING_SEARCHES.map((item, i) => (
          <TouchableOpacity
            key={i}
            style={s.listRow}
            onPress={() => handleSearch(item.text)}
            activeOpacity={0.6}
          >
            <Icon name="trending-up" size={18} color={Colors.primary} />
            <Text style={s.listRowText}>{item.text}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderSuggestions = () => {
    if (!hasQuery || suggestions.length === 0) return null;
    return (
      <View style={s.section}>
        {suggestions.map((sug, i) => (
          <TouchableOpacity
            key={i}
            style={s.listRow}
            onPress={() => handleSearch(sug.text)}
            activeOpacity={0.6}
          >
            <Icon name="search" size={18} color={Colors.textTertiary} />
            <Text style={s.listRowText}>{sug.text}</Text>
            <Icon name="arrow-forward" size={14} color={Colors.textTertiary} />
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderResults = () => {
    if (!hasQuery) return null;

    if (filteredResults.length === 0) {
      return (
        <View style={s.emptyWrap}>
          <View style={s.emptyIcon}>
            <Icon name="search" size={32} color={Colors.textTertiary} />
          </View>
          <Text style={s.emptyTitle}>No results for "{query}"</Text>
          <Text style={s.emptySub}>Try different keywords or check spelling</Text>
        </View>
      );
    }

    return (
      <View style={s.section}>
        <Text style={s.resultCount}>
          {filteredResults.length} result{filteredResults.length !== 1 ? 's' : ''}
        </Text>
        {filteredResults.map((result) => {
          const modeInfo = MODE_CONFIG[result.mode] || MODE_CONFIG.shop;
          return (
            <TouchableOpacity
              key={result.id}
              style={s.resultCard}
              onPress={() => handleResultPress(result)}
              activeOpacity={0.7}
            >
              <View style={[s.resultThumb, { backgroundColor: modeInfo.bg }]}>
                <Icon
                  name={modeInfo.icon}
                  size={22}
                  color={modeInfo.color}
                  family={(modeInfo as any).family}
                />
              </View>
              <View style={s.resultBody}>
                <Text style={s.resultTitle} numberOfLines={1}>
                  {result.title}
                </Text>
                <Text style={s.resultSub} numberOfLines={1}>
                  {result.subtitle}
                </Text>
                <View style={s.resultMeta}>
                  {result.rating && (
                    <View style={s.metaItem}>
                      <Icon name="star" size={12} color={Colors.star} />
                      <Text style={s.metaText}>{result.rating}</Text>
                    </View>
                  )}
                  {result.eta && (
                    <View style={s.metaItem}>
                      <Icon name="time-outline" size={12} color={Colors.success} />
                      <Text style={s.metaText}>{result.eta}</Text>
                    </View>
                  )}
                  {result.distance && (
                    <View style={s.metaItem}>
                      <Icon name="location-outline" size={12} color={Colors.textTertiary} />
                      <Text style={s.metaText}>{result.distance}</Text>
                    </View>
                  )}
                  {result.price && (
                    <Text style={s.resultPrice}>${result.price.usd.toFixed(2)}</Text>
                  )}
                </View>
              </View>
              {result.badge && (
                <View style={[s.resultBadge, { backgroundColor: modeInfo.bg }]}>
                  <Text style={[s.resultBadgeText, { color: modeInfo.color }]}>{result.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderContent = () => {
    if (isFocused) {
      return (
        <>
          {renderSuggestions()}
          {renderResults()}
        </>
      );
    }
    return (
      <>
        {renderRecent()}
        {renderTrending()}
      </>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader height={44} style={{ flex: 1, borderRadius: 22 }} />
            <SkeletonLoader width={40} height={40} borderRadius={20} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonLoader key={i} width={70} height={32} borderRadius={16} />
            ))}
          </View>
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonLoader key={i} height={44} style={{ marginTop: 8, borderRadius: 8 }} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      {/* ── HEADER ── */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>

        <View style={s.searchInputWrap}>
          <Icon name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            ref={inputRef}
            style={s.searchInput}
            placeholder="Search everything..."
            placeholderTextColor={Colors.textTertiary}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCorrect={false}
          />
          {hasQuery && (
            <TouchableOpacity
              onPress={() => setQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Icon name="close-circle" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[s.micBtn, isListening && s.micBtnActive]}
          onPress={handleVoice}
          activeOpacity={0.7}
        >
          <Icon
            name={isListening ? 'mic' : 'mic-outline'}
            size={20}
            color={isListening ? Colors.white : Colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* ── MODE FILTERS ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.filterScroll}
      >
        {SEARCH_MODE_FILTERS.map((f) => {
          const isActive = activeMode === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[s.filterPill, isActive && s.filterPillActive]}
              onPress={() => {
                haptics.selection();
                setActiveMode(f.key);
              }}
              activeOpacity={0.7}
            >
              <Text style={[s.filterText, isActive && s.filterTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── LISTENING INDICATOR ── */}
      {isListening && (
        <View style={s.listeningBar}>
          <View style={s.listeningDot} />
          <Text style={s.listeningText}>Listening...</Text>
        </View>
      )}

      {/* ── CONTENT ── */}
      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!hasQuery && !isListening && filteredResults.length === 0 && renderEmptyState()}
        {renderContent()}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    gap: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.m,
    height: 44,
    gap: Spacing.s,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    padding: 0,
  },
  micBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnActive: {
    backgroundColor: Colors.primary,
  },

  /* Filter Pills */
  filterScroll: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  filterPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
  },
  filterText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  filterTextActive: {
    color: Colors.white,
  },

  /* Listening */
  listeningBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primarySurface,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
  },
  listeningDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  listeningText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },

  /* Scroll */
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },

  /* Empty */
  emptyWrap: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: PAD,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  emptyTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySub: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
  },

  /* Sections */
  section: {
    paddingHorizontal: PAD,
    marginTop: Spacing.m,
  },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  sectionLabel: {
    ...Typography.footnote,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.s,
  },
  clearText: {
    ...Typography.footnote,
    color: Colors.primary,
    fontWeight: '600',
  },

  /* List Row (Google-style) */
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    gap: Spacing.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
  },
  listRowText: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
  },

  /* Results */
  resultCount: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginBottom: Spacing.s,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.m,
    gap: Spacing.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.borderLight,
  },
  resultThumb: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultBody: {
    flex: 1,
  },
  resultTitle: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  resultSub: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: 4,
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  metaText: {
    ...Typography.caption2,
    color: Colors.textSecondary,
    textTransform: 'none',
  },
  resultPrice: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '700',
  },
  resultBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.s,
  },
  resultBadgeText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
  },
});

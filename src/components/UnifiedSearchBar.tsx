import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
  Keyboard,
  Modal,
  Dimensions,
  Animated as RNAnimated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../theme/colors';
import { Typography } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';
import { Icon } from './Icon';
import { haptics } from '../utils/haptics';
import {
  RECENT_SEARCHES as RECENT_DATA,
  TRENDING_SEARCHES,
  AUTO_SUGGESTIONS,
  MOCK_SEARCH_RESULTS,
  SEARCH_MODE_FILTERS,
  ZERO_CLICK_ACTIONS,
  RELATED_SEARCHES,
  PEOPLE_ALSO_SEARCH,
  type SearchResult,
  type SearchModeFilter,
  type ZeroClickAction,
} from '../data/searchData';
import { USE_NATIVE_DRIVER } from '../utils/animations';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const COLLAPSED_H = 48;
const PAD_H = Spacing.m;
const RECENT_STORAGE_KEY = 'tiendesei:recentSearches';
const ANALYTICS_KEY = 'tiendesei:searchAnalytics';
const RECENT_TTL_MS = 24 * 60 * 60 * 1000;
const RESULT_ITEM_H = 72;

interface StoredRecent {
  id: string;
  query: string;
  mode: string;
  timestamp: number;
}

const MODE_COLORS: Record<string, string> = {
  shop: SemanticColors.shop,
  eat: SemanticColors.eat,
  ride: SemanticColors.ride,
  errands: SemanticColors.errands,
  orders: '#D97706',
  life_vault: Colors.info,
  professionals: '#2E7D32',
};

const MODE_BG: Record<string, string> = {
  shop: SemanticColors.shopLight,
  eat: SemanticColors.eatLight,
  ride: SemanticColors.rideLight,
  errands: SemanticColors.errandsLight,
  orders: '#FEF3C7',
  life_vault: Colors.infoLight,
  professionals: '#E8F5E9',
};

const MODE_TEXT: Record<string, string> = {
  shop: SemanticColors.shop,
  eat: SemanticColors.eat,
  ride: SemanticColors.ride,
  errands: SemanticColors.errands,
  orders: '#D97706',
  life_vault: Colors.info,
  professionals: '#2E7D32',
};

const MODE_ICONS: Record<
  string,
  { name: string; family?: 'ionicons' | 'material-community' | 'material' }
> = {
  shop: { name: 'bag-handle' },
  eat: { name: 'restaurant' },
  ride: { name: 'motorbike', family: 'material-community' },
  errands: { name: 'clipboard-list', family: 'material-community' },
  orders: { name: 'receipt' },
  life_vault: { name: 'shield-checkmark' },
  professionals: { name: 'briefcase' },
};

function getModeColor(mode: string) {
  return MODE_COLORS[mode] || Colors.textSecondary;
}

function getModeBg(mode: string) {
  return MODE_BG[mode] || Colors.surfaceSecondary;
}

function getModeTextColor(mode: string) {
  return MODE_TEXT[mode] || Colors.textSecondary;
}

function getModeIcon(mode: string) {
  return MODE_ICONS[mode] || { name: 'search' };
}

interface Props {
  placeholder?: string;
  context?: string;
}

export function UnifiedSearchBar({ placeholder, context }: Props) {
  const router = useRouter();
  const inputRef = useRef<TextInput>(null);
  const expandAnim = useRef(new RNAnimated.Value(0)).current;
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeMode, setActiveMode] = useState<SearchModeFilter>('all');
  const [recentSearches, setRecentSearches] = useState<StoredRecent[]>([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [keyboardH, setKeyboardH] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hasError, setHasError] = useState(false);
  const pulseAnim = useRef(new RNAnimated.Value(1)).current;

  const hasQuery = debouncedQuery.trim().length > 0;
  const resultsMaxH = hasQuery
    ? Math.min(SCREEN_H * 0.55, SCREEN_H - keyboardH - 220)
    : Math.min(SCREEN_H * 0.65, SCREEN_H - keyboardH - 180);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(RECENT_STORAGE_KEY);
        if (raw) {
          const parsed: StoredRecent[] = JSON.parse(raw);
          const now = Date.now();
          const valid = parsed.filter((r) => now - r.timestamp < RECENT_TTL_MS);
          setRecentSearches(valid);
        }
      } catch {
        setRecentSearches(
          RECENT_DATA.map((r) => ({
            id: r.id,
            query: r.query,
            mode: r.mode || 'all',
            timestamp: Date.now(),
          }))
        );
      }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentSearches));
      } catch {}
    })();
  }, [recentSearches]);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query]);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) return;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(ANALYTICS_KEY);
        const log: Array<{ q: string; t: number; m: string }> = raw ? JSON.parse(raw) : [];
        log.push({ q: debouncedQuery, t: Date.now(), m: activeMode });
        if (log.length > 50) log.splice(0, log.length - 50);
        await AsyncStorage.setItem(ANALYTICS_KEY, JSON.stringify(log));
      } catch {}
    })();
  }, [debouncedQuery, activeMode]);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardWillShow', (e) =>
      setKeyboardH(e.endCoordinates.height)
    );
    const hideSub = Keyboard.addListener('keyboardWillHide', () => setKeyboardH(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setIsSearching(false);
    }, 400);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [debouncedQuery]);

  const shimmerAnim = useRef(new RNAnimated.Value(0.3)).current;

  useEffect(() => {
    const pulse = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(pulseAnim, {
          toValue: 0.5,
          duration: 1000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        RNAnimated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    if (!expanded) pulse.start();
    return () => pulse.stop();
  }, [pulseAnim, expanded]);

  useEffect(() => {
    if (!isSearching) return;
    const loop = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(shimmerAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        RNAnimated.timing(shimmerAnim, {
          toValue: 0.3,
          duration: 600,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isSearching, shimmerAnim]);

  const suggestions = useMemo(() => {
    if (query.length < 2) return [];
    const key = query.toLowerCase().slice(0, 4);
    const matches = Object.entries(AUTO_SUGGESTIONS).filter(
      ([k]) => key.startsWith(k) || k.startsWith(key)
    );
    return matches.flatMap(([, v]) => v).slice(0, 6);
  }, [query]);

  const results = useMemo(() => {
    if (!hasQuery) return [];
    return MOCK_SEARCH_RESULTS.filter((r) => {
      const matchesQuery =
        r.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
        r.subtitle.toLowerCase().includes(debouncedQuery.toLowerCase());
      const matchesMode = activeMode === 'all' || r.mode === activeMode;
      return matchesQuery && matchesMode;
    }).slice(0, 8);
  }, [debouncedQuery, activeMode, hasQuery]);

  const openSearch = useCallback(() => {
    haptics.impact('light');
    setExpanded(true);
    RNAnimated.spring(expandAnim, {
      toValue: 1,
      useNativeDriver: false,
      friction: 9,
      tension: 80,
    }).start();
    setTimeout(() => inputRef.current?.focus(), 200);
  }, [expandAnim]);

  const closeSearch = useCallback(() => {
    haptics.impact('light');
    Keyboard.dismiss();
    RNAnimated.spring(expandAnim, {
      toValue: 0,
      useNativeDriver: false,
      friction: 9,
      tension: 80,
    }).start(() => {
      setExpanded(false);
      setQuery('');
      setActiveMode('all');
      setIsListening(false);
    });
  }, [expandAnim]);

  const handleSearch = (term: string) => {
    setQuery(term);
    Keyboard.dismiss();
  };

  const handleResultPress = (result: SearchResult) => {
    haptics.impact('light');
    const existing = recentSearches.find((r) => r.query === result.title);
    if (!existing) {
      setRecentSearches((prev) => [
        {
          id: Date.now().toString(),
          query: result.title,
          mode: result.mode,
          timestamp: Date.now(),
        },
        ...prev.slice(0, 9),
      ]);
    }
    closeSearch();
    router.push(result.route as any);
  };

  const removeRecent = (id: string) => {
    haptics.impact('light');
    setRecentSearches((prev) => prev.filter((r) => r.id !== id));
  };

  const clearRecent = () => {
    haptics.impact('medium');
    setRecentSearches([]);
  };

  const handleVoice = () => {
    haptics.impact('medium');
    setIsListening(true);
    setTimeout(() => {
      setIsListening(false);
      setQuery('Wireless Earbuds Pro');
    }, 2000);
  };

  const handleSuggestionPress = (text: string) => {
    haptics.selection();
    setQuery(text);
    inputRef.current?.focus();
  };

  const handleTrendingPress = (text: string) => {
    haptics.impact('light');
    setQuery(text);
    inputRef.current?.focus();
  };

  const handleRecentPress = (text: string) => {
    haptics.selection();
    setQuery(text);
    inputRef.current?.focus();
  };

  /* ── Expanded header height animation ── */
  const headerHeight = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [COLLAPSED_H + PAD_H * 2, 0],
  });

  const overlayOpacity = expandAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  /* ── Rating stars ── */
  const renderStars = (rating: number) => {
    const full = Math.round(rating);
    const stars: React.ReactNode[] = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Icon
          key={i}
          name={i < full ? 'star' : 'star-outline'}
          size={12}
          color={i < full ? Colors.star : Colors.textTertiary}
        />
      );
    }
    return stars;
  };

  /* ── Result image placeholder ── */
  const renderResultImage = (result: SearchResult) => {
    const color = getModeColor(result.mode);
    const bg = getModeBg(result.mode);
    const icon = getModeIcon(result.mode);
    return (
      <View style={[s.resultImage, { backgroundColor: bg }]}>
        <Icon name={icon.name} size={22} color={color} family={icon.family} />
      </View>
    );
  };

  /* ── Collapsed bar (Google-inspired glassmorphism) ── */
  if (!expanded) {
    return (
      <View style={s.collapsedWrap}>
        <View style={s.collapsedBar}>
          <TouchableOpacity
            style={s.collapsedSearchArea}
            activeOpacity={0.7}
            onPress={openSearch}
            accessibilityLabel="Search"
            accessibilityRole="search"
          >
            <RNAnimated.View style={{ opacity: pulseAnim }}>
              <Icon name="search" size={18} color="#00695C" />
            </RNAnimated.View>
            <Text style={s.collapsedPlaceholder}>
              {placeholder ||
                (context ? `Search ${context}...` : 'Search for products, services, people...')}
            </Text>
          </TouchableOpacity>
          <View style={s.collapsedActions}>
            {[
              {
                icon: 'mic-outline',
                color: '#2E7D32',
                onPress: () => {
                  openSearch();
                  setTimeout(handleVoice, 350);
                },
                label: 'Voice search',
              },
              {
                icon: 'camera-outline',
                color: '#00695C',
                onPress: () => {
                  openSearch();
                  setTimeout(() => setShowImageModal(true), 400);
                },
                label: 'Image search',
              },
              {
                icon: 'qr-code-outline',
                color: '#4CAF50',
                onPress: () => {
                  setShowBarcodeModal(true);
                },
                label: 'Scan QR',
              },
              { icon: 'location-outline', color: '#00695C', onPress: openSearch, label: 'Near me' },
            ].map((action, i) => (
              <React.Fragment key={i}>
                {i > 0 && <View style={s.collapsedDivider} />}
                <TouchableOpacity
                  style={s.collapsedIconBtn}
                  onPress={action.onPress}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                  accessibilityLabel={action.label}
                  accessibilityRole="button"
                >
                  <Icon name={action.icon} size={18} color={action.color} />
                </TouchableOpacity>
              </React.Fragment>
            ))}
          </View>
        </View>
      </View>
    );
  }

  /* ── Expanded search overlay ── */
  return (
    <View style={s.expandedContainer}>
      <RNAnimated.View
        pointerEvents={expanded ? 'auto' : 'none'}
        style={[s.backdrop, { opacity: overlayOpacity }]}
      >
        <TouchableOpacity style={s.backdropTouch} activeOpacity={1} onPress={closeSearch} />
      </RNAnimated.View>

      <RNAnimated.View
        style={[
          s.expandedPanel,
          {
            borderBottomLeftRadius: hasQuery && results.length === 0 ? BorderRadius.xl : 0,
            borderBottomRightRadius: hasQuery && results.length === 0 ? BorderRadius.xl : 0,
          },
        ]}
      >
        {/* Header */}
        <View style={s.expandedHeader}>
          <View style={s.expandedInputWrap}>
            <Icon name="search" size={18} color={Colors.textTertiary} />
            <TextInput
              ref={inputRef}
              style={s.expandedInput}
              placeholder="Search Tiendesei..."
              placeholderTextColor={Colors.textTertiary}
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoFocus
              autoCorrect={false}
              onSubmitEditing={() => Keyboard.dismiss()}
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
            onPress={closeSearch}
            activeOpacity={0.7}
            style={s.cancelBtn}
            accessibilityLabel="Cancel search"
            accessibilityRole="button"
          >
            <Text style={s.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>

        {/* Action row */}
        <View style={s.actionRow}>
          {[
            {
              icon: isListening ? 'mic' : 'mic-outline',
              label: 'Voice',
              color: isListening ? Colors.white : Colors.primary,
              bg: isListening ? Colors.primary : Colors.surfaceSecondary,
              activeBg: Colors.primary,
              onPress: handleVoice,
            },
            {
              icon: 'camera-outline',
              label: 'Camera',
              color: Colors.info,
              bg: Colors.surfaceSecondary,
              onPress: () => setShowImageModal(true),
            },
            {
              icon: 'link',
              label: 'Link',
              color: Colors.success,
              bg: Colors.surfaceSecondary,
              onPress: () => setShowLinkModal(true),
            },
            {
              icon: 'qr-code-outline',
              label: 'Scan',
              color: Colors.textSecondary,
              bg: Colors.surfaceSecondary,
              onPress: () => setShowBarcodeModal(true),
            },
          ].map((action, i) => (
            <TouchableOpacity
              key={i}
              style={[s.actionBtn, { backgroundColor: action.bg || Colors.surfaceSecondary }]}
              onPress={action.onPress}
              activeOpacity={0.7}
              accessibilityLabel={action.label}
              accessibilityRole="button"
            >
              <Icon name={action.icon} size={18} color={action.color} />
              <Text style={[s.actionLabel, { color: action.color }]}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Listening indicator */}
        {isListening && (
          <View style={s.listeningRow}>
            <View style={s.listeningDot} />
            <Text style={s.listeningText}>Listening...</Text>
            <View style={s.waveRow}>
              {[8, 14, 10, 18, 8, 14, 10, 12].map((h, i) => (
                <View key={i} style={[s.waveBar, { height: h }]} />
              ))}
            </View>
          </View>
        )}

        {/* Mode filter pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.pillScroll}
        >
          {SEARCH_MODE_FILTERS.map((f) => {
            const isActive = activeMode === f.key;
            const modeColor = getModeColor(f.key);
            const modeBg = getModeBg(f.key);
            const icon = getModeIcon(f.key);
            return (
              <TouchableOpacity
                key={f.key}
                style={[
                  s.pill,
                  isActive ? { backgroundColor: modeColor } : { backgroundColor: modeBg },
                ]}
                onPress={() => {
                  haptics.selection();
                  setActiveMode(f.key);
                }}
                activeOpacity={0.7}
                accessibilityLabel={`Filter by ${f.label}`}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
              >
                <Icon
                  name={icon.name}
                  size={14}
                  color={isActive ? Colors.white : modeColor}
                  family={icon.family}
                />
                <Text style={[s.pillText, isActive && s.pillTextActive]}>{f.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </RNAnimated.View>

      {/* Results panel */}
      {!hasQuery ? (
        /* Empty state: Recent + Trending */
        <RNAnimated.View style={[s.resultsPanel, { opacity: expandAnim, maxHeight: resultsMaxH }]}>
          <ScrollView
            style={s.resultsScroll}
            contentContainerStyle={s.resultsScrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Recent searches */}
            {recentSearches.length > 0 && (
              <View style={s.sectionBlock}>
                <View style={s.sectionHeader}>
                  <Icon name="time" size={16} color={Colors.textSecondary} />
                  <Text style={s.sectionTitle}>Recent</Text>
                  <TouchableOpacity
                    onPress={clearRecent}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityLabel="Clear recent searches"
                    accessibilityRole="button"
                  >
                    <Text style={s.clearAllText}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                {recentSearches.map((recent) => {
                  const mc = getModeColor(recent.mode);
                  const icon = getModeIcon(recent.mode);
                  return (
                    <Swipeable
                      key={recent.id}
                      renderRightActions={() => (
                        <TouchableOpacity
                          style={s.swipeDelete}
                          onPress={() => removeRecent(recent.id)}
                          activeOpacity={0.8}
                        >
                          <Icon name="trash" size={20} color={Colors.white} />
                          <Text style={s.swipeDeleteText}>Delete</Text>
                        </TouchableOpacity>
                      )}
                      overshootRight={false}
                      rightThreshold={40}
                    >
                      <TouchableOpacity
                        style={s.recentRow}
                        onPress={() => handleRecentPress(recent.query)}
                        activeOpacity={0.6}
                        accessibilityLabel={`Search ${recent.query}`}
                        accessibilityRole="button"
                      >
                        <View
                          style={[s.recentModeIcon, { backgroundColor: getModeBg(recent.mode) }]}
                        >
                          <Icon name={icon.name} size={16} color={mc} family={icon.family} />
                        </View>
                        <Text style={s.recentText} numberOfLines={1}>
                          {recent.query}
                        </Text>
                        <TouchableOpacity
                          onPress={() => removeRecent(recent.id)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          style={s.recentRemove}
                          accessibilityLabel={`Remove ${recent.query} from recent searches`}
                          accessibilityRole="button"
                        >
                          <Icon name="close" size={14} color={Colors.textTertiary} />
                        </TouchableOpacity>
                      </TouchableOpacity>
                    </Swipeable>
                  );
                })}
              </View>
            )}

            {/* Trending */}
            <View style={s.sectionBlock}>
              <View style={s.sectionHeader}>
                <Icon name="trending-up" size={16} color={Colors.textSecondary} />
                <Text style={s.sectionTitle}>Trending Now</Text>
              </View>
              <View style={s.trendingWrap}>
                {TRENDING_SEARCHES.map((t, i) => {
                  const mc = getModeColor(t.mode);
                  const mbg = getModeBg(t.mode);
                  const icon = getModeIcon(t.mode);
                  return (
                    <TouchableOpacity
                      key={i}
                      style={[s.trendingPill, { backgroundColor: mbg }]}
                      onPress={() => handleTrendingPress(t.text)}
                      activeOpacity={0.7}
                      accessibilityLabel={`Trending search ${t.text}`}
                      accessibilityRole="button"
                    >
                      <Icon name={icon.name} size={14} color={mc} family={icon.family} />
                      <Text style={[s.trendingText, { color: mc }]}>{t.text}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* "I'm Feeling Lucky" — Zero-click actions */}
            <View style={s.sectionBlock}>
              <View style={s.sectionHeader}>
                <Icon name="sparkles" size={16} color={Colors.textSecondary} />
                <Text style={s.sectionTitle}>I'm Feeling Lucky</Text>
              </View>
              <View style={s.zeroClickWrap}>
                {ZERO_CLICK_ACTIONS.slice(0, 4).map((z, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[s.zeroClickCard, { borderColor: z.color + '25' }]}
                    onPress={() => {
                      haptics.impact('light');
                      setQuery(z.keyword);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={[s.zeroClickIconWrap, { backgroundColor: z.color + '12' }]}>
                      <Icon name={z.icon} size={20} color={z.color} />
                    </View>
                    <Text style={s.zeroClickTitle} numberOfLines={1}>
                      {z.keyword}
                    </Text>
                    <Text style={s.zeroClickDesc} numberOfLines={1}>
                      {z.description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={{ height: 120 }} />
          </ScrollView>
        </RNAnimated.View>
      ) : (
        /* Typing state: suggestions + results */
        <View style={[s.resultsPanel, { maxHeight: resultsMaxH }]}>
          {hasError ? (
            <View style={s.errorState}>
              <Icon name="cloud-offline-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.errorTitle}>Something went wrong</Text>
              <Text style={s.errorSub}>Please check your connection and try again</Text>
              <TouchableOpacity
                style={s.retryBtn}
                onPress={() => setHasError(false)}
                activeOpacity={0.8}
              >
                <Icon name="refresh" size={18} color={Colors.white} />
                <Text style={s.retryBtnText}>Retry</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.offlineBtn} activeOpacity={0.8}>
                <Text style={s.offlineBtnText}>Go Offline</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              style={s.resultsScroll}
              contentContainerStyle={s.resultsScrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              onScrollBeginDrag={() => Keyboard.dismiss()}
              data={isSearching ? ([1, 2, 3] as any[]) : results}
              keyExtractor={(item, i) =>
                typeof item === 'number' ? `skel-${item}` : (item as SearchResult).id
              }
              getItemLayout={(_data, index) => ({
                length: RESULT_ITEM_H,
                offset: RESULT_ITEM_H * index,
                index,
              })}
              ListHeaderComponent={
                suggestions.length > 0 ? (
                  <View style={s.sectionBlock}>
                    <View style={s.sectionHeader}>
                      <Icon name="search" size={16} color={Colors.textSecondary} />
                      <Text style={s.sectionTitle}>Suggestions</Text>
                    </View>
                    {suggestions.map((sug, i) => (
                      <TouchableOpacity
                        key={i}
                        style={s.suggestionRow}
                        onPress={() => handleSuggestionPress(sug.text)}
                        activeOpacity={0.6}
                        accessibilityLabel={`Search suggestion ${sug.text}`}
                        accessibilityRole="button"
                      >
                        <Icon name="search" size={16} color={Colors.textTertiary} />
                        <Text style={s.suggestionText}>{sug.text}</Text>
                        <Icon name="arrow-forward" size={14} color={Colors.textTertiary} />
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null
              }
              ListEmptyComponent={
                !isSearching && suggestions.length === 0 ? (
                  <View style={s.emptyResult}>
                    <Icon name="search-outline" size={48} color={Colors.textTertiary} />
                    <Text style={s.emptyResultTitle}>No results for "{query}"</Text>
                    <Text style={s.emptyResultSub}>Try searching for:</Text>
                    <View style={s.emptySuggestions}>
                      {['iPhone', 'Plumber near me', 'Chicken Inn', 'ZESA bill'].map((sug, i) => (
                        <TouchableOpacity
                          key={i}
                          style={s.emptySuggestionChip}
                          onPress={() => handleSuggestionPress(sug)}
                          activeOpacity={0.7}
                        >
                          <Icon name="search" size={12} color={Colors.primary} />
                          <Text style={s.emptySuggestionText}>{sug}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    <View style={s.emptyActionsRow}>
                      <TouchableOpacity
                        style={s.emptyActionBtn}
                        activeOpacity={0.8}
                        onPress={() => setActiveMode('shop')}
                      >
                        <Icon name="bag-handle" size={14} color={Colors.textSecondary} />
                        <Text style={s.emptyActionText}>Search Shop</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={s.emptyActionBtn}
                        activeOpacity={0.8}
                        onPress={() => setActiveMode('orders')}
                      >
                        <Icon name="receipt" size={14} color={Colors.textSecondary} />
                        <Text style={s.emptyActionText}>Search Orders</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : null
              }
              renderItem={({ item }) => {
                if (typeof item === 'number') {
                  return (
                    <View style={s.resultCard}>
                      <RNAnimated.View style={[s.skeletonImage, { opacity: shimmerAnim }]} />
                      <View style={s.resultInfo}>
                        <RNAnimated.View
                          style={[s.skeletonLine, { width: '80%', opacity: shimmerAnim }]}
                        />
                        <RNAnimated.View
                          style={[
                            s.skeletonLine,
                            { width: '55%', marginTop: 6, opacity: shimmerAnim },
                          ]}
                        />
                        <View style={[s.resultMeta, { marginTop: 6 }]}>
                          <RNAnimated.View
                            style={[s.skeletonLineSmall, { opacity: shimmerAnim }]}
                          />
                          <RNAnimated.View
                            style={[s.skeletonLineSmall, { opacity: shimmerAnim }]}
                          />
                        </View>
                      </View>
                    </View>
                  );
                }
                const result = item as SearchResult;
                const mc = getModeColor(result.mode);
                return (
                  <TouchableOpacity
                    style={s.resultCard}
                    onPress={() => handleResultPress(result)}
                    activeOpacity={0.6}
                    accessibilityLabel={`${result.title} - ${result.subtitle}`}
                    accessibilityRole="button"
                  >
                    {renderResultImage(result)}
                    <View style={s.resultInfo}>
                      <Text style={s.resultTitle} numberOfLines={1}>
                        {result.title}
                      </Text>
                      <Text style={s.resultSub} numberOfLines={1}>
                        {result.subtitle}
                      </Text>
                      <View style={s.resultMeta}>
                        {result.rating && (
                          <View style={s.resultRating}>
                            {renderStars(result.rating)}
                            <Text style={s.resultRatingText}>
                              {result.rating} ({result.reviews || 0})
                            </Text>
                          </View>
                        )}
                        {result.price && (
                          <Text style={s.resultPrice}>${result.price.usd.toFixed(2)}</Text>
                        )}
                        {result.badge && (
                          <View style={[s.resultBadge, { backgroundColor: mc + '15' }]}>
                            <Text style={[s.resultBadgeText, { color: mc }]}>{result.badge}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
                  </TouchableOpacity>
                );
              }}
              ListFooterComponent={
                <View>
                  {hasQuery && results.length > 0 && (
                    <View style={s.sectionBlock}>
                      <View style={s.sectionHeader}>
                        <Icon name="people" size={16} color={Colors.textSecondary} />
                        <Text style={s.sectionTitle}>People also search</Text>
                      </View>
                      <View style={s.relatedWrap}>
                        {PEOPLE_ALSO_SEARCH.slice(0, 4).map((r, i) => {
                          const mc = getModeColor(r.mode);
                          const mbg = getModeBg(r.mode);
                          return (
                            <TouchableOpacity
                              key={i}
                              style={[s.relatedPill, { backgroundColor: mbg }]}
                              onPress={() => handleTrendingPress(r.text)}
                              activeOpacity={0.7}
                            >
                              <Icon name={r.icon} size={14} color={mc} />
                              <Text style={[s.relatedPillText, { color: mc }]}>{r.text}</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  )}
                  <View style={{ height: 40 }} />
                </View>
              }
            />
          )}
        </View>
      )}

      {/* Modals */}
      <Modal
        visible={showImageModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowImageModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <View style={s.modalHead}>
              <Text style={s.modalTitle}>Image Search</Text>
              <TouchableOpacity
                onPress={() => setShowImageModal(false)}
                style={s.modalClose}
                activeOpacity={0.7}
                accessibilityLabel="Close image search"
                accessibilityRole="button"
              >
                <Icon name="close" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={s.imageTabs}>
              {['Camera', 'Gallery', 'Link'].map((tab, i) => (
                <TouchableOpacity
                  key={tab}
                  style={[s.imageTab, i === 0 && s.imageTabActive]}
                  activeOpacity={0.7}
                >
                  <Icon
                    name={i === 0 ? 'camera' : i === 1 ? 'image-outline' : 'link'}
                    size={18}
                    color={i === 0 ? Colors.primary : Colors.textSecondary}
                  />
                  <Text style={[s.imageTabText, i === 0 && s.imageTabTextActive]}>{tab}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={s.imageDropzone}>
              <Icon name="camera-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.dropTitle}>Point camera at a product</Text>
              <Text style={s.dropSub}>Or upload from gallery</Text>
              <TouchableOpacity style={s.uploadBtn} activeOpacity={0.8}>
                <Icon name="image-outline" size={18} color={Colors.white} />
                <Text style={s.uploadBtnText}>Choose Photo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showLinkModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowLinkModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <View style={s.modalHead}>
              <Text style={s.modalTitle}>Search by Link</Text>
              <TouchableOpacity
                onPress={() => setShowLinkModal(false)}
                style={s.modalClose}
                activeOpacity={0.7}
                accessibilityLabel="Close link search"
                accessibilityRole="button"
              >
                <Icon name="close" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <Text style={s.linkHint}>
              Paste a link from Instagram, TikTok, YouTube, or any website
            </Text>
            <View style={s.linkInputRow}>
              <TextInput
                style={s.linkInput}
                placeholder="https://instagram.com/p/..."
                placeholderTextColor={Colors.textTertiary}
                value={linkUrl}
                onChangeText={setLinkUrl}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={[s.linkSearchBtn, { opacity: linkUrl.length > 0 ? 1 : 0.4 }]}
                activeOpacity={0.8}
                disabled={linkUrl.length === 0}
              >
                <Icon name="search" size={18} color={Colors.white} />
              </TouchableOpacity>
            </View>
            <View style={s.linkExamples}>
              <Text style={s.linkExamplesTitle}>Supported platforms</Text>
              {[
                { icon: 'logo-instagram', name: 'Instagram' },
                { icon: 'logo-tiktok', name: 'TikTok' },
                { icon: 'logo-youtube', name: 'YouTube' },
                { icon: 'globe-outline', name: 'Any website' },
              ].map((p) => (
                <View key={p.name} style={s.linkExampleRow}>
                  <Icon name={p.icon as any} size={20} color={Colors.textSecondary} />
                  <Text style={s.linkExampleName}>{p.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showBarcodeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBarcodeModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <View style={s.modalHead}>
              <Text style={s.modalTitle}>Scan Barcode / QR</Text>
              <TouchableOpacity
                onPress={() => setShowBarcodeModal(false)}
                style={s.modalClose}
                activeOpacity={0.7}
                accessibilityLabel="Close barcode scanner"
                accessibilityRole="button"
              >
                <Icon name="close" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <View style={s.barcodePreview}>
              <Icon name="qr-code" size={80} color={Colors.primaryMuted} />
              <Text style={s.barcodeHint}>Point camera at a barcode or QR code</Text>
            </View>
            <View style={s.barcodeActions}>
              <TouchableOpacity style={s.barcodeBtn} activeOpacity={0.8}>
                <Icon name="flash" size={18} color={Colors.textPrimary} />
                <Text style={s.barcodeBtnText}>Flash</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.barcodeBtn, s.barcodeBtnPrimary]} activeOpacity={0.8}>
                <Text style={s.barcodeBtnPrimaryText}>Scan</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.barcodeBtn} activeOpacity={0.8}>
                <Icon name="image-outline" size={18} color={Colors.textPrimary} />
                <Text style={s.barcodeBtnText}>Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  /* ── Collapsed ── */
  collapsedWrap: {
    marginHorizontal: Spacing.m,
    marginTop: Spacing.s,
  },
  collapsedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: BorderRadius.xl,
    paddingLeft: Spacing.m,
    height: COLLAPSED_H,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: 'rgba(226,232,240,0.6)',
    ...Shadow.sm,
  },
  collapsedSearchArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    height: '100%',
  },
  collapsedPlaceholder: {
    flex: 1,
    ...Typography.body,
    color: Colors.textTertiary,
  },
  collapsedActions: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  collapsedIconBtn: {
    width: 40,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  collapsedDivider: {
    width: 1,
    height: 20,
    backgroundColor: Colors.border,
  },

  /* ── Expanded ── */
  expandedContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    elevation: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.overlay,
  },
  backdropTouch: {
    flex: 1,
  },
  expandedPanel: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
    ...Shadow.lg,
  },
  expandedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingTop: Spacing.s,
    paddingBottom: Spacing.xs,
    gap: Spacing.s,
  },
  expandedInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.m,
    height: 44,
    gap: Spacing.s,
  },
  expandedInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.textPrimary,
    padding: 0,
  },
  cancelBtn: {
    paddingHorizontal: Spacing.xs,
    height: 44,
    justifyContent: 'center',
  },
  cancelText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },

  /* Action row */
  actionRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    gap: Spacing.s,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs + 2,
    borderRadius: BorderRadius.full,
  },
  actionLabel: {
    ...Typography.caption1,
    fontWeight: '600',
  },

  /* Listening */
  listeningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primarySurface,
    marginHorizontal: Spacing.m,
    marginBottom: Spacing.s,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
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
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    height: 20,
  },
  waveBar: {
    width: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.primary,
  },

  /* Filter pills */
  pillScroll: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    gap: Spacing.s,
    paddingBottom: Spacing.ms,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs + 2,
    borderRadius: BorderRadius.full,
  },
  pillText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    fontWeight: '600',
    textTransform: 'none',
  },
  pillTextActive: {
    color: Colors.white,
  },

  /* Results panel */
  resultsPanel: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
    ...Shadow.lg,
  },
  resultsScroll: {
    flexGrow: 0,
  },
  resultsScrollContent: {
    paddingBottom: Spacing.m,
  },

  /* Section block */
  sectionBlock: {
    paddingTop: Spacing.s,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
  },
  sectionTitle: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  clearAllText: {
    ...Typography.footnote,
    color: Colors.primary,
    fontWeight: '600',
  },

  /* Recent */
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.m,
    gap: Spacing.ms,
  },
  recentModeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentText: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  recentRemove: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeDelete: {
    backgroundColor: Colors.error,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.m,
    borderTopRightRadius: BorderRadius.m,
    borderBottomRightRadius: BorderRadius.m,
  },
  swipeDeleteText: {
    ...Typography.footnote,
    color: Colors.white,
    fontWeight: '700',
  },

  /* Trending */
  trendingWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.m,
    gap: Spacing.s,
  },
  trendingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs + 2,
    borderRadius: BorderRadius.full,
  },
  trendingText: {
    ...Typography.footnote,
    fontWeight: '600',
  },

  /* Suggestions */
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.m,
    gap: Spacing.ms,
  },
  suggestionText: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },

  /* Result cards */
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.m,
    gap: Spacing.ms,
  },
  resultImage: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultInfo: {
    flex: 1,
    gap: 2,
  },
  resultTitle: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  resultSub: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textTransform: 'none',
  },
  resultMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginTop: 2,
  },
  resultRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  resultRatingText: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginLeft: 2,
  },
  resultPrice: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '700',
  },

  /* Skeleton */
  skeletonImage: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.skeleton,
  },
  skeletonLine: {
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.skeleton,
  },
  skeletonLineSmall: {
    height: 10,
    width: 50,
    borderRadius: 5,
    backgroundColor: Colors.skeleton,
  },
  resultBadge: {
    paddingHorizontal: Spacing.xxs + 2,
    paddingVertical: 1,
    borderRadius: BorderRadius.xs,
  },
  resultBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  /* Empty */
  emptyResult: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.s,
  },
  emptyResultTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  emptyResultSub: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
  },

  /* ── Modals ── */
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.l,
    paddingBottom: Spacing.xxl,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.m,
  },
  modalHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  modalTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Image Modal */
  imageTabs: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginBottom: Spacing.l,
  },
  imageTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  imageTabActive: {
    backgroundColor: Colors.primarySurface,
  },
  imageTabText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  imageTabTextActive: {
    color: Colors.primary,
    fontWeight: '600',
  },
  imageDropzone: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderRadius: BorderRadius.l,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    backgroundColor: Colors.surfaceSecondary,
    gap: Spacing.s,
  },
  dropTitle: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  dropSub: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    marginTop: Spacing.s,
  },
  uploadBtnText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '600',
  },

  /* Link Modal */
  linkHint: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.m,
  },
  linkInputRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginBottom: Spacing.l,
  },
  linkInput: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.m,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  linkSearchBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkExamples: {
    gap: Spacing.s,
  },
  linkExamplesTitle: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  linkExampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    paddingVertical: Spacing.s,
  },
  linkExampleName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
  },

  /* Barcode Modal */
  barcodePreview: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.l,
    marginBottom: Spacing.l,
    gap: Spacing.m,
  },
  barcodeHint: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: Spacing.l,
  },
  barcodeActions: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  barcodeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  barcodeBtnPrimary: {
    backgroundColor: Colors.primary,
    flex: 1.5,
  },
  barcodeBtnText: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  barcodeBtnPrimaryText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '700',
  },

  /* Zero-click actions */
  zeroClickWrap: {
    paddingHorizontal: Spacing.m,
    gap: Spacing.s,
  },
  zeroClickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.ms,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    backgroundColor: Colors.surface,
  },
  zeroClickIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zeroClickTitle: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  zeroClickDesc: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    maxWidth: 140,
  },

  /* People also search */
  relatedWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.m,
    gap: Spacing.s,
  },
  relatedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs + 2,
    borderRadius: BorderRadius.full,
  },
  relatedPillText: {
    ...Typography.footnote,
    fontWeight: '600',
  },

  /* Error state */
  errorState: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: BorderRadius.xl,
    borderBottomRightRadius: BorderRadius.xl,
  },
  errorTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  errorSub: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primary,
    marginTop: Spacing.s,
  },
  retryBtnText: {
    ...Typography.subhead,
    color: Colors.white,
    fontWeight: '600',
  },
  offlineBtn: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
  },
  offlineBtnText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '600',
  },

  /* Enhanced empty state */
  emptySuggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.s,
    marginTop: Spacing.s,
  },
  emptySuggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emptySuggestionText: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  emptyActionsRow: {
    flexDirection: 'row',
    gap: Spacing.m,
    marginTop: Spacing.l,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emptyActionText: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
});

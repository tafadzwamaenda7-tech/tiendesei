import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { BorderRadius, Shadow, Spacing, Layout } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { Toast } from '../../src/components/Toast';

type InputMethod = 'text' | 'document' | 'picture' | 'voice';

interface ParsedItem {
  id: string;
  name: string;
  quantity: string;
  bestPrice: {
    shop: string;
    shopId: string;
    priceUsd: number;
    priceZig: number;
  };
  included: boolean;
}

const PARSED_ITEMS: Omit<ParsedItem, 'included'>[] = [
  {
    id: 'item_1',
    name: 'Sugar',
    quantity: '2 kg',
    bestPrice: { shop: 'OK Zimbabwe', shopId: 'SHOP-001', priceUsd: 8.0, priceZig: 288 },
  },
  {
    id: 'item_2',
    name: 'Rice',
    quantity: '5 kg',
    bestPrice: { shop: 'Electrosales', shopId: 'SHOP-002', priceUsd: 12.5, priceZig: 450 },
  },
  {
    id: 'item_3',
    name: 'Cooking Oil',
    quantity: '1 L',
    bestPrice: { shop: 'Takada Yashumbumba', shopId: 'SHOP-003', priceUsd: 3.5, priceZig: 126 },
  },
  {
    id: 'item_4',
    name: 'Eggs',
    quantity: '10',
    bestPrice: { shop: 'OK Zimbabwe', shopId: 'SHOP-001', priceUsd: 4.0, priceZig: 144 },
  },
  {
    id: 'item_5',
    name: 'Bread',
    quantity: '2 loaves',
    bestPrice: { shop: 'Takada Yashumbumba', shopId: 'SHOP-003', priceUsd: 2.0, priceZig: 72 },
  },
];

export default function SmartShoppingListScreen() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const safeBack = useSafeBack();
  const { addToCart } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const [inputMethod, setInputMethod] = useState<InputMethod>('text');
  const [textInput, setTextInput] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [parsedItems, setParsedItems] = useState<ParsedItem[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  const handleParse = useCallback(() => {
    if (!textInput.trim()) return;
    setIsParsing(true);
    setShowResults(false);
    setTimeout(() => {
      setParsedItems(PARSED_ITEMS.map((item) => ({ ...item, included: true })));
      setShowResults(true);
      setIsParsing(false);
    }, 1200);
  }, [textInput]);

  const handleVoiceInput = useCallback(() => {
    if (isRecording) {
      setIsRecording(false);
      setTextInput('2kg sugar, 5kg rice, 1L cooking oil, 10 eggs, 2 loaves bread');
      setInputMethod('text');
      setTimeout(() => {
        setIsParsing(true);
        setShowResults(false);
        setTimeout(() => {
          setParsedItems(PARSED_ITEMS.map((item) => ({ ...item, included: true })));
          setShowResults(true);
          setIsParsing(false);
        }, 1200);
      }, 500);
    } else {
      setIsRecording(true);
      setInputMethod('voice');
    }
  }, [isRecording]);

  const toggleItem = useCallback((id: string) => {
    setParsedItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, included: !item.included } : item))
    );
  }, []);

  const addSingleItem = useCallback(
    (item: ParsedItem) => {
      addToCart({
        id: item.id,
        name: item.name,
        qty: 1,
        price: { usd: item.bestPrice.priceUsd, zig: item.bestPrice.priceZig },
        mode: 'shop',
        vendor: item.bestPrice.shop,
      });
      setToastMessage(`${item.name} added to cart`);
      setToastVisible(true);
    },
    [addToCart]
  );

  const includedItems = parsedItems.filter((i) => i.included);
  const totalUsd = includedItems.reduce((sum, i) => sum + i.bestPrice.priceUsd, 0);

  const shopBreakdown = includedItems.reduce<
    Record<string, { shop: string; count: number; total: number }>
  >((acc, item) => {
    if (!acc[item.bestPrice.shopId]) {
      acc[item.bestPrice.shopId] = { shop: item.bestPrice.shop, count: 0, total: 0 };
    }
    acc[item.bestPrice.shopId].count += 1;
    acc[item.bestPrice.shopId].total += item.bestPrice.priceUsd;
    return acc;
  }, {});

  const handleAddAll = useCallback(() => {
    includedItems.forEach((item) => {
      addToCart({
        id: item.id,
        name: item.name,
        qty: 1,
        price: { usd: item.bestPrice.priceUsd, zig: item.bestPrice.priceZig },
        mode: 'shop',
        vendor: item.bestPrice.shop,
      });
    });
    setToastMessage(`${includedItems.length} items added to cart`);
    setToastVisible(true);
    setTimeout(() => router.push('/cart'), 800);
  }, [includedItems, addToCart, router]);

  const INPUT_METHODS: { key: InputMethod; icon: string; label: string }[] = [
    { key: 'text', icon: 'document-text-outline', label: 'Type your list' },
    { key: 'voice', icon: 'mic-outline', label: 'Voice input' },
    { key: 'document', icon: 'document-outline', label: 'Upload a file' },
    { key: 'picture', icon: 'camera-outline', label: 'Take a photo' },
  ];

  if (loading) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <SkeletonLoader width={44} height={44} borderRadius={12} />
            <SkeletonLoader width={180} height={22} style={{ marginLeft: 12 }} />
            <View style={styles.headerSpacer} />
          </View>
          <SkeletonLoader width={100} height={14} style={{ marginBottom: 8 }} />
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            {[1, 2, 3, 4].map((i) => (
              <View key={i} style={{ flex: 1, gap: 8, alignItems: 'center' }}>
                <SkeletonLoader width={44} height={44} borderRadius={12} />
                <SkeletonLoader width="100%" height={14} />
              </View>
            ))}
          </View>
          <View style={styles.textInputSection}>
            <SkeletonLoader width="100%" height={140} borderRadius={12} />
            <SkeletonLoader width="100%" height={52} borderRadius={12} style={{ marginTop: 8 }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => safeBack('/shop')}
            activeOpacity={0.7}
          >
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Smart Shopping List</Text>
          <View style={styles.headerSpacer} />
        </View>

        <Text style={styles.sectionLabel}>Input Method</Text>
        <View style={styles.inputMethods}>
          {INPUT_METHODS.map((method) => {
            const isActive = inputMethod === method.key;
            return (
              <TouchableOpacity
                key={method.key}
                style={[styles.inputMethodCard, isActive && styles.inputMethodCardActive]}
                onPress={() => setInputMethod(method.key)}
                activeOpacity={0.7}
              >
                <View
                  style={[styles.inputMethodIconWrap, isActive && styles.inputMethodIconWrapActive]}
                >
                  <Icon
                    name={method.icon}
                    size={22}
                    color={isActive ? Colors.white : Colors.textSecondary}
                  />
                </View>
                <Text style={[styles.inputMethodLabel, isActive && styles.inputMethodLabelActive]}>
                  {method.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {inputMethod === 'text' && !showResults && (
          <View style={styles.textInputSection}>
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={6}
              placeholder="e.g., 2kg sugar, 5kg rice, 1l cooking oil, 10 eggs, 2 loaves bread"
              placeholderTextColor={Colors.textTertiary}
              value={textInput}
              onChangeText={setTextInput}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[styles.parseButton, !textInput.trim() && styles.parseButtonDisabled]}
              onPress={handleParse}
              disabled={!textInput.trim() || isParsing}
              activeOpacity={0.7}
            >
              {isParsing ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <Text style={styles.parseButtonText}>Parse List</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {inputMethod === 'document' && !showResults && (
          <View style={styles.placeholderSection}>
            <View style={styles.placeholderIconWrap}>
              <Icon name="cloud-upload" size={28} color={Colors.textTertiary} />
            </View>
            <Text style={styles.placeholderTitle}>Upload a Document</Text>
            <Text style={styles.placeholderSubtitle}>
              Select a text file or PDF containing your shopping list
            </Text>
          </View>
        )}

        {inputMethod === 'picture' && !showResults && (
          <View style={styles.placeholderSection}>
            <View style={styles.placeholderIconWrap}>
              <Icon name="camera" size={28} color={Colors.textTertiary} />
            </View>
            <Text style={styles.placeholderTitle}>Take a Photo</Text>
            <Text style={styles.placeholderSubtitle}>
              Capture a photo of your handwritten or printed shopping list
            </Text>
          </View>
        )}

        {inputMethod === 'voice' && !showResults && (
          <View style={styles.voiceSection}>
            {isRecording ? (
              <>
                <View style={styles.recordingPulse}>
                  <View style={styles.recordingPulseInner} />
                  <View style={styles.recordingMicCircle}>
                    <Icon name="mic" size={28} color={Colors.white} />
                  </View>
                </View>
                <Text style={styles.recordingTitle}>Listening...</Text>
                <Text style={styles.recordingSubtitle}>
                  Say something like "2kg sugar, 5kg rice, 1L cooking oil"
                </Text>
                <TouchableOpacity
                  style={styles.stopRecordingBtn}
                  onPress={handleVoiceInput}
                  activeOpacity={0.8}
                >
                  <Icon name="stop" size={18} color={Colors.white} />
                  <Text style={styles.stopRecordingBtnText}>Stop Recording</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={styles.voiceIconWrap}>
                  <Icon name="mic-outline" size={40} color={Colors.primary} />
                </View>
                <Text style={styles.voiceTitle}>Voice Shopping List</Text>
                <Text style={styles.voiceSubtitle}>
                  Tap the microphone and speak your shopping list naturally
                </Text>
                <TouchableOpacity
                  style={styles.startRecordingBtn}
                  onPress={handleVoiceInput}
                  activeOpacity={0.8}
                >
                  <Icon name="mic" size={18} color={Colors.white} />
                  <Text style={styles.startRecordingBtnText}>Start Recording</Text>
                </TouchableOpacity>
                <View style={styles.voiceExamples}>
                  <Text style={styles.voiceExamplesTitle}>Try saying:</Text>
                  <Text style={styles.voiceExample}>"Add 2kg sugar and 5 loaves of bread"</Text>
                  <Text style={styles.voiceExample}>"What's the best price for rice?"</Text>
                  <Text style={styles.voiceExample}>"Plan meals for 4 people under $50"</Text>
                </View>
              </>
            )}
          </View>
        )}

        {showResults && (
          <>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsSectionTitle}>Your Shopping List</Text>
              <View style={styles.resultsCountBadge}>
                <Text style={styles.resultsCount}>
                  {includedItems.length} of {parsedItems.length}
                </Text>
              </View>
            </View>

            {parsedItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.itemCard, !item.included && styles.itemCardUnchecked]}
                onPress={() => toggleItem(item.id)}
                activeOpacity={0.8}
              >
                <View style={styles.itemCardLeft}>
                  <View style={[styles.checkbox, item.included && styles.checkboxChecked]}>
                    {item.included && <Icon name="checkmark" size={14} color={Colors.white} />}
                  </View>
                </View>
                <View style={styles.itemCardBody}>
                  <Text style={[styles.itemName, !item.included && styles.itemNameUnchecked]}>
                    {item.name}
                  </Text>
                  <Text style={styles.itemQuantity}>{item.quantity}</Text>
                  <View style={styles.priceRow}>
                    <View style={styles.shopTag}>
                      <Icon name="storefront-outline" size={10} color={Colors.primary} />
                      <Text style={styles.shopName}>{item.bestPrice.shop}</Text>
                    </View>
                    <Text style={styles.itemPrice}>${item.bestPrice.priceUsd.toFixed(2)}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => addSingleItem(item)}
                  activeOpacity={0.7}
                >
                  <Icon name="add" size={18} color={Colors.primary} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}

            {Object.keys(shopBreakdown).length > 0 && (
              <View style={styles.summarySection}>
                <Text style={styles.summaryTitle}>Summary</Text>
                <View style={styles.totalCard}>
                  <Text style={styles.totalLabel}>Total Cost</Text>
                  <Text style={styles.totalAmount}>${totalUsd.toFixed(2)}</Text>
                </View>

                <Text style={styles.bestShopsLabel}>Best Shops</Text>
                {Object.entries(shopBreakdown).map(([shopId, info]) => (
                  <View key={shopId} style={styles.shopCard}>
                    <View style={styles.shopCardIconWrap}>
                      <Icon name="storefront" size={16} color={Colors.primary} />
                    </View>
                    <View style={styles.shopCardInfo}>
                      <Text style={styles.shopCardName}>{info.shop}</Text>
                      <Text style={styles.shopCardCount}>
                        {info.count} {info.count === 1 ? 'item' : 'items'}
                      </Text>
                    </View>
                    <Text style={styles.shopCardTotal}>${info.total.toFixed(2)}</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {showResults && includedItems.length > 0 && (
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.addAllButton} onPress={handleAddAll} activeOpacity={0.7}>
            <Text style={styles.addAllButtonText}>Add All to Cart — ${totalUsd.toFixed(2)}</Text>
          </TouchableOpacity>
        </View>
      )}

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type="success"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 56 : 40,
    paddingBottom: Spacing.m,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
    marginLeft: Spacing.s,
  },
  headerSpacer: {
    width: 44,
    height: 44,
  },
  sectionLabel: {
    ...Typography.caption2,
    marginBottom: Spacing.s,
  },
  inputMethods: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginBottom: Spacing.l,
  },
  inputMethodCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.s,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  inputMethodCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  inputMethodIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  inputMethodIconWrapActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  inputMethodLabel: {
    ...Typography.caption1,
    textAlign: 'center',
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  inputMethodLabelActive: {
    color: Colors.white,
  },
  textInputSection: {
    marginBottom: Spacing.l,
  },
  textInput: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.m,
    minHeight: 140,
    ...Typography.body,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  parseButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  parseButtonDisabled: {
    opacity: 0.5,
  },
  parseButtonText: {
    ...Typography.buttonPrimary,
  },
  placeholderSection: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.m,
    alignItems: 'center',
    marginBottom: Spacing.l,
  },
  placeholderIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  placeholderTitle: {
    ...Typography.headline,
    marginBottom: Spacing.xs,
  },
  placeholderSubtitle: {
    ...Typography.subhead,
    textAlign: 'center',
    color: Colors.textTertiary,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  resultsSectionTitle: {
    ...Typography.headline,
  },
  resultsCountBadge: {
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  resultsCount: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  itemCardUnchecked: {
    opacity: 0.6,
  },
  itemCardLeft: {
    marginRight: Spacing.m,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  itemCardBody: {
    flex: 1,
  },
  itemName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  itemNameUnchecked: {
    textDecorationLine: 'line-through',
    color: Colors.textTertiary,
  },
  itemQuantity: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  shopTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  shopName: {
    ...Typography.caption1,
    color: Colors.primary,
    fontWeight: '500',
  },
  itemPrice: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.s,
  },
  summarySection: {
    marginTop: Spacing.m,
  },
  summaryTitle: {
    ...Typography.headline,
    marginBottom: Spacing.s,
  },
  totalCard: {
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.m,
    padding: Spacing.l,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  totalLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  totalAmount: {
    ...Typography.title2,
    color: Colors.primary,
  },
  bestShopsLabel: {
    ...Typography.caption2,
    marginBottom: Spacing.s,
  },
  shopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  shopCardIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  shopCardInfo: {
    flex: 1,
  },
  shopCardName: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  shopCardCount: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  shopCardTotal: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.l,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    paddingTop: Spacing.m,
    backgroundColor: Colors.background,
    ...Shadow.lg,
  },
  addAllButton: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addAllButtonText: {
    ...Typography.buttonPrimary,
    fontSize: 17,
  },
  voiceSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.m,
  },
  recordingPulse: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  recordingPulseInner: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.errorMuted,
  },
  recordingMicCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingTitle: {
    ...Typography.title3,
    color: Colors.error,
    fontWeight: '700',
    marginBottom: Spacing.xs,
  },
  recordingSubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.l,
  },
  stopRecordingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.s,
    height: 52,
  },
  stopRecordingBtnText: {
    ...Typography.buttonPrimary,
  },
  voiceIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  voiceTitle: {
    ...Typography.title3,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  voiceSubtitle: {
    ...Typography.subhead,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.l,
  },
  startRecordingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.s,
    marginBottom: Spacing.xl,
    height: 52,
  },
  startRecordingBtnText: {
    ...Typography.buttonPrimary,
  },
  voiceExamples: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  voiceExamplesTitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    fontWeight: '600',
    marginBottom: Spacing.s,
  },
  voiceExample: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    fontStyle: 'italic',
  },
});

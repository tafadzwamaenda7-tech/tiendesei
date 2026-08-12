import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp, CartItemType } from '../../src/store/AppContext';
import { Toast } from '../../src/components/Toast';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';

const PAD = 20;

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  productCard?: {
    name: string;
    shop: string;
    price: string;
    priceUsd: number;
    priceZig: number;
    id: string;
  };
  priceComparison?: {
    name: string;
    shops: { name: string; price: string }[];
  };
  quickActions?: string[];
};

const INITIAL_MESSAGES: Message[] = [
  {
    id: '1',
    role: 'assistant',
    text: "Hi! I'm your AI Shopping Assistant. I can help you find products, plan meals, compare prices, and build your cart. What would you like to do?",
    timestamp: 'Just now',
    quickActions: ['Find a product', 'Plan a meal', 'Compare prices', 'Build my cart'],
  },
];

const QUICK_ACTIONS = ['Find a product', 'Plan a meal', 'Compare prices', 'Build my cart'];

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function getAIResponse(input: string): Omit<Message, 'id' | 'timestamp'> {
  const lower = input.toLowerCase();

  if (lower.includes('meal') || lower.includes('recipe') || lower.includes('plan')) {
    return {
      role: 'assistant',
      text: "I can help you plan meals! Tell me: How many people? Any dietary preferences? What's your budget?",
    };
  }

  if (lower.includes('sugar')) {
    return {
      role: 'assistant',
      text: "Here's what I found:",
      productCard: {
        name: 'Hullets Sugar 2kg',
        shop: 'OK Zimbabwe',
        price: 'ZiG 3.50',
        priceUsd: 3.5,
        priceZig: 3.5,
        id: 'ai-sugar-1',
      },
    };
  }

  if (lower.includes('rice')) {
    return {
      role: 'assistant',
      text: "Here's what I found:",
      productCard: {
        name: 'Tropical Sun Rice 5kg',
        shop: 'Pick n Pay',
        price: 'ZiG 12.99',
        priceUsd: 12.99,
        priceZig: 12.99,
        id: 'ai-rice-1',
      },
    };
  }

  if (lower.includes('bread')) {
    return {
      role: 'assistant',
      text: "Here's what I found:",
      productCard: {
        name: 'Bakers Value Bread',
        shop: 'Game',
        price: 'ZiG 1.75',
        priceUsd: 1.75,
        priceZig: 1.75,
        id: 'ai-bread-1',
      },
    };
  }

  if (lower.includes('cooking oil') || lower.includes('oil')) {
    return {
      role: 'assistant',
      text: "Here's what I found:",
      productCard: {
        name: 'R-corn Cooking Oil 1L',
        shop: 'OK Zimbabwe',
        price: 'ZiG 4.25',
        priceUsd: 4.25,
        priceZig: 4.25,
        id: 'ai-oil-1',
      },
    };
  }

  if (lower.includes('milk')) {
    return {
      role: 'assistant',
      text: "Here's what I found:",
      productCard: {
        name: 'Dairibord Full Cream Milk 1L',
        shop: 'Pick n Pay',
        price: 'ZiG 2.10',
        priceUsd: 2.1,
        priceZig: 2.1,
        id: 'ai-milk-1',
      },
    };
  }

  if (lower.includes('price') || lower.includes('compare')) {
    return {
      role: 'assistant',
      text: "Here's a price comparison for common items:",
      priceComparison: {
        name: 'Hullets Sugar 2kg',
        shops: [
          { name: 'OK Zimbabwe', price: 'ZiG 3.50' },
          { name: 'Pick n Pay', price: 'ZiG 3.65' },
          { name: 'Game', price: 'ZiG 3.55' },
        ],
      },
    };
  }

  if (lower.includes('help')) {
    return {
      role: 'assistant',
      text: 'I can help with:\n\n- Finding products\n- Price comparisons\n- Meal planning\n- Building your cart\n\nJust tell me what you need!',
    };
  }

  if (lower.includes('shopping list') || lower.includes('uploaded')) {
    return {
      role: 'assistant',
      text: 'I scanned your shopping list and found these items:',
      productCard: {
        name: 'Shopping List Bundle',
        shop: 'Multiple Shops',
        price: 'ZiG 28.40',
        priceUsd: 28.4,
        priceZig: 28.4,
        id: 'ai-bundle-1',
      },
    };
  }

  return {
    role: 'assistant',
    text: "I understand! Let me help you with that. Can you tell me more about what you're looking for?",
  };
}

export default function AIAssistantScreen() {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const goBack = useSafeBack();
  const { cartCount, addToCart } = useApp();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [toast, setToast] = useState({
    visible: false,
    message: '',
    type: 'success' as 'success' | 'error' | 'info',
  });

  const flatListRef = useRef<FlatList<Message>>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isListening) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.4,
            duration: 800,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening, pulseAnim]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  const handleSend = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      const userMessage: Message = {
        id: generateId(),
        role: 'user',
        text: text.trim(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInputText('');
      setIsTyping(true);
      scrollToBottom();

      setTimeout(() => {
        const response = getAIResponse(text);
        const aiMessage: Message = {
          ...response,
          id: generateId(),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setIsTyping(false);
        setMessages((prev) => [...prev, aiMessage]);
        scrollToBottom();
      }, 1500);
    },
    [scrollToBottom]
  );

  const handleVoice = useCallback(() => {
    setIsListening(true);
    scrollToBottom();
    setTimeout(() => {
      setIsListening(false);
      handleSend('2kg sugar, 5kg rice, 1L cooking oil');
    }, 2000);
  }, [handleSend, scrollToBottom]);

  const handleCamera = useCallback(() => {
    setIsAnalyzing(true);
    scrollToBottom();
    setTimeout(() => {
      setIsAnalyzing(false);
      handleSend('I uploaded a shopping list');
    }, 2000);
  }, [handleSend, scrollToBottom]);

  const handleAddToCart = useCallback(
    (item: NonNullable<Message['productCard']>) => {
      const cartItem: CartItemType = {
        id: item.id,
        name: item.name,
        qty: 1,
        price: { usd: item.priceUsd, zig: item.priceZig },
        mode: 'shop',
        vendor: item.shop,
      };
      addToCart(cartItem);
      setToast({ visible: true, message: `${item.name} added to cart`, type: 'success' });
    },
    [addToCart]
  );

  const renderHeader = () => (
    <View style={s.header}>
      <TouchableOpacity style={s.backBtn} activeOpacity={0.7} onPress={() => goBack('/shop')}>
        <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
      </TouchableOpacity>
      <View style={s.headerCenter}>
        <View style={s.aiIndicator}>
          <Icon name="sparkles" size={14} color={Colors.primary} />
        </View>
        <Text style={s.headerTitle}>AI Assistant</Text>
      </View>
      <TouchableOpacity style={s.cartBtn} activeOpacity={0.7} onPress={() => router.push('/cart')}>
        <Icon name="cart-outline" size={20} color={Colors.textPrimary} />
        {cartCount > 0 && (
          <View style={s.cartBadge}>
            <Text style={s.cartBadgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderProductCard = (product: NonNullable<Message['productCard']>) => (
    <View style={s.productCard}>
      <View style={s.productHeader}>
        <View style={s.productIconWrap}>
          <Icon name="bag-handle-outline" size={18} color={Colors.primary} />
        </View>
        <View style={s.productInfo}>
          <Text style={s.productName}>{product.name}</Text>
          <Text style={s.productShop}>{product.shop}</Text>
        </View>
      </View>
      <Text style={s.productPrice}>{product.price}</Text>
      <View style={s.productActions}>
        <TouchableOpacity
          style={s.addToCartBtn}
          activeOpacity={0.7}
          onPress={() => handleAddToCart(product)}
        >
          <Icon name="cart-outline" size={16} color={Colors.primary} />
          <Text style={s.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={s.compareBtn}
          activeOpacity={0.7}
          onPress={() => handleSend(`compare prices for ${product.name}`)}
        >
          <Text style={s.compareText}>Compare</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPriceComparison = (comparison: NonNullable<Message['priceComparison']>) => (
    <View style={s.comparisonCard}>
      <Text style={s.comparisonTitle}>{comparison.name}</Text>
      {comparison.shops.map((shop, idx) => (
        <View
          key={idx}
          style={[s.comparisonRow, idx < comparison.shops.length - 1 && s.comparisonRowBorder]}
        >
          <Text style={s.comparisonShop}>{shop.name}</Text>
          <Text style={s.comparisonPrice}>{shop.price}</Text>
        </View>
      ))}
    </View>
  );

  const renderQuickActions = (actions: string[]) => (
    <View style={s.quickActionsContainer}>
      {actions.map((action) => (
        <TouchableOpacity
          key={action}
          style={s.quickActionChip}
          activeOpacity={0.7}
          onPress={() => handleSend(action)}
        >
          <Text style={s.quickActionText}>{action}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderTypingIndicator = () => (
    <View style={[s.messageRow, s.messageRowAssistant]}>
      <View style={s.aiAvatar}>
        <Icon name="sparkles" size={14} color={Colors.primary} />
      </View>
      <View style={s.typingBubble}>
        <View style={s.typingDot} />
        <View style={[s.typingDot, s.typingDotMiddle]} />
        <View style={s.typingDot} />
      </View>
    </View>
  );

  const renderListeningIndicator = () => (
    <View style={[s.messageRow, s.messageRowAssistant]}>
      <View style={s.aiAvatar}>
        <Icon name="sparkles" size={14} color={Colors.primary} />
      </View>
      <Animated.View style={[s.listeningBubble, { opacity: pulseAnim }]}>
        <Icon name="mic" size={16} color={Colors.primary} />
        <Text style={s.listeningText}>Listening...</Text>
      </Animated.View>
    </View>
  );

  const renderAnalyzingIndicator = () => (
    <View style={[s.messageRow, s.messageRowAssistant]}>
      <View style={s.aiAvatar}>
        <Icon name="sparkles" size={14} color={Colors.primary} />
      </View>
      <View style={s.analyzingBubble}>
        <Icon name="camera" size={16} color={Colors.info} />
        <Text style={s.analyzingText}>Analyzing photo...</Text>
      </View>
    </View>
  );

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[s.messageRow, isUser ? s.messageRowUser : s.messageRowAssistant]}>
        {!isUser && (
          <View style={s.aiAvatar}>
            <Icon name="sparkles" size={14} color={Colors.primary} />
          </View>
        )}
        <View style={[s.messageBubble, isUser ? s.messageBubbleUser : s.messageBubbleAssistant]}>
          <Text style={[s.messageText, isUser ? s.messageTextUser : s.messageTextAssistant]}>
            {item.text}
          </Text>
          {item.productCard && renderProductCard(item.productCard)}
          {item.priceComparison && renderPriceComparison(item.priceComparison)}
          {item.quickActions && renderQuickActions(item.quickActions)}
          <Text style={[s.timestamp, isUser && s.timestampUser]}>{item.timestamp}</Text>
        </View>
      </View>
    );
  };

  const renderInputBar = () => (
    <View style={s.inputBarWrapper}>
      <View style={s.inputBar}>
        <TouchableOpacity
          style={[s.inputActionBtn, isListening && s.inputActionBtnActive]}
          activeOpacity={0.7}
          onPress={handleVoice}
          disabled={isListening}
        >
          <Icon name="mic" size={18} color={isListening ? Colors.primary : Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.inputActionBtn, isAnalyzing && s.inputActionBtnActive]}
          activeOpacity={0.7}
          onPress={handleCamera}
          disabled={isAnalyzing}
        >
          <Icon name="camera" size={18} color={isAnalyzing ? Colors.info : Colors.textSecondary} />
        </TouchableOpacity>
        <TextInput
          style={s.textInput}
          placeholder="Ask me anything..."
          placeholderTextColor={Colors.textTertiary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[s.sendBtn, !inputText.trim() && s.sendBtnDisabled]}
          activeOpacity={0.7}
          onPress={() => handleSend(inputText)}
          disabled={!inputText.trim()}
        >
          <Icon
            name="arrow-forward"
            size={18}
            color={inputText.trim() ? Colors.white : Colors.textTertiary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={s.safeArea}>
        <View style={s.header}>
          <View style={s.backBtn}>
            <SkeletonLoader width={22} height={22} borderRadius={11} />
          </View>
          <View style={s.headerCenter}>
            <SkeletonLoader width={28} height={28} borderRadius={14} />
            <SkeletonLoader width={120} height={18} style={{ marginLeft: 8 }} />
          </View>
          <View style={s.cartBtn}>
            <SkeletonLoader width={20} height={20} borderRadius={10} />
          </View>
        </View>
        <View style={{ flex: 1, padding: PAD, gap: 16 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <SkeletonLoader width={32} height={32} borderRadius={16} />
              <View style={{ flex: 1, gap: 8 }}>
                <SkeletonLoader width="78%" height={60} borderRadius={16} />
                <SkeletonLoader width={60} height={12} />
              </View>
            </View>
          ))}
        </View>
        <View style={s.inputBarWrapper}>
          <View style={s.inputBar}>
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader width={40} height={40} borderRadius={20} />
            <SkeletonLoader style={{ flex: 1 }} height={40} borderRadius={12} />
            <SkeletonLoader width={40} height={40} borderRadius={20} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safeArea}>
      {renderHeader()}
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.chatContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
          ListFooterComponent={
            <View>
              {isListening && renderListeningIndicator()}
              {isAnalyzing && renderAnalyzingIndicator()}
              {isTyping && renderTypingIndicator()}
            </View>
          }
        />
        {renderInputBar()}
      </KeyboardAvoidingView>
      <Toast
        message={toast.message}
        visible={toast.visible}
        type={toast.type}
        onHide={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  aiIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxs,
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.white,
  },

  chatContent: {
    paddingHorizontal: PAD,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.xl,
  },

  messageRow: {
    flexDirection: 'row',
    marginBottom: Spacing.m,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowAssistant: {
    justifyContent: 'flex-start',
    gap: Spacing.xs,
  },

  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xxxs,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },

  messageBubble: {
    maxWidth: '78%',
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
  },
  messageBubbleUser: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: BorderRadius.xs,
  },
  messageBubbleAssistant: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: BorderRadius.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },

  messageText: {
    ...Typography.subhead,
    lineHeight: 22,
  },
  messageTextUser: {
    color: Colors.white,
  },
  messageTextAssistant: {
    color: Colors.textPrimary,
  },

  timestamp: {
    ...Typography.caption2,
    marginTop: Spacing.xxs,
    color: Colors.textMuted,
  },
  timestampUser: {
    textAlign: 'right',
    color: Colors.white,
    opacity: 0.7,
  },

  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.textTertiary,
  },
  typingDotMiddle: {
    backgroundColor: Colors.textSecondary,
  },

  listeningBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primarySurface,
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  listeningText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },

  analyzingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.infoMuted,
  },
  analyzingText: {
    ...Typography.subhead,
    color: Colors.info,
    fontWeight: '600',
  },

  productCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  productIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  productShop: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  productPrice: {
    ...Typography.price,
    color: Colors.primary,
    marginBottom: Spacing.s,
  },
  productActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  addToCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  addToCartText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },
  compareBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.s,
  },
  compareText: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '500',
  },

  comparisonCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  comparisonTitle: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: Spacing.s,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.xs,
  },
  comparisonRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  comparisonShop: {
    ...Typography.caption1,
    color: Colors.textSecondary,
  },
  comparisonPrice: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
  },

  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginTop: Spacing.s,
  },
  quickActionChip: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
  },
  quickActionText: {
    ...Typography.caption1,
    color: Colors.primary,
    fontWeight: '600',
  },

  inputBarWrapper: {
    paddingHorizontal: PAD,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.xs,
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    ...Typography.subhead,
    color: Colors.textPrimary,
    maxHeight: 100,
  },
  inputActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputActionBtnActive: {
    backgroundColor: Colors.primarySurface,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: Colors.surfaceSecondary,
  },
});

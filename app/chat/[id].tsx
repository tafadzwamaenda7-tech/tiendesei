import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { haptics } from '../../src/utils/haptics';

const MODE_META: Record<string, { icon: string; color: string; bg: string }> = {
  ride: { icon: 'car', color: SemanticColors.ride, bg: SemanticColors.rideLight },
  shop: { icon: 'bag-handle', color: SemanticColors.shop, bg: SemanticColors.shopLight },
  eat: { icon: 'restaurant', color: SemanticColors.eat, bg: SemanticColors.eatLight },
  errands: {
    icon: 'clipboard-list',
    color: SemanticColors.errands,
    bg: SemanticColors.errandsLight,
  },
  person: { icon: 'person', color: Colors.info, bg: Colors.infoLight },
};

const MODE_REPLIES: Record<string, string[]> = {
  ride: [
    'Thanks, noted! I will be there shortly.',
    'Understood. See you at the pickup point.',
    'Got it — I am on my way.',
  ],
  shop: [
    'Thanks! We have passed this to the shop.',
    'Noted. The order is being processed.',
    'Understood, we will update you shortly.',
  ],
  eat: [
    'Thanks! The kitchen has been notified.',
    'Noted. Your food is on its way.',
    'Got it, enjoy your meal!',
  ],
  errands: [
    'Thanks! I am taking care of it.',
    'Noted, I will keep you posted.',
    'On it right away!',
  ],
  person: ['Sounds good!', 'Noted, talk soon.', 'Great, thanks for letting me know.'],
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function buildReply(userText: string, mode: string): string {
  const lower = userText.toLowerCase();
  if (lower.includes('hello') || lower.includes('hi'))
    return `Hi there! Thanks for reaching out. How can I help?`;
  if (lower.includes('eta') || lower.includes('time') || lower.includes('when'))
    return `We should be there shortly — I will update you in a moment.`;
  if (lower.includes('cancel')) return `I understand. I have flagged this for the team.`;
  if (lower.includes('thank')) return `You're welcome! Happy to help.`;
  if (lower.includes('address') || lower.includes('where') || lower.includes('location'))
    return `I have the location details — heading there now.`;
  const lines = MODE_REPLIES[mode] || MODE_REPLIES.person;
  return lines[Math.floor(Math.random() * lines.length)];
}

export default function ChatDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const {
    chatThreads,
    chatMessages,
    sendChatMessage,
    pushChatReply,
    markThreadRead,
    orderHistory,
  } = useApp();
  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const thread = useMemo(() => chatThreads.find((t) => t.id === id) ?? null, [chatThreads, id]);

  const messages = useMemo(() => chatMessages.filter((m) => m.threadId === id), [chatMessages, id]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (id) markThreadRead(id);
  }, [id, messages.length, markThreadRead]);

  const meta = MODE_META[thread?.mode ?? 'person'] || MODE_META.person;

  const order = useMemo(
    () => (thread?.orderId ? (orderHistory.find((o) => o.id === thread!.orderId) ?? null) : null),
    [thread, orderHistory]
  );

  const sendMessage = () => {
    const text = inputText.trim();
    if (!text || !id) return;
    haptics.impact('light');
    sendChatMessage(id, text);
    setInputText('');
    setTimeout(() => {
      if (!thread) return;
      pushChatReply(id, buildReply(text, thread.mode));
    }, 1400);
  };

  const trackAction = () => {
    if (!thread) return;
    haptics.impact('light');
    if (thread.rideId || (order && order.mode === 'ride')) {
      router.push('/(tabs)/map' as any);
      return;
    }
    if (order) {
      if (order.mode === 'eat') {
        router.push(`/eat/order-tracking/${order.id}` as any);
        return;
      }
      if (order.mode === 'shop') {
        router.push(`/shop/order-tracking/${order.id}` as any);
        return;
      }
      if (order.mode === 'errands') {
        router.push(`/errands/tracking/${order.id}` as any);
        return;
      }
    }
    router.push('/(tabs)/map' as any);
  };

  const headerActionLabel = thread?.rideId || order?.mode === 'ride' ? 'Track Ride' : 'Track Order';

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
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

  if (!thread) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerName}>Conversation</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={s.emptyChat}>
          <Icon name="chatbubbles-outline" size={48} color={Colors.textTertiary} />
          <Text style={s.emptyChatText}>This conversation is no longer available.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isLive = thread.live === true;

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={s.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={[s.avatar, { backgroundColor: meta.color }]}>
            <Text style={s.avatarText}>{getInitials(thread.name)}</Text>
          </View>
          <View style={s.headerInfo}>
            <Text style={s.headerName} numberOfLines={1}>
              {thread.name}
            </Text>
            <View style={s.onlineRow}>
              <View
                style={[
                  s.onlineDot,
                  { backgroundColor: isLive ? Colors.success : Colors.textMuted },
                ]}
              />
              <Text
                style={[s.onlineText, { color: isLive ? Colors.success : Colors.textTertiary }]}
              >
                {isLive ? 'Online · Active' : 'Active now'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[s.headerAction, { backgroundColor: meta.bg }]}
            activeOpacity={0.7}
          >
            <Icon name="call" size={18} color={meta.color} />
          </TouchableOpacity>
        </View>

        {(thread.rideId || order) && (
          <View style={s.quickActions}>
            <TouchableOpacity
              style={[s.quickBtn, { borderColor: meta.color + '55' }]}
              onPress={trackAction}
              activeOpacity={0.7}
            >
              <Icon name="navigate" size={14} color={meta.color} />
              <Text style={[s.quickBtnText, { color: meta.color }]}>{headerActionLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.quickBtn, { borderColor: meta.color + '55' }]}
              onPress={trackAction}
              activeOpacity={0.7}
            >
              <Icon name="location" size={14} color={meta.color} />
              <Text style={[s.quickBtnText, { color: meta.color }]}>Share Location</Text>
            </TouchableOpacity>
            {isLive && (
              <View style={s.liveChip}>
                <View style={s.livePulse} />
                <Text style={s.liveChipText}>Live</Text>
              </View>
            )}
          </View>
        )}

        <ScrollView
          ref={scrollRef}
          style={s.messagesArea}
          contentContainerStyle={s.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.length === 0 && (
            <View style={s.emptyChat}>
              <Icon name="chatbubbles-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyChatText}>
                No messages yet. Start a conversation with {thread.name}.
              </Text>
            </View>
          )}
          {messages.map((msg) => {
            const isUser = msg.senderId === 'user' || msg.senderName === 'You';
            const time = new Date(msg.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <View key={msg.id} style={s.messageWrap}>
                <View
                  style={[
                    s.messageBubble,
                    isUser ? [s.userBubble, { backgroundColor: meta.color }] : s.themBubble,
                  ]}
                >
                  <Text style={[s.messageText, isUser && s.userMessageText]}>{msg.text}</Text>
                </View>
                <Text style={[s.messageTime, isUser && s.userMessageTime]}>{time}</Text>
              </View>
            );
          })}
        </ScrollView>

        <View style={s.inputBar}>
          <TextInput
            style={s.input}
            placeholder={`Message ${thread.name.split(' ')[0]}...`}
            placeholderTextColor={Colors.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
            multiline
          />
          <TouchableOpacity
            style={[
              s.sendBtn,
              { backgroundColor: meta.color },
              !inputText.trim() && s.sendBtnDisabled,
            ]}
            onPress={sendMessage}
            activeOpacity={0.7}
          >
            <Icon name="send" size={18} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.s,
    ...Shadow.xs,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { ...Typography.label, color: Colors.white, fontSize: 14 },
  headerInfo: { flex: 1 },
  headerName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  onlineDot: { width: 8, height: 8, borderRadius: BorderRadius.full },
  onlineText: { ...Typography.caption2 },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    gap: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  quickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
  },
  quickBtnText: { ...Typography.caption1, fontWeight: '600' },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginLeft: 'auto',
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
  },
  livePulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  liveChipText: { ...Typography.caption2, color: Colors.success, textTransform: 'uppercase' },
  messagesArea: { flex: 1 },
  messagesContent: { padding: Spacing.l, gap: Spacing.ms },
  emptyChat: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    gap: Spacing.m,
  },
  emptyChatText: { ...Typography.subhead, color: Colors.textTertiary, textAlign: 'center' },
  messageWrap: { maxWidth: '80%' },
  messageBubble: {
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
  },
  themBubble: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: Spacing.xxs,
  },
  userBubble: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: Spacing.xxs,
  },
  messageText: { ...Typography.subhead, color: Colors.textPrimary, lineHeight: 20 },
  userMessageText: { color: Colors.white },
  messageTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxs },
  userMessageTime: { color: Colors.textTertiary, textAlign: 'right' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.s,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    ...Typography.subhead,
    color: Colors.textPrimary,
    minHeight: 44,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.5 },
});

import React, { useState, useEffect } from 'react';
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
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';
import { currentUser } from '../../../src/data/mockData';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';

export default function ErrandsChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const safeBack = useSafeBack();
  const { errandsChatMessages, sendErrandsMessage, getErrandsTask } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [inputText, setInputText] = useState('');

  const task = getErrandsTask(id || '');
  const taskerName = task?.taskerName || 'Tasker';
  const taskerId = task?.taskerId || '';
  const taskId = id || '';

  const messages = errandsChatMessages.filter((m) => m.taskId === taskId);

  const sendMessage = () => {
    if (!inputText.trim()) return;
    sendErrandsMessage(taskId, currentUser.id, 'You', inputText.trim());
    setInputText('');

    setTimeout(() => {
      sendErrandsMessage(
        taskId,
        taskerId || 'tasker',
        taskerName,
        getTaskerReply(inputText.trim())
      );
    }, 1500);
  };

  const getTaskerReply = (userMsg: string) => {
    const lower = userMsg.toLowerCase();
    if (lower.includes('hello') || lower.includes('hi'))
      return `Hi! Thanks for reaching out. How can I help?`;
    if (lower.includes('time') || lower.includes('when'))
      return `I'll be there at the scheduled time. See you soon!`;
    if (lower.includes('address') || lower.includes('location') || lower.includes('where'))
      return `I have the address. I'm on my way!`;
    if (lower.includes('thank')) return `You're welcome! Happy to help.`;
    return `Got it, thanks! I'll take care of it.`;
  };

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

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={s.safe} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={s.taskerAvatar}>
            <Icon name="person" size={18} color={SemanticColors.errands} />
          </View>
          <View style={s.headerInfo}>
            <Text style={s.headerName}>{taskerName}</Text>
            <View style={s.onlineRow}>
              <View style={s.onlineDot} />
              <Text style={s.onlineText}>Online</Text>
            </View>
          </View>
          <TouchableOpacity style={s.headerAction} activeOpacity={0.7}>
            <Icon name="call" size={18} color={SemanticColors.errands} />
          </TouchableOpacity>
        </View>

        <View style={s.quickActions}>
          <TouchableOpacity
            style={s.quickBtn}
            onPress={() => router.push(`/errands/task-details/${taskId}`)}
            activeOpacity={0.7}
          >
            <Icon name="document-text" size={14} color={SemanticColors.errands} />
            <Text style={s.quickBtnText}>Task Details</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickBtn} activeOpacity={0.7}>
            <Icon name="location" size={14} color={SemanticColors.errands} />
            <Text style={s.quickBtnText}>Share Location</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.quickBtn}
            onPress={() => router.push(`/errands/tracking/${taskId}`)}
            activeOpacity={0.7}
          >
            <Icon name="navigate" size={14} color={SemanticColors.errands} />
            <Text style={s.quickBtnText}>Track</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={s.messagesArea}
          contentContainerStyle={s.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 && (
            <View style={s.emptyChat}>
              <Icon name="chatbubbles-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyChatText}>
                No messages yet. Start a conversation with {taskerName}.
              </Text>
            </View>
          )}
          {messages.map((msg) => {
            const isUser = msg.senderId === currentUser.id;
            const time = new Date(msg.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <View key={msg.id} style={s.messageWrap}>
                <View style={[s.messageBubble, isUser ? s.userBubble : s.taskerBubble]}>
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
            placeholder="Type a message..."
            placeholderTextColor={Colors.textTertiary}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={sendMessage}
            returnKeyType="send"
          />
          <TouchableOpacity
            style={[s.sendBtn, !inputText.trim() && s.sendBtnDisabled]}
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
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskerAvatar: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: { flex: 1 },
  headerName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.success,
  },
  onlineText: { ...Typography.caption2, color: Colors.success },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActions: {
    flexDirection: 'row',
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
    borderColor: SemanticColors.errandsMuted,
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
  },
  quickBtnText: { ...Typography.caption1, fontWeight: '600', color: SemanticColors.errands },
  messagesArea: { flex: 1 },
  messagesContent: { padding: Spacing.l, gap: Spacing.ms },
  emptyChat: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    gap: Spacing.m,
  },
  emptyChatText: { ...Typography.subhead, color: Colors.textTertiary, textAlign: 'center' },
  messageWrap: {
    maxWidth: '78%',
  },
  messageBubble: {
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
  },
  taskerBubble: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: Spacing.xxs,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: SemanticColors.errands,
    borderBottomRightRadius: Spacing.xxs,
  },
  messageText: { ...Typography.subhead, color: Colors.textPrimary, lineHeight: 20 },
  userMessageText: { color: Colors.white },
  messageTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxs },
  userMessageTime: { color: Colors.textTertiary, textAlign: 'right' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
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
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errands,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.5 },
});

import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { MOCK_CHAT_MESSAGES, MOCK_COURIER, type ChatMessage } from '../../src/data/parcelMock';

export default function ParcelChat() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_CHAT_MESSAGES);
  const [input, setInput] = useState('');

  const send = () => {
    if (!input.trim()) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      {
        id: `m${Date.now()}`,
        sender: 'Tafara N.',
        text: input.trim(),
        timestamp: time,
        isMe: true,
      },
    ]);
    setInput('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.iconBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.courierHeader}>
          <View style={styles.courierAvatar}>
            <Text style={styles.courierInitial}>{MOCK_COURIER.name.charAt(0)}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{MOCK_COURIER.name}</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>
                {MOCK_COURIER.status === 'active' ? 'Active now' : MOCK_COURIER.status}
              </Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={styles.iconBtn}>
          <Icon name="call" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.messages}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.shipmentBanner}>
          <Icon name="cube-outline" size={16} color={Colors.primary} />
          <Text style={styles.shipmentBannerText}>Shipment #H314315796 · {MOCK_COURIER.route}</Text>
        </View>

        {messages.map((message) => (
          <View
            key={message.id}
            style={[styles.bubbleWrap, message.isMe ? styles.bubbleMeWrap : styles.bubbleThemWrap]}
          >
            {!message.isMe && (
              <View style={styles.themAvatar}>
                <Text style={styles.themInitial}>{message.sender.charAt(0)}</Text>
              </View>
            )}
            <View style={[styles.bubble, message.isMe ? styles.bubbleMe : styles.bubbleThem]}>
              {!message.isMe && <Text style={styles.bubbleName}>{message.sender}</Text>}
              <Text style={[styles.bubbleText, message.isMe ? styles.bubbleTextMe : null]}>
                {message.text}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.inputBar}>
        <TouchableOpacity style={styles.attachBtn}>
          <Icon name="add" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          placeholderTextColor={Colors.textTertiary}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={send}
          returnKeyType="send"
          multiline
        />
        <TouchableOpacity
          style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
          onPress={send}
        >
          <Icon name="send" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: '#FFFFFF',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
  },
  courierHeader: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.m,
  },
  courierAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  courierInitial: { ...Typography.headline, color: '#B45309', fontWeight: '800' },
  headerInfo: { marginLeft: Spacing.s },
  headerName: { ...Typography.subheadline, color: Colors.textPrimary, fontWeight: '700' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statusDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: Colors.success },
  statusText: { ...Typography.caption2, color: Colors.textTertiary },
  messages: { flex: 1 },
  messagesContent: { padding: Spacing.m },
  shipmentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    marginBottom: Spacing.m,
  },
  shipmentBannerText: { ...Typography.caption2, color: Colors.textSecondary },
  bubbleWrap: { flexDirection: 'row', marginBottom: Spacing.s, alignItems: 'flex-end' },
  bubbleMeWrap: { justifyContent: 'flex-end' },
  bubbleThemWrap: { justifyContent: 'flex-start' },
  themAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.s,
  },
  themInitial: { ...Typography.caption2, color: '#B45309', fontWeight: '700' },
  bubble: {
    maxWidth: '76%',
    borderRadius: BorderRadius.l,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
  },
  bubbleMe: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  bubbleThem: { backgroundColor: '#FFFFFF', borderBottomLeftRadius: 4, ...Shadow.xs },
  bubbleName: { ...Typography.caption2, color: Colors.primary, fontWeight: '700', marginBottom: 2 },
  bubbleText: { ...Typography.subheadline, color: Colors.textPrimary, lineHeight: 20 },
  bubbleTextMe: { color: '#FFFFFF' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.s,
    paddingBottom: Spacing.m,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  attachBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceSecondary,
    marginRight: Spacing.s,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    ...Typography.subheadline,
    color: Colors.textPrimary,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    marginLeft: Spacing.s,
  },
  sendBtnDisabled: { opacity: 0.4 },
});

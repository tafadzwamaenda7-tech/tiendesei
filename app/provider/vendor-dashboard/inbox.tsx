import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Spacing } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { INBOX, vendorColor, s } from './_shared';

export default function VendorInboxScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [selectedMsg, setSelectedMsg] = useState<(typeof INBOX)[0] | null>(null);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.simpleHeader}>
        <TouchableOpacity
          style={s.simpleBackBtn}
          onPress={() => safeBack('/provider/vendor-dashboard')}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.simpleTitle}>Inbox</Text>
        <RoleSwitcher />
      </View>

      <ScrollView
        style={s.container}
        contentContainerStyle={{ padding: Spacing.m, paddingBottom: Spacing.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {INBOX.length === 0 ? (
          <View style={s.emptyState}>
            <Icon name="chatbubbles" size={48} color={Colors.textMuted} />
            <Text style={s.emptyTitle}>No messages yet</Text>
            <Text style={s.emptySubtitle}>Buyer inquiries will appear here</Text>
          </View>
        ) : (
          INBOX.map((msg) => (
            <TouchableOpacity
              key={msg.id}
              style={s.msgCard}
              onPress={() => setSelectedMsg(msg)}
              activeOpacity={0.7}
            >
              <View style={[s.msgDot, !msg.read && s.msgDotUnread]} />
              <View style={s.msgContent}>
                <View style={s.msgTop}>
                  <Text style={s.msgBuyer}>{msg.buyer}</Text>
                  <Text style={s.msgTime}>{msg.time}</Text>
                </View>
                <Text style={s.msgListing}>Re: {msg.listing}</Text>
                <Text style={s.msgText} numberOfLines={2}>
                  {msg.message}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <Modal visible={!!selectedMsg} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            {selectedMsg && (
              <>
                <View style={s.modalHeader}>
                  <TouchableOpacity onPress={() => setSelectedMsg(null)} activeOpacity={0.7}>
                    <Icon name="close" size={24} color={Colors.textPrimary} />
                  </TouchableOpacity>
                  <View>
                    <Text style={s.modalTitle}>{selectedMsg.buyer}</Text>
                    <Text style={s.modalSubtitle}>{selectedMsg.phone}</Text>
                  </View>
                  <View style={{ width: 24 }} />
                </View>
                <View style={s.modalBody}>
                  <View style={s.msgDetailCard}>
                    <View style={[s.typeBadge, { backgroundColor: vendorColor }]}>
                      <Text style={[s.typeBadgeText, { color: Colors.white }]}>
                        {selectedMsg.listing}
                      </Text>
                    </View>
                    <Text style={s.msgDetailText}>{selectedMsg.message}</Text>
                    <Text style={s.msgDetailTime}>{selectedMsg.time}</Text>
                  </View>
                  <View style={s.msgActions}>
                    <Button
                      title="Reply via Chat"
                      variant="primary"
                      fullWidth={false}
                      onPress={() => {
                        const buyer = selectedMsg.buyer;
                        setSelectedMsg(null);
                        router.push({ pathname: '/messages', params: { contact: buyer } });
                      }}
                    />
                    <Button
                      title="Call Buyer"
                      variant="outline"
                      fullWidth={false}
                      onPress={() => {
                        Linking.openURL(`tel:${selectedMsg.phone.replace(/\s/g, '')}`);
                      }}
                    />
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

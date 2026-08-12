import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { Toast } from '../../../src/components/Toast';
import { useApp } from '../../../src/store/AppContext';
import { OwnerHeader, toneBg, toneIcon, toneColor, s } from './_shared';

export default function OwnerInventoryScreen() {
  const { stocks, restockItem, rtEvents } = useApp();
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <OwnerHeader title="Inventory" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.dispatchCard}>
          <View style={s.feedHead}>
            <Text style={s.sectionTitle}>Stock Ledger</Text>
            <Text style={s.feedHeadSub}>
              {stocks.filter((st) => st.qty > 0 && st.qty <= st.min).length} low
            </Text>
          </View>
          <Text style={s.stockHint}>
            Checkout auto-decrements stock and publishes a real-time event.
          </Text>
          {stocks.map((st) => {
            const low = st.qty > 0 && st.qty <= st.min;
            const out = st.qty === 0;
            return (
              <View key={st.id} style={s.dispatchRow}>
                <View style={s.stockIconWrap}>
                  <Icon
                    name={
                      st.category === 'Produce'
                        ? 'nutrition'
                        : st.category === 'Beverages'
                          ? 'beer'
                          : st.category === 'Electronics'
                            ? 'phone-portrait'
                            : st.category === 'Beauty'
                              ? 'color-palette'
                              : 'cube'
                    }
                    size={16}
                    color={out ? Colors.error : low ? Colors.warning : Colors.success}
                  />
                </View>
                <View style={s.dispatchInfo}>
                  <Text style={s.dispatchTitle}>
                    {st.name}
                    {out ? ' · Out of stock' : low ? ' · Low' : ''}
                  </Text>
                  <Text style={s.dispatchSubtitle}>
                    {st.qty} {st.unit} · min {st.min} · ${st.priceUsd.toFixed(2)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[s.payBtn, (out || low) && s.restockBtnWarn]}
                  onPress={() => {
                    restockItem(st.id, 10);
                    showToast(`${st.name} restocked +10`, 'success');
                  }}
                >
                  <Text style={s.payBtnText}>Restock +10</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        <View style={s.dispatchCard}>
          <View style={s.feedHead}>
            <Text style={s.sectionTitle}>Live Event Feed</Text>
            <Text style={s.feedHeadSub}>WebSocket-flavored</Text>
          </View>
          {rtEvents.length === 0 ? (
            <Text style={s.stockHint}>
              Events appear here in real time as orders, payments, dispatches and safety alerts
              fire.
            </Text>
          ) : (
            rtEvents.slice(0, 6).map((ev) => (
              <View key={ev.id} style={s.dispatchRow}>
                <View style={[s.feedIcon, { backgroundColor: toneBg(ev.tone) }]}>
                  <Icon name={toneIcon(ev.tone)} size={14} color={toneColor(ev.tone)} />
                </View>
                <View style={s.dispatchInfo}>
                  <Text style={s.dispatchTitle} numberOfLines={1}>
                    {ev.title}
                  </Text>
                  {ev.detail ? (
                    <Text style={s.dispatchSubtitle} numberOfLines={1}>
                      {ev.detail}
                    </Text>
                  ) : null}
                </View>
                <Text style={s.feedTime}>
                  {new Date(ev.at).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

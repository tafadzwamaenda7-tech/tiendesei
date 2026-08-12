import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { Toast } from '../../../src/components/Toast';
import { useApp, UCPMerchant } from '../../../src/store/AppContext';
import { UcpHeader, MerchantModal, merchantTypeColor, s } from './_shared';

export default function UcpOverviewScreen() {
  const { ucpMerchants, ucpSyncErrors, ucpGmvUsd, runUcpSync } = useApp();
  const [selectedMerchant, setSelectedMerchant] = useState<UCPMerchant | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const handleSync = () => {
    runUcpSync();
    showToast(`${ucpMerchants.length} merchants synced`, 'success');
  };

  const totalOrders = ucpMerchants.reduce((sum, m) => sum + m.totalOrders, 0);
  const activeMerchants = ucpMerchants.filter((m) => m.status === 'active').length;
  const errorCount = ucpSyncErrors.length;
  const avgRating =
    ucpMerchants.length > 0
      ? (ucpMerchants.reduce((sum, m) => sum + m.rating, 0) / ucpMerchants.length).toFixed(1)
      : '0.0';
  const gmvLabel = `$${Math.round(ucpGmvUsd / 1000)}K`;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <UcpHeader title="UCP Dashboard" onSync={handleSync} />

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statValue}>{ucpMerchants.length}</Text>
          <Text style={s.statLabel}>Merchants</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.success }]}>{activeMerchants}</Text>
          <Text style={s.statLabel}>Active</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>
            {ucpMerchants.reduce((sum, m) => sum + m.catalogItems, 0).toLocaleString()}
          </Text>
          <Text style={s.statLabel}>Products</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: errorCount > 0 ? Colors.error : Colors.success }]}>
            {errorCount}
          </Text>
          <Text style={s.statLabel}>Errors</Text>
        </View>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.insightCard}>
          <Text style={s.insightTitle}>Platform Health</Text>
          <View style={s.insightRow}>
            <View style={s.insightItem}>
              <Text style={s.insightValue}>{totalOrders.toLocaleString()}</Text>
              <Text style={s.insightLabel}>Total Orders</Text>
            </View>
            <View style={s.insightItem}>
              <Text style={s.insightValue}>{gmvLabel}</Text>
              <Text style={s.insightLabel}>GMV</Text>
            </View>
            <View style={s.insightItem}>
              <Text style={s.insightValue}>{avgRating}</Text>
              <Text style={s.insightLabel}>Avg Rating</Text>
            </View>
          </View>
        </View>

        <View style={s.insightCard}>
          <Text style={s.insightTitle}>Sync Status</Text>
          {ucpSyncErrors.length > 0 ? (
            ucpSyncErrors.map((err, i) => (
              <View key={i} style={s.errorRow}>
                <View style={s.errorDot} />
                <View style={s.errorInfo}>
                  <Text style={s.errorMerchant}>{err.name}</Text>
                  <Text style={s.errorDesc}>{err.error}</Text>
                </View>
                <Text style={s.errorTime}>{err.time}</Text>
              </View>
            ))
          ) : (
            <View style={s.allGood}>
              <Icon name="checkmark-circle" size={18} color={Colors.success} />
              <Text style={s.allGoodText}>All merchants synced</Text>
            </View>
          )}
        </View>

        <View style={s.merchantList}>
          <Text style={s.listTitle}>Connected Merchants</Text>
          {ucpMerchants.map((m) => {
            const { bg, fg } = merchantTypeColor(m);
            return (
              <TouchableOpacity
                key={m.id}
                style={s.merchantRow}
                activeOpacity={0.7}
                onPress={() => setSelectedMerchant(m)}
              >
                <View style={[s.merchantIcon, { backgroundColor: bg }]}>
                  <Icon name="storefront" size={18} color={fg} />
                </View>
                <View style={s.merchantInfo}>
                  <Text style={s.merchantName}>{m.name}</Text>
                  <Text style={s.merchantMeta}>
                    {m.catalogItems} items · {m.totalOrders} orders
                  </Text>
                </View>
                <View
                  style={[
                    s.merchantStatus,
                    {
                      backgroundColor:
                        m.status === 'active'
                          ? Colors.successLight
                          : m.status === 'paused'
                            ? SemanticColors.eatLight
                            : Colors.errorLight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.merchantStatusText,
                      {
                        color:
                          m.status === 'active'
                            ? Colors.success
                            : m.status === 'paused'
                              ? SemanticColors.eat
                              : Colors.error,
                      },
                    ]}
                  >
                    {m.status}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <MerchantModal merchant={selectedMerchant} onClose={() => setSelectedMerchant(null)} />
    </SafeAreaView>
  );
}

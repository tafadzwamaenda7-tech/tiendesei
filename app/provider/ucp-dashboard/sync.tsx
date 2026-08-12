import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { Toast } from '../../../src/components/Toast';
import { useApp } from '../../../src/store/AppContext';
import { UcpHeader, s } from './_shared';

export default function UcpSyncScreen() {
  const { ucpSyncErrors, ucpMerchants, runUcpSync } = useApp();
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const handleSync = (label: string) => {
    runUcpSync();
    showToast(`${label} — ${ucpMerchants.length} merchants synced`, 'success');
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <UcpHeader title="Sync" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.insightCard}>
          <Text style={s.insightTitle}>Sync Log</Text>
          {ucpSyncErrors.length === 0 ? (
            <View style={s.allGood}>
              <Icon name="checkmark-circle" size={18} color={Colors.success} />
              <Text style={s.allGoodText}>No recent sync errors</Text>
            </View>
          ) : (
            ucpSyncErrors.map((err, i) => (
              <View key={i} style={s.syncEntry}>
                <View style={s.syncEntryLeft}>
                  <Icon name="close-circle" size={18} color={Colors.error} />
                  <View style={s.syncEntryInfo}>
                    <Text style={s.syncEntryMerchant}>{err.name}</Text>
                    <Text style={s.syncEntryError}>{err.error}</Text>
                  </View>
                </View>
                <Text style={s.syncEntryTime}>{err.time}</Text>
              </View>
            ))
          )}
        </View>

        <View style={s.insightCard}>
          <Text style={s.insightTitle}>Manual Actions</Text>
          <TouchableOpacity style={s.actionBtn} onPress={() => handleSync('Sync complete')}>
            <Icon name="sync" size={16} color={SemanticColors.errands} />
            <Text style={s.actionBtnText}>Sync All Merchants</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.actionBtn}
            onPress={() => handleSync('Product feeds refreshed')}
          >
            <Icon name="refresh" size={16} color={SemanticColors.errands} />
            <Text style={s.actionBtnText}>Refresh Product Feeds</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.actionBtn}
            onPress={() => handleSync('Catalog report exported')}
          >
            <Icon name="download" size={16} color={SemanticColors.errands} />
            <Text style={s.actionBtnText}>Export Catalog Report</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
    </SafeAreaView>
  );
}

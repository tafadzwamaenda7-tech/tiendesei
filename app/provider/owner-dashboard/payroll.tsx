import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { Toast } from '../../../src/components/Toast';
import { useApp } from '../../../src/store/AppContext';
import { OwnerHeader, s } from './_shared';

export default function OwnerPayrollScreen() {
  const { ownerWallet, workerPayroll, fleetWorkers, payWorker, payAllWorkers } = useApp();
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const pendingPayroll = workerPayroll.filter((p) => p.status === 'pending');
  const pendingPayrollTotal = pendingPayroll.reduce((sum, p) => sum + p.amountUsd, 0);
  const workersAvailable = fleetWorkers.filter((w) => w.status === 'available').length;
  const workersOnTask = fleetWorkers.filter((w) => w.status === 'on_task').length;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <OwnerHeader title="Payroll" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.walletCard}>
          <View style={s.walletHeader}>
            <View>
              <Text style={s.revenueLabel}>Business Wallet</Text>
              <Text style={s.revenueVal}>${ownerWallet.usd.toFixed(2)}</Text>
            </View>
            <View style={s.walletIconWrap}>
              <Icon name="wallet" size={20} color={Colors.success} />
            </View>
          </View>
          <Text style={s.walletSubtext}>
            Released escrow settles here before worker payouts. You control disbursement.
          </Text>
        </View>

        <View style={s.payrollCard}>
          <View style={s.payrollHeader}>
            <Text style={s.sectionTitle}>Payroll</Text>
            <TouchableOpacity
              style={s.manageBtn}
              onPress={() => {
                if (pendingPayrollTotal > 0) {
                  payAllWorkers();
                  showToast(`Paid all workers · $${pendingPayrollTotal.toFixed(2)}`, 'success');
                } else {
                  showToast('All payouts settled', 'info');
                }
              }}
              activeOpacity={0.7}
            >
              <Text style={s.manageText}>
                {pendingPayrollTotal > 0
                  ? `Pay All · $${pendingPayrollTotal.toFixed(2)}`
                  : 'All Paid'}
              </Text>
            </TouchableOpacity>
          </View>
          {pendingPayroll.length === 0 ? (
            <View style={s.emptyState}>
              <Icon name="checkmark-circle" size={36} color={Colors.success} />
              <Text style={s.emptyText}>No pending payouts</Text>
            </View>
          ) : (
            pendingPayroll.map((p) => (
              <View key={p.id} style={s.payrollRow}>
                <View style={s.payrollInfo}>
                  <Text style={s.payrollName}>{p.workerName}</Text>
                  <Text style={s.payrollMeta}>
                    {p.role} · {p.period}
                  </Text>
                </View>
                <Text style={s.payrollAmount}>${p.amountUsd.toFixed(2)}</Text>
                <TouchableOpacity
                  style={s.payBtn}
                  onPress={() => {
                    payWorker(p.id);
                    showToast(`Paid ${p.workerName}`, 'success');
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={s.payBtnText}>Pay</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={s.workersCard}>
          <Text style={s.sectionTitle}>Workers</Text>
          <View style={s.workersRow}>
            <View style={s.workerStat}>
              <Text style={s.statVal}>{workersAvailable}</Text>
              <Text style={s.statLabel}>Available</Text>
            </View>
            <View style={s.workerStat}>
              <Text style={s.statVal}>{workersOnTask}</Text>
              <Text style={s.statLabel}>On Task</Text>
            </View>
            <View style={s.workerStat}>
              <Text style={s.statVal}>{fleetWorkers.length}</Text>
              <Text style={s.statLabel}>Total</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

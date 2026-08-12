import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Toast } from '../../../src/components/Toast';
import { useApp } from '../../../src/store/AppContext';
import { OwnerHeader, formatRelative, s } from './_shared';

export default function OwnerDispatchScreen() {
  const {
    errandsTasks,
    orderHistory,
    dispatchForRequest,
    hotSwap,
    dispatchLog,
    hotSwapLog,
    sosAlerts,
    triggerSos,
    resolveSos,
    goodwillCredits,
    autoCompensateDelay,
    avoidedRoads,
    toggleAvoidRoad,
  } = useApp();
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const dispatchableTasks = errandsTasks.filter(
    (t) => t.status === 'posted' || t.status === 'accepted'
  );
  const activeOrders = orderHistory.filter(
    (o) =>
      o.status === 'pending' ||
      o.status === 'processing' ||
      o.status === 'in_transit' ||
      o.status === 'out_for_delivery'
  );

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <OwnerHeader title="Dispatch" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.dispatchCard}>
          <Text style={s.sectionTitle}>Dispatch Center</Text>
          {dispatchableTasks.length === 0 && activeOrders.length === 0 ? (
            <Text style={s.dispatchEmpty}>
              No open errands or orders awaiting a driver right now.
            </Text>
          ) : (
            <>
              {dispatchableTasks.map((task) => (
                <View key={task.id} style={s.dispatchRow}>
                  <View style={s.dispatchInfo}>
                    <Text style={s.dispatchTitle}>
                      {task.title} · {task.location}
                    </Text>
                    <Text style={s.dispatchSubtitle}>
                      Posted · budget ${task.budget} · no tasker yet
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={s.dispatchBtn}
                    onPress={() => {
                      const result = dispatchForRequest(task.id, 'errands');
                      if (result?.candidate) {
                        showToast(
                          `${result.candidate.name} dispatched (score ${result.candidate.score} · ETA ${result.candidate.etaMinutes} min)`,
                          'success'
                        );
                      } else {
                        showToast('No tasker match available', 'error');
                      }
                    }}
                  >
                    <Text style={s.dispatchBtnText}>Dispatch</Text>
                  </TouchableOpacity>
                </View>
              ))}
              {activeOrders.map((order) => (
                <View key={order.id} style={s.dispatchRow}>
                  <View style={s.dispatchInfo}>
                    <Text style={s.dispatchTitle}>
                      Order {order.id.slice(0, 8).toUpperCase()} · {order.mode}
                    </Text>
                    <Text style={s.dispatchSubtitle}>
                      {order.provider ?? 'No driver'} · {order.status.replace(/_/g, ' ')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={s.dispatchBtn}
                    onPress={() => {
                      const result = hotSwap(order.id, order.mode, 'Owner-requested reassignment');
                      if (result?.candidate) {
                        showToast(
                          `Hot-swap → ${result.candidate.name} (ETA ${result.candidate.etaMinutes} min)`,
                          'success'
                        );
                      } else {
                        showToast('No replacement driver available', 'error');
                      }
                    }}
                  >
                    <Text style={s.dispatchBtnText}>Hot-Swap</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </>
          )}
          {(dispatchLog.length > 0 || hotSwapLog.length > 0) && (
            <View style={s.dispatchLogBox}>
              <Text style={s.dispatchLogTitle}>Recent dispatches</Text>
              {[...dispatchLog].slice(-3).map((d) => (
                <Text key={d.requestId + d.at} style={s.dispatchLogLine}>
                  {d.mode} → {d.candidate?.name ?? 'no match'}
                  {d.candidate ? ` · score ${d.candidate.score}` : ''}
                </Text>
              ))}
              {[...hotSwapLog].slice(-3).map((h) => (
                <Text key={h.id + h.at} style={s.dispatchLogLine}>
                  Hot-swap {h.mode}: {h.from} → {h.to} ({h.reason})
                </Text>
              ))}
            </View>
          )}
        </View>

        <View style={s.dispatchCard}>
          <Text style={s.sectionTitle}>Safety & Compensation</Text>
          <View style={s.dispatchRow}>
            <View style={s.dispatchInfo}>
              <Text style={s.dispatchTitle}>SOS alerts</Text>
              <Text style={s.dispatchSubtitle}>
                {sosAlerts.filter((a) => a.status === 'active').length} active · {sosAlerts.length}{' '}
                total · notified admin + guardian
              </Text>
            </View>
            <TouchableOpacity
              style={s.dispatchBtn}
              onPress={() => {
                const a = triggerSos('drill', 'Owner safety drill');
                showToast(`SOS raised (${a.id}) — admin + guardian notified`, 'success');
              }}
            >
              <Text style={s.dispatchBtnText}>Raise SOS</Text>
            </TouchableOpacity>
          </View>
          {sosAlerts.map((a) => (
            <View key={a.id} style={s.dispatchRow}>
              <View style={s.dispatchInfo}>
                <Text style={s.dispatchTitle}>
                  {a.scope} · {a.status}
                </Text>
                <Text style={s.dispatchSubtitle}>
                  {a.context} · {formatRelative(a.at)}
                </Text>
              </View>
              {a.status === 'active' && (
                <TouchableOpacity
                  style={s.payBtn}
                  onPress={() => {
                    resolveSos(a.id);
                    showToast('SOS resolved', 'info');
                  }}
                >
                  <Text style={s.payBtnText}>Resolve</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
          <View style={s.dispatchRow}>
            <View style={s.dispatchInfo}>
              <Text style={s.dispatchTitle}>Goodwill credits</Text>
              <Text style={s.dispatchSubtitle}>
                {goodwillCredits.length} issued · $
                {goodwillCredits.reduce((sum, c) => sum + c.amountUsd, 0).toFixed(2)}{' '}
                auto-compensated
              </Text>
            </View>
            <TouchableOpacity
              style={s.dispatchBtn}
              onPress={() => {
                const amt = autoCompensateDelay('ORD-DELAY', 'eat', 18);
                showToast(
                  amt > 0
                    ? `Goodwill $${amt.toFixed(2)} credited to customer`
                    : 'Under 10 min — no credit',
                  amt > 0 ? 'success' : 'info'
                );
              }}
            >
              <Text style={s.dispatchBtnText}>Test Delay</Text>
            </TouchableOpacity>
          </View>
          <View style={s.dispatchRow}>
            <View style={s.dispatchInfo}>
              <Text style={s.dispatchTitle}>Route Memory</Text>
              <Text style={s.dispatchSubtitle}>
                {avoidedRoads.length} roads flagged · tap Toggle to add Samora Machel Ave
              </Text>
            </View>
            <TouchableOpacity
              style={s.dispatchBtn}
              onPress={() => {
                toggleAvoidRoad('Samora Machel Ave');
                showToast(
                  avoidedRoads.includes('Samora Machel Ave')
                    ? 'Road unflagged — removed from Route Memory'
                    : 'Road flagged — avoided in future routing',
                  'info'
                );
              }}
            >
              <Text style={s.dispatchBtnText}>Toggle</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import Colors, { SemanticColors } from '../../../src/theme/colors';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { EAT_STAGE_SEQUENCE, EAT_STAGE_LABEL, nextEatStage } from '../../../src/services/eatEvents';
import type { EatStage } from '../../../src/services/eatEvents';
import type { WorkerPayrollEntry, OrderHistoryEntry } from '../../../src/store/AppContext';

const WORKER_NAME = 'Tinashe M.';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const INTENSITY_COLORS = [Colors.primaryMuted, Colors.primary, Colors.success];
const INTENSITY_LABELS = ['Lite', 'Mod', 'Busy', 'Peak'];

function stageOf(order: OrderHistoryEntry): EatStage {
  if (order.eatStage) return order.eatStage;
  if (order.status === 'out_for_delivery') return 'picked_up';
  if (order.status === 'in_transit') return 'ready';
  if (order.status === 'processing') return 'preparing';
  return 'placed';
}

export default function WorkerDashboard() {
  const safeBack = useSafeBack();
  const {
    user,
    attendance,
    clockIn,
    clockOut,
    workerPayroll,
    orderHistory,
    rideHistory,
    updateEatStage,
    acknowledgeDietary,
    pickQueue,
    pickBatches,
    completePickTask,
    completePickBatch,
    taskChecklists,
    toggleChecklistStep,
    guardianMode,
    toggleGuardianMode,
    performanceGrid,
    bumpWorkerActivity,
  } = useApp();
  const myPayroll = workerPayroll.filter((p) => p.workerName === WORKER_NAME);
  const pendingPayroll = myPayroll.filter((p) => p.status === 'pending');
  const paidPayroll = myPayroll.filter((p) => p.status === 'paid');
  const totalEarned = paidPayroll.reduce((sum, p) => sum + p.amountUsd, 0);
  const pendingTotal = pendingPayroll.reduce((sum, p) => sum + p.amountUsd, 0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const myEntries = attendance.filter((a) => a.workerId === user.id);
  const todayKey = (() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
  })();
  const todayEntry = myEntries.find((a) => a.date === todayKey && !a.clockOutAt) ?? null;
  const todayHours = myEntries
    .filter((a) => a.date === todayKey && a.hours)
    .reduce((sum, a) => sum + (a.hours ?? 0), 0);
  const weekHours = (() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    start.setHours(0, 0, 0, 0);
    return myEntries
      .filter((a) => a.hours && new Date(a.clockInAt).getTime() >= start.getTime())
      .reduce((sum, a) => sum + (a.hours ?? 0), 0);
  })();
  const elapsedMins = todayEntry
    ? Math.max(0, Math.floor((Date.now() - new Date(todayEntry.clockInAt).getTime()) / 60000))
    : 0;
  const elapsedLabel = `${Math.floor(elapsedMins / 60)}h ${elapsedMins % 60}m`;
  const isClockedIn = !!todayEntry;

  const eatOrders = orderHistory.filter(
    (o) =>
      o.mode === 'eat' &&
      o.status !== 'completed' &&
      o.status !== 'canceled' &&
      o.status !== 'disputed'
  );
  const tripsDone = rideHistory.filter((r) => r.status === 'completed').length;

  const handleClockToggle = () => {
    if (isClockedIn) {
      clockOut();
    } else {
      clockIn();
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <ScrollView
          style={s.container}
          contentContainerStyle={s.content}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonLoader height={160} borderRadius={16} style={{ marginBottom: Spacing.m }} />
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader width="40%" height={18} style={{ marginBottom: Spacing.s }} />
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerRow}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
            <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Worker Dashboard</Text>
          <RoleSwitcher />
        </View>

        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statVal}>${totalEarned.toFixed(2)}</Text>
            <Text style={s.statLabel}>Earned</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>{pendingPayroll.length}</Text>
            <Text style={s.statLabel}>Pending Payouts</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>${pendingTotal.toFixed(0)}</Text>
            <Text style={s.statLabel}>Awaiting</Text>
          </View>
        </View>

        <View style={[s.clockCard, isClockedIn ? s.clockCardActive : s.clockCardIdle]}>
          <View style={s.clockRow}>
            <View style={s.clockIconWrap}>
              <Icon
                name={isClockedIn ? 'timer' : 'time-outline'}
                size={24}
                color={isClockedIn ? Colors.success : Colors.textMuted}
              />
            </View>
            <View style={s.clockInfo}>
              <Text style={s.clockStatus}>{isClockedIn ? 'Clocked In' : 'Clocked Out'}</Text>
              <Text style={s.clockSubtext}>
                {isClockedIn
                  ? `Shift in progress · ${elapsedLabel}`
                  : 'Clock in to start tracking your shift'}
              </Text>
            </View>
            <TouchableOpacity
              style={[s.clockBtn, isClockedIn ? s.clockBtnOut : s.clockBtnIn]}
              onPress={handleClockToggle}
              activeOpacity={0.75}
            >
              <Text style={s.clockBtnText}>{isClockedIn ? 'Clock Out' : 'Clock In'}</Text>
            </TouchableOpacity>
          </View>
          <View style={s.clockHoursRow}>
            <View style={s.clockHoursItem}>
              <Text style={s.clockHoursVal}>{todayHours.toFixed(1)}h</Text>
              <Text style={s.clockHoursLabel}>Today</Text>
            </View>
            <View style={s.clockDivider} />
            <View style={s.clockHoursItem}>
              <Text style={s.clockHoursVal}>{weekHours.toFixed(1)}h</Text>
              <Text style={s.clockHoursLabel}>This Week</Text>
            </View>
          </View>
        </View>

        {/* ── SHIFT SUMMARY + FAST ACTIONS ── */}
        <View style={s.shiftCard}>
          <View style={s.shiftHeader}>
            <View style={s.shiftIconWrap}>
              <Icon name="calendar" size={20} color={Colors.primary} />
            </View>
            <View style={s.shiftInfo}>
              <Text style={s.shiftTitle}>Shift Summary</Text>
              <Text style={s.shiftSubtitle}>
                {isClockedIn ? 'On duty' : 'Off duty'} · {weekHours.toFixed(1)}h this week
              </Text>
            </View>
          </View>
          <View style={s.shiftStatsRow}>
            <View style={s.shiftStat}>
              <Text style={s.shiftStatVal}>{todayHours.toFixed(1)}h</Text>
              <Text style={s.shiftStatLabel}>Today</Text>
            </View>
            <View style={s.shiftStat}>
              <Text style={s.shiftStatVal}>{tripsDone}</Text>
              <Text style={s.shiftStatLabel}>Trips</Text>
            </View>
            <View style={s.shiftStat}>
              <Text style={s.shiftStatVal}>${totalEarned.toFixed(0)}</Text>
              <Text style={s.shiftStatLabel}>Earned</Text>
            </View>
          </View>
          <View style={s.fastRow}>
            <TouchableOpacity style={s.fastBtn} onPress={handleClockToggle}>
              <Icon name={isClockedIn ? 'log-out' : 'log-in'} size={14} color={Colors.primary} />
              <Text style={s.fastBtnText}>{isClockedIn ? 'End Shift' : 'Start Shift'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.fastBtn}
              onPress={() => bumpWorkerActivity(new Date().getHours())}
            >
              <Icon name="add" size={14} color={Colors.primary} />
              <Text style={s.fastBtnText}>Log Activity</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.fastBtn}
              onPress={() =>
                Alert.alert(
                  'Availability',
                  'Your next availability window (Sun–Wed, 6am–6pm) was saved.'
                )
              }
            >
              <Icon name="time" size={14} color={Colors.primary} />
              <Text style={s.fastBtnText}>Availability</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── KITCHEN PREP STATUS BAR ── */}
        <Text style={s.sectionTitle}>Kitchen Prep Status</Text>
        {eatOrders.length === 0 ? (
          <View style={[s.jobCard, s.emptyState]}>
            <Icon name="restaurant" size={48} color={Colors.textTertiary} />
            <Text style={s.emptyTitle}>No Live Food Orders</Text>
            <Text style={s.emptySubtitle}>Kitchen prep will appear here as orders come in.</Text>
          </View>
        ) : (
          eatOrders.map((order) => {
            const stage = stageOf(order);
            const stageIdx = EAT_STAGE_SEQUENCE.indexOf(stage);
            const pct = Math.round(((stageIdx + 1) / EAT_STAGE_SEQUENCE.length) * 100);
            const next = nextEatStage(stage);
            return (
              <View key={order.id} style={s.prepCard}>
                <View style={s.prepTop}>
                  <View style={s.prepInfo}>
                    <Text style={s.prepTitle}>{order.title}</Text>
                    <Text style={s.prepMeta}>Order {order.id}</Text>
                  </View>
                  <Text style={[s.prepStage, { color: SemanticColors.eat }]}>
                    {EAT_STAGE_LABEL[stage]}
                  </Text>
                </View>
                <View style={s.prepBarWrap}>
                  <View
                    style={[
                      s.prepBarFill,
                      { width: `${pct}%`, backgroundColor: SemanticColors.eat },
                    ]}
                  />
                </View>
                <View style={s.prepDots}>
                  {EAT_STAGE_SEQUENCE.slice(0, 5).map((st, i) => (
                    <View
                      key={st}
                      style={[s.prepDot, i <= stageIdx && { backgroundColor: SemanticColors.eat }]}
                    />
                  ))}
                </View>
                {order.dietaryAcknowledged !== true && (
                  <View style={s.dietAlert}>
                    <Icon name="warning" size={13} color={Colors.error} />
                    <Text style={s.dietAlertText}>Dietary flag — confirm details before prep</Text>
                    <TouchableOpacity onPress={() => acknowledgeDietary(order.id, true)}>
                      <Text style={s.dietOk}>OK</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {next && (
                  <TouchableOpacity
                    style={s.prepAdvance}
                    onPress={() => updateEatStage(order.id, next)}
                  >
                    <Text style={s.prepAdvanceText}>Advance → {EAT_STAGE_LABEL[next]}</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}

        {/* ── PICK QUEUE + BATCH PICKING ── */}
        <Text style={s.sectionTitle}>Pick Queue · Batch Picking</Text>
        {pickBatches.map((batch) => {
          const items = pickQueue.filter((t) => t.batchId === batch.id);
          const doneCount = items.filter((i) => i.done).length;
          return (
            <View key={batch.id} style={s.batchCard}>
              <View style={s.batchTop}>
                <View style={s.batchInfo}>
                  <Text style={s.batchLabel}>{batch.label}</Text>
                  <Text style={s.batchMeta}>
                    {doneCount}/{items.length} picked · saves ${batch.savingsUsd.toFixed(2)}
                  </Text>
                </View>
                {batch.done ? (
                  <Text style={[s.batchDone, { color: Colors.success }]}>Complete</Text>
                ) : (
                  <TouchableOpacity
                    style={s.batchFinish}
                    onPress={() => completePickBatch(batch.id)}
                  >
                    <Text style={s.batchFinishText}>Finish Batch</Text>
                  </TouchableOpacity>
                )}
              </View>
              {items.map((task) => (
                <TouchableOpacity
                  key={task.id}
                  style={s.pickRow}
                  disabled={task.done}
                  onPress={() => completePickTask(task.id)}
                  activeOpacity={0.8}
                >
                  <View style={[s.pickCheck, task.done && { backgroundColor: Colors.success }]}>
                    {task.done && <Icon name="checkmark" size={11} color={Colors.white} />}
                  </View>
                  <Text style={[s.pickName, task.done && s.pickNameDone]}>
                    {task.itemName} ×{task.qty}
                  </Text>
                  <Text style={s.pickAisle}>Aisle {task.aisle}</Text>
                </TouchableOpacity>
              ))}
            </View>
          );
        })}

        {/* ── TASKER CHECKLIST SYNC + GUARDIAN MODE ── */}
        <Text style={s.sectionTitle}>Tasker Checklist Sync</Text>
        {Object.entries(taskChecklists).map(([taskId, list]) => {
          const doneSteps = list.steps.filter((st) => st.done).length;
          return (
            <View key={taskId} style={s.checklistCard}>
              <View style={s.checklistTop}>
                <Text style={s.checklistTitle}>{taskId} · Deep house cleaning</Text>
                <Text style={s.checklistMeta}>
                  {doneSteps}/{list.steps.length} steps synced
                </Text>
              </View>
              {list.steps.map((step, i) => (
                <TouchableOpacity
                  key={step.label}
                  style={s.checkRow}
                  onPress={() => toggleChecklistStep(taskId, i)}
                  activeOpacity={0.8}
                >
                  <View style={[s.pickCheck, step.done && { backgroundColor: Colors.success }]}>
                    {step.done && <Icon name="checkmark" size={11} color={Colors.white} />}
                  </View>
                  <Text style={[s.checkLabel, step.done && s.pickNameDone]}>{step.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
        <View style={s.guardianCard}>
          <View style={s.guardianIconWrap}>
            <Icon
              name={guardianMode.active ? 'shield-checkmark' : 'shield-outline'}
              size={18}
              color={guardianMode.active ? Colors.success : Colors.textTertiary}
            />
          </View>
          <View style={s.guardianInfo}>
            <Text style={s.guardianTitle}>Guardian Mode</Text>
            <Text style={s.guardianSub}>
              {guardianMode.active
                ? `Syncing task progress to ${guardianMode.contact}`
                : 'Share task progress with your guardian'}
            </Text>
          </View>
          <TouchableOpacity
            style={[s.guardianToggle, guardianMode.active && s.guardianToggleOn]}
            onPress={toggleGuardianMode}
          >
            <Text style={[s.guardianToggleText, guardianMode.active && { color: Colors.white }]}>
              {guardianMode.active ? 'On' : 'Off'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── WORKER PERFORMANCE HEATMAP ── */}
        <Text style={s.sectionTitle}>Performance Heatmap</Text>
        <View style={s.heatCard}>
          <View style={s.heatHeader}>
            <Text style={s.heatTitle}>This week · 6am–11pm grid</Text>
            <View style={s.heatLegend}>
              {INTENSITY_COLORS.map((c, i) => (
                <View key={i} style={s.heatLegendItem}>
                  <View style={[s.heatLegendDot, { backgroundColor: c }]} />
                  <Text style={s.heatLegendText}>{INTENSITY_LABELS[i + 1]}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={s.heatBody}>
            {DAY_LABELS.map((dayLabel, day) => (
              <View key={day} style={s.heatDay}>
                <Text style={s.heatDayLabel}>{dayLabel}</Text>
                <View style={s.heatCol}>
                  {Array.from({ length: 18 }, (_, h) => h + 6).map((hour) => {
                    const cell = performanceGrid.find((c) => c.day === day && c.hour === hour);
                    const intensity = cell?.intensity ?? 0;
                    return (
                      <View
                        key={hour}
                        style={[
                          s.heatCell,
                          {
                            backgroundColor:
                              intensity === 0
                                ? Colors.borderLight
                                : INTENSITY_COLORS[intensity - 1],
                          },
                        ]}
                      />
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
          <TouchableOpacity
            style={s.heatRecord}
            onPress={() => bumpWorkerActivity(new Date().getHours())}
          >
            <Icon name="add" size={13} color={Colors.white} />
            <Text style={s.heatRecordText}>Record current hour</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.sectionTitle}>Pending Payroll</Text>
        {pendingPayroll.length === 0 ? (
          <View style={[s.jobCard, s.emptyState]}>
            <Icon name="wallet-outline" size={48} color={Colors.textTertiary} />
            <Text style={s.emptyTitle}>No Pending Payouts</Text>
            <Text style={s.emptySubtitle}>
              Your owner will pay you once your completed trips are settled.
            </Text>
          </View>
        ) : (
          pendingPayroll.map((pay: WorkerPayrollEntry) => (
            <View key={pay.id} style={s.jobCard}>
              <View style={s.jobTop}>
                <View style={s.jobInfo}>
                  <Text style={s.jobTitle}>${pay.amountUsd.toFixed(2)}</Text>
                  <Text style={s.jobEmployer}>
                    {pay.period} · {pay.role}
                  </Text>
                </View>
                <View style={[s.urgencyBadge, { backgroundColor: '#FEF3C7' }]}>
                  <Text style={[s.urgencyText, { color: '#B45309' }]}>Awaiting payout</Text>
                </View>
              </View>
              <View style={s.jobMeta}>
                <View style={s.jobMetaItem}>
                  <Icon name="time" size={12} color={Colors.textTertiary} />
                  <Text style={s.jobMetaText}>Released to owner wallet</Text>
                </View>
              </View>
            </View>
          ))
        )}

        <Text style={s.sectionTitle}>Recent Payouts</Text>
        {paidPayroll.length === 0 ? (
          <View style={[s.jobCard, s.emptyState]}>
            <Icon name="receipt-outline" size={48} color={Colors.textTertiary} />
            <Text style={s.emptyTitle}>No Payouts Yet</Text>
            <Text style={s.emptySubtitle}>Completed trips will appear here once paid.</Text>
          </View>
        ) : (
          paidPayroll.map((pay: WorkerPayrollEntry) => (
            <View key={pay.id} style={s.appCard}>
              <View>
                <Text style={s.appJob}>${pay.amountUsd.toFixed(2)}</Text>
                <Text style={s.appEmployer}>{pay.period}</Text>
              </View>
              <View style={s.appRight}>
                <Text style={[s.appStatus, { color: Colors.success }]}>Paid</Text>
                <Text style={s.appDate}>
                  {pay.paidAt ? new Date(pay.paidAt).toLocaleDateString() : ''}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  content: { padding: Spacing.m, paddingBottom: Spacing.xxxl + 60 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.l,
    paddingTop: Spacing.s,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.l },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    ...Shadow.xs,
  },
  statVal: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  statLabel: { fontSize: 11, color: Colors.textTertiary, marginTop: 2, textAlign: 'center' },
  clockCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    borderWidth: 1,
    ...Shadow.xs,
  },
  clockCardActive: { borderColor: Colors.success },
  clockCardIdle: { borderColor: Colors.borderLight },
  clockRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  clockIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clockInfo: { flex: 1 },
  clockStatus: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  clockSubtext: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  clockBtn: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    minHeight: 40,
    justifyContent: 'center',
  },
  clockBtnIn: { backgroundColor: Colors.success },
  clockBtnOut: { backgroundColor: Colors.surfaceSecondary },
  clockBtnText: { fontSize: 13, fontWeight: '700', color: Colors.white },
  clockHoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  clockHoursItem: { flex: 1, alignItems: 'center' },
  clockHoursVal: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  clockHoursLabel: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  clockDivider: { width: 1, height: 28, backgroundColor: Colors.borderLight },
  shiftCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    ...Shadow.xs,
  },
  shiftHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  shiftIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shiftInfo: { flex: 1 },
  shiftTitle: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  shiftSubtitle: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  shiftStatsRow: {
    flexDirection: 'row',
    marginTop: Spacing.m,
    paddingTop: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  shiftStat: { flex: 1, alignItems: 'center' },
  shiftStatVal: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  shiftStatLabel: { fontSize: 11, color: Colors.textTertiary, marginTop: 2 },
  fastRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.m },
  fastBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
  },
  fastBtnText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  prepCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  prepTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  prepInfo: { flex: 1 },
  prepTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  prepMeta: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  prepStage: { fontSize: 12, fontWeight: '700' },
  prepBarWrap: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.borderLight,
    overflow: 'hidden',
  },
  prepBarFill: { height: 6, borderRadius: 3 },
  prepDots: { flexDirection: 'row', gap: 4, marginTop: Spacing.s },
  prepDot: { width: 14, height: 4, borderRadius: 2, backgroundColor: Colors.border },
  dietAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.s,
    padding: Spacing.s,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.errorLight,
  },
  dietAlertText: { flex: 1, fontSize: 11, fontWeight: '600', color: Colors.error },
  dietOk: { fontSize: 12, fontWeight: '700', color: Colors.error },
  prepAdvance: {
    marginTop: Spacing.s,
    alignItems: 'center',
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
  },
  prepAdvanceText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  batchCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  batchTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  batchInfo: { flex: 1 },
  batchLabel: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  batchMeta: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  batchFinish: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.success,
  },
  batchFinishText: { fontSize: 11, fontWeight: '700', color: Colors.white },
  batchDone: { fontSize: 12, fontWeight: '700' },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  pickCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickName: { flex: 1, fontSize: 13, fontWeight: '500', color: Colors.textPrimary },
  pickNameDone: { textDecorationLine: 'line-through', color: Colors.textTertiary },
  pickAisle: { fontSize: 11, color: Colors.textTertiary },
  checklistCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  checklistTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.s,
  },
  checklistTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  checklistMeta: { fontSize: 11, color: Colors.textTertiary },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  checkLabel: { flex: 1, fontSize: 13, color: Colors.textPrimary },
  guardianCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadow.xs,
  },
  guardianIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardianInfo: { flex: 1 },
  guardianTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  guardianSub: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  guardianToggle: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  guardianToggleOn: { backgroundColor: Colors.success },
  guardianToggleText: { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  heatCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.l,
    ...Shadow.xs,
  },
  heatHeader: { marginBottom: Spacing.s },
  heatTitle: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  heatLegend: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.s },
  heatLegendItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  heatLegendDot: { width: 10, height: 10, borderRadius: 3 },
  heatLegendText: { fontSize: 10, color: Colors.textTertiary },
  heatBody: { flexDirection: 'row', gap: 4 },
  heatDay: { flex: 1, alignItems: 'center' },
  heatDayLabel: { fontSize: 10, fontWeight: '700', color: Colors.textSecondary, marginBottom: 3 },
  heatCol: { gap: 2 },
  heatCell: { width: '100%', height: 9, borderRadius: 2 },
  heatRecord: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
    marginTop: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primary,
  },
  heatRecordText: { fontSize: 12, fontWeight: '700', color: Colors.white },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
    marginTop: Spacing.s,
  },
  jobCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  jobTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.s,
  },
  jobInfo: { flex: 1 },
  jobTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  jobEmployer: { fontSize: 12, color: Colors.textTertiary, marginTop: 1 },
  urgencyBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  urgencyText: { fontSize: 10, fontWeight: '700' },
  jobMeta: { flexDirection: 'row', gap: 12 },
  jobMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  jobMetaText: { fontSize: 11, color: Colors.textTertiary },
  appCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  appJob: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  appEmployer: { fontSize: 11, color: Colors.textTertiary, marginTop: 1 },
  appRight: { alignItems: 'flex-end' },
  appStatus: { fontSize: 12, fontWeight: '700' },
  appDate: { fontSize: 10, color: Colors.textTertiary, marginTop: 1 },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xl },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, marginTop: Spacing.m },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});

import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import Colors, { SemanticColors } from '../../../src/theme/colors';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import type { ErrandTask, TaskStatus } from '../../../src/types';

const ACTIVE_STATUSES: TaskStatus[] = ['accepted', 'en_route', 'checked_in', 'in_progress'];

const TASK_PROGRESS: Record<TaskStatus, number> = {
  posted: 0,
  accepted: 20,
  en_route: 40,
  checked_in: 60,
  in_progress: 80,
  completed: 100,
  cancelled: 0,
};

const NEXT_STATUS: Partial<Record<TaskStatus, TaskStatus>> = {
  accepted: 'en_route',
  en_route: 'checked_in',
  checked_in: 'in_progress',
  in_progress: 'completed',
};

const TASKER_ID = 'tsk_001';

export default function TaskerDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user, errandsTasks, errandsHistory, updateErrandsTask, acceptErrandsTask } = useApp();
  const [loading, setLoading] = useState(true);

  const activeTasks = errandsTasks.filter((t) => ACTIVE_STATUSES.includes(t.status));
  const availableTasks = errandsTasks.filter((t) => t.status === 'posted');

  const historyRows = (() => {
    const rows: Record<string, { tasks: number; amount: number }> = {};
    errandsHistory
      .filter((h) => h.status === 'completed')
      .forEach((h) => {
        const key = h.date;
        rows[key] = rows[key] || { tasks: 0, amount: 0 };
        rows[key].tasks += 1;
        rows[key].amount += h.amount * 0.9;
      });
    errandsTasks
      .filter((t) => t.status === 'completed')
      .forEach((t) => {
        const d = new Date(t.completedAt ?? t.updatedAt);
        const key =
          d.toLocaleDateString('en-US') === new Date().toLocaleDateString('en-US')
            ? 'Today'
            : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        rows[key] = rows[key] || { tasks: 0, amount: 0 };
        rows[key].tasks += 1;
        rows[key].amount += t.estimate * 0.9;
      });
    return Object.entries(rows)
      .map(([date, v]) => ({ date, ...v }))
      .slice(0, 3);
  })();

  const totalEarnings = historyRows.reduce((sum, r) => sum + r.amount, 0);

  const ratings = errandsHistory.filter((h) => h.taskerRating).map((h) => h.taskerRating as number);
  const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleUpdateTaskStatus = (taskId: string) => {
    const task = activeTasks.find((t) => t.id === taskId);
    if (!task || task.status === 'completed') return;
    const next = NEXT_STATUS[task.status] ?? 'completed';
    updateErrandsTask(taskId, { status: next });
  };

  const handleAcceptTask = (task: ErrandTask) => {
    acceptErrandsTask(task.id, TASKER_ID, 'Sarah T.', 4.9);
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
          <SkeletonLoader
            width="40%"
            height={18}
            style={{ marginBottom: Spacing.s, marginTop: Spacing.m }}
          />
          {[1, 2].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <ScrollView
        style={s.container}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.headerCard}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
              <Icon name="chevron-back" size={20} color={Colors.textInverse} />
            </TouchableOpacity>
            <View style={s.headerTextWrap}>
              <Text style={s.greeting}>{getGreeting()}</Text>
              <Text style={s.providerName}>{user.name}</Text>
            </View>
            <RoleSwitcher />
            <TouchableOpacity
              onPress={() => router.push('/provider/tasker-dashboard/settings')}
              activeOpacity={0.7}
              style={s.settingsBtn}
            >
              <View style={s.settingsCircle}>
                <Icon name="settings" size={20} color={Colors.textInverse} />
              </View>
            </TouchableOpacity>
          </View>

          <View style={s.statsRow}>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.infoLight }]}>
                <Icon name="clipboard" size={18} color={Colors.info} />
              </View>
              <Text style={s.statAmount}>{activeTasks.length}</Text>
              <Text style={s.statLabel}>Active Tasks</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="cash" size={18} color={Colors.success} />
              </View>
              <Text style={s.statAmount}>${totalEarnings.toFixed(0)}</Text>
              <Text style={s.statLabel}>Total Earnings</Text>
            </View>
            <View style={s.statCard}>
              <View style={[s.statIconCircle, { backgroundColor: Colors.warningLight }]}>
                <Icon name="star" size={18} color={Colors.warning} />
              </View>
              <Text style={s.statAmount}>{avgRating.toFixed(1)}</Text>
              <Text style={s.statLabel}>Rating</Text>
            </View>
          </View>
        </View>

        {activeTasks.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionTitle}>Active Tasks</Text>
            {activeTasks.map((task) => (
              <View key={task.id} style={s.card}>
                <View style={[s.cardAccent, { backgroundColor: SemanticColors.errands }]} />
                <View style={s.activeTop}>
                  <View>
                    <Text style={s.activeTitle}>{task.title}</Text>
                    <Text style={s.activeClient}>Client: {task.location || 'Client'}</Text>
                  </View>
                  <View style={s.etaBadge}>
                    <Icon name="time" size={14} color={Colors.warning} />
                    <Text style={s.etaText}>{task.duration} hr</Text>
                  </View>
                </View>
                <View style={s.progressTrack}>
                  <View
                    style={[
                      s.progressFill,
                      {
                        width: `${TASK_PROGRESS[task.status] || 0}%` as any,
                        backgroundColor: SemanticColors.errands,
                      },
                    ]}
                  />
                </View>
                <View style={s.activeBottom}>
                  <Text style={s.progressLabel}>{TASK_PROGRESS[task.status] || 0}% Complete</Text>
                  <Button
                    title="Update Status"
                    variant="outline"
                    size="small"
                    fullWidth={false}
                    onPress={() => handleUpdateTaskStatus(task.id)}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={s.sectionTitle}>Nearby Tasks</Text>
            <TouchableOpacity
              onPress={() => router.push('/provider/tasker-dashboard/tasks' as any)}
            >
              <Text style={s.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {availableTasks.length === 0 ? (
            <View style={[s.card, s.emptyState]}>
              <Icon name="clipboard-outline" size={48} color={Colors.textTertiary} />
              <Text style={s.emptyTitle}>No Available Tasks</Text>
              <Text style={s.emptySubtitle}>
                Check back later for new task opportunities in your area.
              </Text>
            </View>
          ) : (
            availableTasks.map((task) => (
              <View key={task.id} style={s.card}>
                <View style={[s.cardAccent, { backgroundColor: SemanticColors.errands }]} />
                <View style={s.taskTop}>
                  <View>
                    <Text style={s.taskTitle}>{task.title}</Text>
                    <Text style={s.taskClient}>{task.location || 'Client'}</Text>
                  </View>
                  <StatusBadge status="posted" />
                </View>
                <View style={s.taskMeta}>
                  <View style={s.taskMetaItem}>
                    <Icon name="location" size={14} color={Colors.textTertiary} />
                    <Text style={s.taskMetaText}>{task.location || 'Location TBD'}</Text>
                  </View>
                  <View style={s.taskMetaItem}>
                    <Icon name="time" size={14} color={Colors.textTertiary} />
                    <Text style={s.taskMetaText}>{task.duration} hr</Text>
                  </View>
                </View>
                <View style={s.taskBottom}>
                  <Text style={s.taskEarnings}>${(task.budget || 0).toFixed(2)}</Text>
                  <Button
                    title="Accept"
                    variant="primary"
                    size="small"
                    fullWidth={false}
                    onPress={() => handleAcceptTask(task)}
                  />
                </View>
              </View>
            ))
          )}
        </View>

        <View style={s.section}>
          <Text style={s.sectionTitle}>Earnings History</Text>
          <View style={s.card}>
            {historyRows.length === 0 ? (
              <Text style={s.emptySubtitle}>No earnings yet — accept a task to get started</Text>
            ) : (
              historyRows.map((entry, i) => (
                <View
                  key={entry.date}
                  style={[s.historyRow, i < historyRows.length - 1 && s.historyRowBorder]}
                >
                  <View>
                    <Text style={s.historyDate}>{entry.date}</Text>
                    <Text style={s.historyTasks}>{entry.tasks} tasks completed</Text>
                  </View>
                  <Text style={s.historyAmount}>${entry.amount.toFixed(0)}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        <View style={s.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 100,
  },
  headerCard: {
    backgroundColor: SemanticColors.errands,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.xl,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
    marginHorizontal: Spacing.m,
    marginTop: Spacing.s,
    ...Shadow.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
    marginLeft: Spacing.s,
  },
  greeting: {
    ...Typography.subhead,
    color: Colors.textInverse,
    opacity: 0.7,
    marginBottom: Spacing.xxs,
  },
  providerName: {
    ...Typography.title1,
    color: Colors.textInverse,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.s,
    paddingHorizontal: Spacing.ml,
    marginTop: Spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.l,
    padding: Spacing.ms,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statAmount: {
    ...Typography.headline,
    color: Colors.textInverse,
  },
  statLabel: {
    ...Typography.caption1,
    color: Colors.textInverse,
    opacity: 0.7,
  },
  section: {
    marginTop: Spacing.l,
    paddingHorizontal: Spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.ms,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.ms,
  },
  seeAll: {
    ...Typography.footnote,
    color: SemanticColors.errands,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: BorderRadius.l,
    borderBottomLeftRadius: BorderRadius.l,
  },
  activeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  activeTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  activeClient: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  etaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
  },
  etaText: {
    ...Typography.caption1,
    color: Colors.warning,
    fontWeight: '600',
  },
  progressTrack: {
    height: 6,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  progressFill: {
    height: '100%' as any,
    borderRadius: BorderRadius.full,
  },
  activeBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: Spacing.ms,
  },
  progressLabel: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  taskTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  taskTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  taskClient: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  taskMeta: {
    flexDirection: 'row',
    gap: Spacing.m,
    marginBottom: Spacing.s,
    marginLeft: Spacing.ms,
  },
  taskMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
  },
  taskMetaText: {
    ...Typography.caption1,
    color: Colors.textSecondary,
  },
  taskBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: Spacing.ms,
  },
  taskEarnings: {
    ...Typography.headline,
    color: Colors.success,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
  },
  historyRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  historyDate: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  historyTasks: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  historyAmount: {
    ...Typography.headline,
    color: Colors.success,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl * 2,
  },
  emptyTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
    marginTop: Spacing.m,
    fontWeight: '600',
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.s,
    paddingHorizontal: Spacing.l,
  },
  bottomSpacer: {
    height: 100,
  },
});

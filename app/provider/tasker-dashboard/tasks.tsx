import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';

const TASK_TABS = ['Active', 'Completed', 'Cancelled'];

const TASKER_ID = 'tsk_001';

type TaskGroup = 'active' | 'completed' | 'cancelled';

function groupOf(status: string): TaskGroup {
  if (status === 'completed') return 'completed';
  if (status === 'cancelled') return 'cancelled';
  return 'active';
}

export default function TasksScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { errandsTasks } = useApp();
  const [activeTab, setActiveTab] = useState('Active');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={90} height={20} />
          <View style={{ width: 44 }} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 8,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3].map((i) => (
            <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
          ))}
        </View>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const myTasks = errandsTasks
    .filter((t) => t.taskerId === TASKER_ID)
    .map((t) => {
      const group = groupOf(t.status);
      const date = new Date(t.schedule);
      return {
        id: t.id,
        title: t.title || t.serviceName,
        client: `${t.location} • ${
          Number.isNaN(date.getTime())
            ? t.schedule
            : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        }`,
        status: group,
        earnings: `$${(t.estimate * 0.9).toFixed(0)}`,
      };
    });

  const filtered = myTasks.filter((t) => {
    if (activeTab === 'Active') return t.status === 'active';
    if (activeTab === 'Completed') return t.status === 'completed';
    return t.status === 'cancelled';
  });

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/provider/tasker-dashboard')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>My Tasks</Text>
        <RoleSwitcher />
      </View>

      <View style={s.tabRow}>
        {TASK_TABS.map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.7}
          >
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={s.emptyWrap}>
            <View style={s.emptyIcon}>
              <Icon name="clipboard-outline" size={44} color={Colors.textMuted} />
            </View>
            <Text style={s.emptyTitle}>No {activeTab.toLowerCase()} tasks</Text>
            <Text style={s.emptyText}>
              {activeTab === 'Active'
                ? 'Accept a task from the available list to get started'
                : 'Tasks will appear here once completed or cancelled'}
            </Text>
          </View>
        ) : (
          filtered.map((task) => (
            <TouchableOpacity
              key={task.id}
              style={s.taskCard}
              activeOpacity={0.7}
              onPress={() => router.push(`/errands/tracking/${task.id}`)}
            >
              <View style={s.taskTop}>
                <View
                  style={[
                    s.taskIcon,
                    {
                      backgroundColor:
                        task.status === 'active'
                          ? SemanticColors.errandsLight
                          : Colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Icon
                    name={
                      task.status === 'active'
                        ? 'clock'
                        : task.status === 'completed'
                          ? 'checkmark-circle'
                          : 'close-circle'
                    }
                    size={18}
                    color={
                      task.status === 'active'
                        ? SemanticColors.errands
                        : task.status === 'completed'
                          ? Colors.success
                          : Colors.error
                    }
                  />
                </View>
                <View style={s.taskInfo}>
                  <Text style={s.taskTitle}>{task.title}</Text>
                  <Text style={s.taskClient}>{task.client}</Text>
                </View>
                <Text
                  style={[
                    s.taskEarnings,
                    task.status === 'cancelled' && { color: Colors.textTertiary },
                  ]}
                >
                  {task.earnings}
                </Text>
              </View>
              <View style={s.taskBottom}>
                <View
                  style={[
                    s.statusBadge,
                    {
                      backgroundColor:
                        task.status === 'active'
                          ? Colors.infoLight
                          : task.status === 'completed'
                            ? Colors.successLight
                            : Colors.errorLight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.statusText,
                      {
                        color:
                          task.status === 'active'
                            ? Colors.info
                            : task.status === 'completed'
                              ? Colors.success
                              : Colors.error,
                      },
                    ]}
                  >
                    {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                  </Text>
                </View>
                <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    height: 56,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: 3,
    marginBottom: Spacing.s,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.s,
    alignItems: 'center',
    borderRadius: BorderRadius.m - 2,
  },
  tabActive: { backgroundColor: SemanticColors.errands },
  tabText: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.white, fontWeight: '600' },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },
  taskCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  taskTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginBottom: Spacing.s },
  taskIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: { flex: 1 },
  taskTitle: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  taskClient: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 2 },
  taskEarnings: { ...Typography.headline, color: Colors.success },
  taskBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  statusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  statusText: { ...Typography.caption1, fontWeight: '600' },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.s,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  emptyTitle: { ...Typography.headline, color: Colors.textPrimary },
  emptyText: { ...Typography.subhead, color: Colors.textTertiary, textAlign: 'center' },
});

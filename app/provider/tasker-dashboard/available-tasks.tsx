import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { Toast } from '../../../src/components/Toast';
import { useSafeBack } from '../../../src/utils/navigation';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';

const FILTERS = ['All', 'Nearby', 'High Paying', 'Quick Tasks'];

const TASKER_ID = 'tsk_001';

const CATEGORY_ICON_MAP: Record<
  string,
  { name: string; family: 'ionicons' | 'material' | 'material-community' }
> = {
  household_help: { name: 'broom', family: 'material-community' },
  logistics: { name: 'truck-delivery', family: 'material-community' },
  personal_shopping: { name: 'shopping', family: 'material-community' },
  cleaning: { name: 'broom', family: 'material-community' },
  delivery: { name: 'truck-delivery', family: 'material-community' },
  handyman: { name: 'toolbox', family: 'material-community' },
  childcare: { name: 'account-group', family: 'material-community' },
  petcare: { name: 'paw', family: 'ionicons' },
};

const STATUS_BADGE: Record<string, { label: string; bg: string; text: string }> = {
  accepted: { label: 'Accepted', bg: Colors.warningLight, text: Colors.warning },
  in_progress: { label: 'In Progress', bg: Colors.infoLight, text: Colors.info },
  en_route: { label: 'En Route', bg: Colors.infoLight, text: Colors.info },
  checked_in: { label: 'Checked In', bg: Colors.infoLight, text: Colors.info },
  completed: { label: 'Completed', bg: Colors.successLight, text: Colors.success },
};

function getCategoryIcon(category: string) {
  return (
    CATEGORY_ICON_MAP[category] || { name: 'clipboard-list', family: 'material-community' as const }
  );
}

function formatSchedule(schedule: string): string {
  const d = new Date(schedule);
  if (Number.isNaN(d.getTime())) return schedule;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AvailableTasksScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { errandsTasks, acceptErrandsTask, declineErrandsTask, addTaskerAvailability } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [isOnline, setIsOnline] = useState(true);
  const [activeFilter, setActiveFilter] = useState('All');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={140} height={20} />
          <View style={s.headerRight} />
        </View>
        <ScrollView
          style={s.scroll}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <SkeletonLoader height={80} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.m }}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} width={80} height={32} borderRadius={16} />
            ))}
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.s }}>
              <SkeletonCard />
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  const postedTasks = errandsTasks.filter((t) => t.status === 'posted');
  const activeTasks = errandsTasks.filter(
    (t) => t.status !== 'posted' && t.status !== 'completed' && t.status !== 'cancelled'
  );

  const showToast = (message: string) => {
    setToastMessage(message);
    setToastVisible(true);
  };

  return (
    <SafeAreaView style={s.container} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type="success"
      />

      <View style={s.header}>
        <TouchableOpacity
          style={s.backButton}
          onPress={() => safeBack('/provider/tasker-dashboard')}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Available Tasks</Text>
        <RoleSwitcher />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.onlineCard}>
          <View style={s.onlineRow}>
            <View style={s.onlineTextWrap}>
              <Text style={s.onlineLabel}>{isOnline ? "You're Online" : "You're Offline"}</Text>
              <Text style={s.onlineSubtext}>
                {isOnline ? 'Receiving task requests' : 'Not receiving tasks'}
              </Text>
            </View>
            <Switch
              value={isOnline}
              onValueChange={(value) => {
                setIsOnline(value);
                addTaskerAvailability({
                  id: `AVAIL-${Date.now()}`,
                  taskerId: TASKER_ID,
                  days: [1, 2, 3, 4, 5],
                  startTime: '09:00',
                  endTime: '18:00',
                  categories: [],
                });
              }}
              trackColor={{ false: Colors.border, true: SemanticColors.errandsMuted }}
              thumbColor={isOnline ? SemanticColors.errands : Colors.textMuted}
              ios_backgroundColor={Colors.border}
            />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filtersContainer}
        >
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                s.filterPill,
                activeFilter === filter ? s.filterPillActive : s.filterPillInactive,
              ]}
              onPress={() => setActiveFilter(filter)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  s.filterText,
                  activeFilter === filter ? s.filterTextActive : s.filterTextInactive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {postedTasks.length === 0 ? (
          <View style={s.emptyState}>
            <View style={s.emptyIconWrap}>
              <Icon name="clipboard-outline" size={48} color={Colors.textMuted} />
            </View>
            <Text style={s.emptyTitle}>No tasks available</Text>
            <Text style={s.emptyText}>Check back soon for new task requests</Text>
          </View>
        ) : (
          postedTasks.map((task) => {
            const cat = getCategoryIcon(task.category);
            return (
              <View key={task.id} style={s.taskCard}>
                <View style={s.taskCardTop}>
                  <View
                    style={[s.taskIconCircle, { backgroundColor: SemanticColors.errandsLight }]}
                  >
                    <Icon
                      name={cat.name}
                      size={18}
                      color={SemanticColors.errands}
                      family={cat.family}
                    />
                  </View>
                  <View style={s.taskInfo}>
                    <Text style={s.taskTitle} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <Text style={s.taskDescription} numberOfLines={1}>
                      {task.description}
                    </Text>
                  </View>
                  <Text style={s.taskBudget}>${task.budget.toFixed(0)}</Text>
                </View>

                <View style={s.taskMetaRow}>
                  <View style={s.taskMetaItem}>
                    <Icon name="location" size={12} color={Colors.textTertiary} />
                    <Text style={s.taskMetaText} numberOfLines={1}>
                      {task.location}
                    </Text>
                  </View>
                  <View style={s.taskMetaItem}>
                    <Icon name="time" size={12} color={Colors.textTertiary} />
                    <Text style={s.taskMetaText}>{task.duration}hr</Text>
                  </View>
                  <View style={s.taskMetaItem}>
                    <Icon name="calendar" size={12} color={Colors.textTertiary} />
                    <Text style={s.taskMetaText}>{formatSchedule(task.schedule)}</Text>
                  </View>
                </View>

                <View style={s.taskActions}>
                  <TouchableOpacity
                    style={s.declineButton}
                    onPress={() => {
                      declineErrandsTask(task.id);
                      showToast('You passed on this task');
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={s.declineText}>Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.acceptButton}
                    onPress={() => {
                      acceptErrandsTask(task.id, TASKER_ID, 'Sarah T.', 4.9);
                      showToast('Task accepted!');
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={s.acceptText}>Accept</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        {activeTasks.length > 0 && (
          <View style={s.activeSection}>
            <Text style={s.sectionTitle}>My Active Tasks</Text>
            {activeTasks.map((task) => {
              const badge = STATUS_BADGE[task.status] || STATUS_BADGE.accepted;
              return (
                <TouchableOpacity
                  key={task.id}
                  style={s.activeCard}
                  onPress={() => router.push('/errands/tracking/' + task.id)}
                  activeOpacity={0.7}
                >
                  <View style={s.activeCardLeft}>
                    <Text style={s.activeCardTitle} numberOfLines={1}>
                      {task.title}
                    </Text>
                    <View style={[s.badge, { backgroundColor: badge.bg }]}>
                      <Text style={[s.badgeText, { color: badge.text }]}>{badge.label}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() => router.push('/errands/tracking/' + task.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={s.viewLink}>View</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.m,
    height: 56,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  headerRight: {
    width: 44,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.m,
    paddingBottom: Spacing.xxxl,
  },
  onlineCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    ...Shadow.xs,
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  onlineTextWrap: {
    flex: 1,
  },
  onlineLabel: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  onlineSubtext: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  filtersContainer: {
    flexDirection: 'row',
    gap: Spacing.s,
    marginBottom: Spacing.m,
    paddingVertical: Spacing.xxs,
  },
  filterPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    minHeight: 36,
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: SemanticColors.errands,
  },
  filterPillInactive: {
    backgroundColor: Colors.surfaceSecondary,
  },
  filterText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  filterTextActive: {
    color: Colors.white,
  },
  filterTextInactive: {
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl,
    gap: Spacing.s,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  emptyTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  emptyText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },
  taskCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  taskCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  taskIconCircle: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    ...Typography.headline,
    fontSize: 15,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  taskDescription: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  taskBudget: {
    ...Typography.headline,
    fontSize: 15,
    color: Colors.success,
  },
  taskMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    marginBottom: Spacing.m,
  },
  taskMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxxs,
  },
  taskMetaText: {
    ...Typography.caption2,
    textTransform: 'none',
    color: Colors.textTertiary,
  },
  taskActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.s,
  },
  declineButton: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  declineText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.error,
  },
  acceptButton: {
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.s,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.s,
    minHeight: 44,
    justifyContent: 'center',
  },
  acceptText: {
    ...Typography.caption1,
    fontWeight: '700',
    color: Colors.white,
  },
  activeSection: {
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  activeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  activeCardLeft: {
    flex: 1,
    gap: Spacing.xs,
  },
  activeCardTitle: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.xs,
  },
  badgeText: {
    ...Typography.caption1,
    fontWeight: '600',
    fontSize: 11,
  },
  viewLink: {
    ...Typography.caption1,
    fontWeight: '600',
    color: SemanticColors.errands,
  },
});

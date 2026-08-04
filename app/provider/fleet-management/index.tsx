import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';

type FleetTab = 'workers' | 'vehicles' | 'attendance' | 'create';
type WorkerStatus = 'available' | 'on_task' | 'offline' | 'suspended';

interface FleetWorker {
  id: string;
  name: string;
  role: 'driver' | 'tasker' | 'shop_hand' | 'both';
  status: WorkerStatus;
  rating: number;
  totalTasks: number;
  earnings: number;
  joinedAt: string;
  phone: string;
  vehicleAssigned: string | null;
}

interface FleetVehicle {
  id: string;
  type: string;
  plate: string;
  driver: string | null;
  status: 'active' | 'maintenance' | 'idle';
  lastService: string;
}

const WORKERS: FleetWorker[] = [
  {
    id: 'w-001',
    name: 'Tinashe M.',
    role: 'driver',
    status: 'available',
    rating: 4.8,
    totalTasks: 340,
    earnings: 4850,
    joinedAt: 'Jan 2025',
    phone: '+263 77 123 4567',
    vehicleAssigned: 'DEF 5678',
  },
  {
    id: 'w-002',
    name: 'Sarah C.',
    role: 'tasker',
    status: 'on_task',
    rating: 4.9,
    totalTasks: 210,
    earnings: 3200,
    joinedAt: 'Mar 2025',
    phone: '+263 78 234 5678',
    vehicleAssigned: null,
  },
  {
    id: 'w-003',
    name: 'Blessing N.',
    role: 'driver',
    status: 'offline',
    rating: 4.7,
    totalTasks: 180,
    earnings: 2100,
    joinedAt: 'Jun 2025',
    phone: '+263 71 345 6789',
    vehicleAssigned: 'ABC 1234',
  },
  {
    id: 'w-004',
    name: 'Rutendo K.',
    role: 'both',
    status: 'available',
    rating: 4.9,
    totalTasks: 420,
    earnings: 6200,
    joinedAt: 'Nov 2024',
    phone: '+263 77 456 7890',
    vehicleAssigned: 'XYZ 9012',
  },
  {
    id: 'w-005',
    name: 'Tanaka G.',
    role: 'shop_hand',
    status: 'available',
    rating: 4.6,
    totalTasks: 95,
    earnings: 1200,
    joinedAt: 'Feb 2026',
    phone: '+263 78 567 8901',
    vehicleAssigned: null,
  },
  {
    id: 'w-006',
    name: 'Farai N.',
    role: 'driver',
    status: 'suspended',
    rating: 4.2,
    totalTasks: 60,
    earnings: 800,
    joinedAt: 'Apr 2025',
    phone: '+263 71 678 9012',
    vehicleAssigned: 'JKL 3456',
  },
];

const VEHICLES: FleetVehicle[] = [
  {
    id: 'v-001',
    type: 'Sedan',
    plate: 'DEF 5678',
    driver: 'Tinashe M.',
    status: 'active',
    lastService: 'Jul 15, 2026',
  },
  {
    id: 'v-002',
    type: 'Bike',
    plate: 'ABC 1234',
    driver: 'Blessing N.',
    status: 'active',
    lastService: 'Jul 20, 2026',
  },
  {
    id: 'v-003',
    type: 'XL',
    plate: 'XYZ 9012',
    driver: 'Rutendo K.',
    status: 'active',
    lastService: 'Jul 22, 2026',
  },
  {
    id: 'v-004',
    type: 'Sedan',
    plate: 'GHI 7890',
    driver: null,
    status: 'maintenance',
    lastService: 'Jun 30, 2026',
  },
  {
    id: 'v-005',
    type: 'Kombi',
    plate: 'JKL 3456',
    driver: 'Farai N.',
    status: 'idle',
    lastService: 'Jul 10, 2026',
  },
];

const ATTENDANCE = [
  { id: 'w-001', name: 'Tinashe M.', today: 'online', thisWeek: 5, thisMonth: 22, lateDays: 1 },
  { id: 'w-002', name: 'Sarah C.', today: 'on_task', thisWeek: 5, thisMonth: 24, lateDays: 0 },
  { id: 'w-003', name: 'Blessing N.', today: 'offline', thisWeek: 3, thisMonth: 18, lateDays: 3 },
  { id: 'w-004', name: 'Rutendo K.', today: 'online', thisWeek: 5, thisMonth: 25, lateDays: 0 },
  { id: 'w-005', name: 'Tanaka G.', today: 'online', thisWeek: 4, thisMonth: 20, lateDays: 1 },
  { id: 'w-006', name: 'Farai N.', today: 'offline', thisWeek: 1, thisMonth: 10, lateDays: 5 },
];

const STATUS_COLORS: Record<WorkerStatus, string> = {
  available: Colors.success,
  on_task: SemanticColors.shop,
  offline: Colors.textTertiary,
  suspended: Colors.error,
};

export default function FleetManagement() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<FleetTab>('workers');
  const [search, setSearch] = useState('');

  const filteredWorkers = useMemo(() => {
    if (!search.trim()) return WORKERS;
    const q = search.toLowerCase();
    return WORKERS.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.role.includes(q) ||
        (w.vehicleAssigned || '').toLowerCase().includes(q)
    );
  }, [search]);

  const availableWorkers = WORKERS.filter((w) => w.status === 'available').length;
  const onTask = WORKERS.filter((w) => w.status === 'on_task').length;
  const activeVehicles = VEHICLES.filter((v) => v.status === 'active').length;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Fleet & Workers</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="ellipsis-vertical" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statValue}>{WORKERS.length}</Text>
          <Text style={s.statLabel}>Total Workers</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.success }]}>{availableWorkers}</Text>
          <Text style={s.statLabel}>Available</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: SemanticColors.shop }]}>{onTask}</Text>
          <Text style={s.statLabel}>On Task</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: SemanticColors.errands }]}>
            {activeVehicles}/{VEHICLES.length}
          </Text>
          <Text style={s.statLabel}>Active Vehicles</Text>
        </View>
      </View>

      <View style={s.tabRow}>
        {(['workers', 'vehicles', 'attendance', 'create'] as FleetTab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[s.tab, activeTab === tab && s.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Icon
              name={
                tab === 'workers'
                  ? 'people'
                  : tab === 'vehicles'
                    ? 'car'
                    : tab === 'attendance'
                      ? 'calendar'
                      : 'person-add'
              }
              size={14}
              color={activeTab === tab ? Colors.white : Colors.textSecondary}
            />
            <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab !== 'create' && (
        <View style={s.searchRow}>
          <View style={s.searchBar}>
            <Icon name="search" size={16} color={Colors.textTertiary} />
            <TextInput
              style={s.searchInput}
              placeholder={activeTab === 'vehicles' ? 'Search vehicles...' : 'Search workers...'}
              placeholderTextColor={Colors.textTertiary}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>
      )}

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'workers' &&
          filteredWorkers.map((w) => (
            <TouchableOpacity key={w.id} style={s.workerCard} activeOpacity={0.7}>
              <View style={s.workerTop}>
                <View style={s.workerAvatar}>
                  <Text style={s.workerAvatarText}>
                    {w.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </Text>
                  <View style={[s.workerStatusDot, { backgroundColor: STATUS_COLORS[w.status] }]} />
                </View>
                <View style={s.workerInfo}>
                  <Text style={s.workerName}>{w.name}</Text>
                  <Text style={s.workerRole}>{w.role.replace('_', ' ')}</Text>
                </View>
                <View
                  style={[s.workerStatusBadge, { backgroundColor: STATUS_COLORS[w.status] + '20' }]}
                >
                  <Text style={[s.workerStatusText, { color: STATUS_COLORS[w.status] }]}>
                    {w.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>
              <View style={s.workerMeta}>
                <View style={s.workerMetaItem}>
                  <Icon name="star" size={12} color={Colors.star} />
                  <Text style={s.workerMetaText}>{w.rating}</Text>
                </View>
                <View style={s.workerMetaItem}>
                  <Icon name="briefcase" size={12} color={Colors.textTertiary} />
                  <Text style={s.workerMetaText}>{w.totalTasks} tasks</Text>
                </View>
                <View style={s.workerMetaItem}>
                  <Icon name="cash" size={12} color={Colors.success} />
                  <Text style={s.workerMetaText}>${w.earnings}</Text>
                </View>
              </View>
              <View style={s.workerBottom}>
                <Text style={s.workerDetail}>Since {w.joinedAt}</Text>
                {w.vehicleAssigned && <Text style={s.workerDetail}>{w.vehicleAssigned}</Text>}
              </View>
            </TouchableOpacity>
          ))}

        {activeTab === 'vehicles' &&
          VEHICLES.map((v) => (
            <TouchableOpacity key={v.id} style={s.workerCard} activeOpacity={0.7}>
              <View style={s.workerTop}>
                <View
                  style={[
                    s.vehicleIcon,
                    {
                      backgroundColor:
                        v.status === 'active'
                          ? Colors.successLight
                          : v.status === 'maintenance'
                            ? SemanticColors.eatLight
                            : Colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Icon
                    name="car"
                    size={20}
                    color={
                      v.status === 'active'
                        ? Colors.success
                        : v.status === 'maintenance'
                          ? SemanticColors.eat
                          : Colors.textTertiary
                    }
                  />
                </View>
                <View style={s.workerInfo}>
                  <Text style={s.workerName}>{v.plate}</Text>
                  <Text style={s.workerRole}>{v.type}</Text>
                </View>
                <View
                  style={[
                    s.workerStatusBadge,
                    {
                      backgroundColor:
                        v.status === 'active'
                          ? Colors.successLight
                          : v.status === 'maintenance'
                            ? SemanticColors.eatLight
                            : Colors.surfaceSecondary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.workerStatusText,
                      {
                        color:
                          v.status === 'active'
                            ? Colors.success
                            : v.status === 'maintenance'
                              ? SemanticColors.eat
                              : Colors.textTertiary,
                      },
                    ]}
                  >
                    {v.status}
                  </Text>
                </View>
              </View>
              <View style={s.workerBottom}>
                <Text style={s.workerDetail}>
                  {v.driver ? `Driver: ${v.driver}` : 'Unassigned'}
                </Text>
                <Text style={s.workerDetail}>Last service: {v.lastService}</Text>
              </View>
            </TouchableOpacity>
          ))}

        {activeTab === 'attendance' &&
          ATTENDANCE.map((a) => {
            const statusColor =
              a.today === 'online'
                ? Colors.success
                : a.today === 'on_task'
                  ? SemanticColors.shop
                  : Colors.textTertiary;
            return (
              <View key={a.id} style={s.workerCard}>
                <View style={s.workerTop}>
                  <View style={s.workerAvatar}>
                    <Text style={s.workerAvatarText}>
                      {a.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </Text>
                    <View style={[s.workerStatusDot, { backgroundColor: statusColor }]} />
                  </View>
                  <View style={s.workerInfo}>
                    <Text style={s.workerName}>{a.name}</Text>
                    <Text style={s.workerRole}>Today: {a.today.replace('_', ' ')}</Text>
                  </View>
                  <View
                    style={[
                      s.workerStatusBadge,
                      {
                        backgroundColor:
                          a.lateDays > 2 ? SemanticColors.eatLight : Colors.successLight,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        s.workerStatusText,
                        { color: a.lateDays > 2 ? SemanticColors.eat : Colors.success },
                      ]}
                    >
                      {a.lateDays} late
                    </Text>
                  </View>
                </View>
                <View style={s.workerMeta}>
                  <View style={s.workerMetaItem}>
                    <Icon name="calendar" size={12} color={Colors.textTertiary} />
                    <Text style={s.workerMetaText}>Week: {a.thisWeek}/5</Text>
                  </View>
                  <View style={s.workerMetaItem}>
                    <Icon name="calendar" size={12} color={Colors.textTertiary} />
                    <Text style={s.workerMetaText}>Month: {a.thisMonth}</Text>
                  </View>
                </View>
              </View>
            );
          })}

        {activeTab === 'create' && (
          <View style={s.createCard}>
            <Text style={s.createTitle}>Add New Worker</Text>
            <TextInput
              style={s.createInput}
              placeholder="Full name"
              placeholderTextColor={Colors.textTertiary}
            />
            <TextInput
              style={s.createInput}
              placeholder="Phone number"
              placeholderTextColor={Colors.textTertiary}
              keyboardType="phone-pad"
            />
            <TextInput
              style={s.createInput}
              placeholder="Email (optional)"
              placeholderTextColor={Colors.textTertiary}
              keyboardType="email-address"
            />
            <View style={s.createRoleRow}>
              {(['driver', 'tasker', 'shop_hand', 'both'] as string[]).map((r) => (
                <TouchableOpacity key={r} style={s.createRolePill}>
                  <Text style={s.createRoleText}>{r.replace('_', ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={[s.createInput, s.createInputArea]}
              placeholder="Notes (optional)"
              placeholderTextColor={Colors.textTertiary}
              multiline
              numberOfLines={3}
            />
            <TouchableOpacity style={s.createBtn}>
              <Icon name="person-add" size={18} color={Colors.white} />
              <Text style={s.createBtnText}>Create Worker Account</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.headline, color: Colors.textPrimary },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    gap: Spacing.s,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  statValue: { ...Typography.title2, fontWeight: '800', color: Colors.textPrimary },
  statLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: 2,
    textTransform: 'none',
    letterSpacing: 0,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xxs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: SemanticColors.errands },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  searchRow: { paddingHorizontal: Spacing.l, marginBottom: Spacing.m },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    gap: Spacing.s,
    minHeight: 40,
  },
  searchInput: { flex: 1, ...Typography.subhead, color: Colors.textPrimary, padding: 0 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  workerCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  workerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.s },
  workerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  workerAvatarText: { ...Typography.caption1, fontWeight: '800', color: SemanticColors.errands },
  workerStatusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  workerInfo: { flex: 1, marginLeft: Spacing.s },
  workerName: { ...Typography.subhead, fontWeight: '700', color: Colors.textPrimary },
  workerRole: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'capitalize',
    letterSpacing: 0,
  },
  workerStatusBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  workerStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'capitalize',
    letterSpacing: 0,
  },
  workerMeta: { flexDirection: 'row', gap: Spacing.m, marginBottom: Spacing.xs },
  workerMetaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  workerMetaText: {
    ...Typography.caption2,
    color: Colors.textSecondary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  workerBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  workerDetail: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  vehicleIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  createTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },
  createInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    ...Typography.subhead,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
    minHeight: 48,
  },
  createInputArea: { height: 80, paddingTop: Spacing.ms, textAlignVertical: 'top' },
  createRoleRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  createRolePill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  createRoleText: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    minHeight: 48,
  },
  createBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
});

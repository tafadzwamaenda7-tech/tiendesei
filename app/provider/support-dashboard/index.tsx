import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';

type TicketTab = 'all' | 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed';
type Priority = 'low' | 'medium' | 'high' | 'critical';

interface Ticket {
  id: string;
  user: string;
  type: string;
  description: string;
  priority: Priority;
  status: string;
  assignedTo: string | null;
  created_at: string;
  messages: number;
}

const TICKETS: Ticket[] = [
  {
    id: 'TCK-1001',
    user: 'James M.',
    type: 'Ride',
    description: 'Driver never showed up — charged $12.50',
    priority: 'high',
    status: 'open',
    assignedTo: null,
    created_at: 'Jul 28, 09:00',
    messages: 3,
  },
  {
    id: 'TCK-1002',
    user: 'Sarah T.',
    type: 'Shop',
    description: 'Item arrived damaged — requesting refund',
    priority: 'medium',
    status: 'in_progress',
    assignedTo: 'Alice',
    created_at: 'Jul 28, 08:00',
    messages: 7,
  },
  {
    id: 'TCK-1003',
    user: 'Tendai R.',
    type: 'Eat',
    description: 'Order was incorrect — missing items',
    priority: 'medium',
    status: 'open',
    assignedTo: null,
    created_at: 'Jul 27, 12:00',
    messages: 1,
  },
  {
    id: 'TCK-1004',
    user: 'Chiedza M.',
    type: 'Payment',
    description: 'Payment failed but account debited',
    priority: 'critical',
    status: 'open',
    assignedTo: null,
    created_at: 'Jul 27, 10:00',
    messages: 5,
  },
  {
    id: 'TCK-1005',
    user: 'Farai N.',
    type: 'Errands',
    description: 'Tasker damaged property during cleaning',
    priority: 'high',
    status: 'in_progress',
    assignedTo: 'Bob',
    created_at: 'Jul 26, 16:00',
    messages: 12,
  },
  {
    id: 'TCK-1006',
    user: 'Tanaka G.',
    type: 'Account',
    description: 'Cannot verify phone number for KYC',
    priority: 'low',
    status: 'waiting_on_user',
    assignedTo: 'Alice',
    created_at: 'Jul 26, 14:00',
    messages: 4,
  },
  {
    id: 'TCK-1007',
    user: 'Rutendo K.',
    type: 'Ride',
    description: 'Driver demanded cash after ride',
    priority: 'high',
    status: 'resolved',
    assignedTo: 'Carol',
    created_at: 'Jul 25, 11:00',
    messages: 8,
  },
  {
    id: 'TCK-1008',
    user: 'Kudzai M.',
    type: 'Shop',
    description: 'Vendor not responding to order',
    priority: 'low',
    status: 'closed',
    assignedTo: 'Bob',
    created_at: 'Jul 24, 09:00',
    messages: 6,
  },
];

const TABS: { key: TicketTab; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'Active' },
  { key: 'resolved', label: 'Resolved' },
];

const PRIORITY_COLORS: Record<Priority, string> = {
  low: Colors.textTertiary,
  medium: SemanticColors.shop,
  high: SemanticColors.eat,
  critical: Colors.error,
};
const PRIORITY_BGS: Record<Priority, string> = {
  low: Colors.surfaceSecondary,
  medium: SemanticColors.shopLight,
  high: SemanticColors.eatLight,
  critical: Colors.errorLight,
};

const STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  waiting_on_user: 'Waiting',
  resolved: 'Resolved',
  closed: 'Closed',
};

const AGENTS = [
  { id: 'a1', name: 'Alice', openTickets: 8, avgResponse: '2m', status: 'online' as const },
  { id: 'a2', name: 'Bob', openTickets: 5, avgResponse: '5m', status: 'online' as const },
  { id: 'a3', name: 'Carol', openTickets: 3, avgResponse: '8m', status: 'away' as const },
];

export default function SupportDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<TicketTab>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    let list = TICKETS;
    if (activeTab === 'open') list = list.filter((t) => t.status === 'open');
    else if (activeTab === 'in_progress') list = list.filter((t) => t.status === 'in_progress');
    else if (activeTab === 'waiting') list = list.filter((t) => t.status === 'waiting_on_user');
    else if (activeTab === 'resolved')
      list = list.filter((t) => t.status === 'resolved' || t.status === 'closed');
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.user.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [activeTab, search]);

  const openCount = TICKETS.filter((t) => t.status === 'open').length;
  const criticalCount = TICKETS.filter((t) => t.priority === 'critical').length;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Support Dashboard</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="settings-outline" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statValue}>{openCount}</Text>
          <Text style={s.statLabel}>Open</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.error }]}>{criticalCount}</Text>
          <Text style={s.statLabel}>Critical</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>{AGENTS.length}</Text>
          <Text style={s.statLabel}>Agents</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>4.7</Text>
          <Text style={s.statLabel}>CSAT</Text>
        </View>
      </View>

      <View style={s.agentsRow}>
        {AGENTS.map((a) => (
          <View key={a.id} style={s.agentCard}>
            <View style={s.agentAvatar}>
              <Text style={s.agentAvatarText}>{a.name[0]}</Text>
              <View
                style={[
                  s.agentStatusDot,
                  { backgroundColor: a.status === 'online' ? Colors.success : Colors.textTertiary },
                ]}
              />
            </View>
            <Text style={s.agentName}>{a.name}</Text>
            <Text style={s.agentStat}>{a.openTickets} tickets</Text>
            <Text style={s.agentStat}>{a.avgResponse} response</Text>
          </View>
        ))}
      </View>

      <View style={s.searchRow}>
        <View style={s.searchBar}>
          <Icon name="search" size={16} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search tickets..."
            placeholderTextColor={Colors.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <View style={s.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[s.tab, activeTab === tab.key && s.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[s.tabText, activeTab === tab.key && s.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((ticket) => (
          <TouchableOpacity key={ticket.id} style={s.ticketCard} activeOpacity={0.7}>
            <View style={s.ticketTop}>
              <View
                style={[s.priorityDot, { backgroundColor: PRIORITY_COLORS[ticket.priority] }]}
              />
              <Text style={s.ticketId}>{ticket.id}</Text>
              <View style={[s.priorityBadge, { backgroundColor: PRIORITY_BGS[ticket.priority] }]}>
                <Text style={[s.priorityText, { color: PRIORITY_COLORS[ticket.priority] }]}>
                  {ticket.priority}
                </Text>
              </View>
            </View>
            <Text style={s.ticketUser}>
              {ticket.user} · {ticket.type}
            </Text>
            <Text style={s.ticketDesc} numberOfLines={2}>
              {ticket.description}
            </Text>
            <View style={s.ticketBottom}>
              <View style={s.ticketMeta}>
                <Icon name="chatbubble-outline" size={12} color={Colors.textTertiary} />
                <Text style={s.ticketMetaText}>{ticket.messages}</Text>
                <Icon
                  name="time-outline"
                  size={12}
                  color={Colors.textTertiary}
                  style={{ marginLeft: 8 }}
                />
                <Text style={s.ticketMetaText}>{ticket.created_at}</Text>
              </View>
              <View style={s.ticketStatusWrap}>
                <Text
                  style={[
                    s.ticketStatusText,
                    {
                      color:
                        ticket.status === 'open'
                          ? SemanticColors.eat
                          : ticket.status === 'resolved'
                            ? Colors.success
                            : SemanticColors.shop,
                    },
                  ]}
                >
                  {STATUS_LABELS[ticket.status]}
                </Text>
                {ticket.assignedTo && <Text style={s.ticketAssigned}>@{ticket.assignedTo}</Text>}
              </View>
            </View>
          </TouchableOpacity>
        ))}
        {filtered.length === 0 && (
          <View style={s.emptyState}>
            <Icon name="checkmark-circle-outline" size={48} color={Colors.success} />
            <Text style={s.emptyTitle}>All clear</Text>
            <Text style={s.emptySub}>No tickets match your filter.</Text>
          </View>
        )}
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
  agentsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  agentCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  agentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxs,
    position: 'relative',
  },
  agentAvatarText: { ...Typography.subhead, fontWeight: '700', color: SemanticColors.errands },
  agentStatusDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },
  agentName: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  agentStat: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  searchRow: { paddingHorizontal: Spacing.l, marginBottom: Spacing.s },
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
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  tab: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  tabActive: { backgroundColor: SemanticColors.errands },
  tabText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  list: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xxl },
  ticketCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  priorityDot: { width: 8, height: 8, borderRadius: 4 },
  ticketId: { ...Typography.caption1, fontWeight: '700', color: Colors.textPrimary },
  priorityBadge: {
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  priorityText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  ticketUser: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.xxs },
  ticketDesc: { ...Typography.subhead, color: Colors.textPrimary, marginBottom: Spacing.s },
  ticketBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ticketMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xxs },
  ticketMetaText: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  ticketStatusWrap: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  ticketStatusText: {
    ...Typography.caption2,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0,
  },
  ticketAssigned: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    textTransform: 'none',
    letterSpacing: 0,
  },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl },
  emptyTitle: { ...Typography.headline, color: Colors.success, marginTop: Spacing.s },
  emptySub: { ...Typography.subhead, color: Colors.textTertiary, marginTop: Spacing.xxs },
});

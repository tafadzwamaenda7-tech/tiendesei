import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import Colors, { SemanticColors } from '../../../src/theme/colors';
import { useApp } from '../../../src/store/AppContext';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';

const clientList = [
  {
    id: 'CL-001',
    name: 'Econet Wireless',
    service: 'Fleet Maintenance',
    value: '$12,000',
    status: 'Active',
  },
  {
    id: 'CL-002',
    name: 'OK Zimbabwe',
    service: 'Janitorial Services',
    value: '$8,500',
    status: 'Active',
  },
  {
    id: 'CL-003',
    name: 'NMB Bank',
    service: 'Security Services',
    value: '$15,000',
    status: 'Pending',
  },
  {
    id: 'CL-004',
    name: 'Delta Corp',
    service: 'Logistics Support',
    value: '$6,200',
    status: 'Negotiating',
  },
];

const activeProjects = [
  {
    id: 'PRJ-01',
    client: 'Econet',
    title: 'Fleet Maintenance Q3',
    budget: '$12,000',
    progress: 65,
    deadline: 'Sep 30',
  },
  {
    id: 'PRJ-02',
    client: 'OK Zimbabwe',
    title: 'Janitorial Contract',
    budget: '$8,500',
    progress: 40,
    deadline: 'Dec 31',
  },
];

export default function BusinessProviderDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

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
          <Text style={s.headerTitle}>Business Provider</Text>
          <RoleSwitcher />
        </View>

        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statVal}>$26,500</Text>
            <Text style={s.statLabel}>Monthly Revenue</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>4</Text>
            <Text style={s.statLabel}>Active Clients</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>6</Text>
            <Text style={s.statLabel}>Active Projects</Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>Active Projects</Text>
        {activeProjects.map((project) => (
          <View key={project.id} style={s.projectCard}>
            <View style={s.projectTop}>
              <View>
                <Text style={s.projectClient}>{project.client}</Text>
                <Text style={s.projectTitle}>{project.title}</Text>
              </View>
              <Text style={s.projectBudget}>{project.budget}</Text>
            </View>
            <View style={s.progressBar}>
              <View style={[s.progressFill, { width: `${project.progress}%` }]} />
            </View>
            <Text style={s.projectDeadline}>Deadline: {project.deadline}</Text>
          </View>
        ))}

        <Text style={s.sectionTitle}>Clients</Text>
        {clientList.map((client) => (
          <View key={client.id} style={s.clientCard}>
            <View style={s.clientLeft}>
              <View style={s.clientIcon}>
                <Icon name="briefcase" size={18} color={SemanticColors.bills} />
              </View>
              <View>
                <Text style={s.clientName}>{client.name}</Text>
                <Text style={s.clientService}>{client.service}</Text>
              </View>
            </View>
            <View style={s.clientRight}>
              <Text style={s.clientValue}>{client.value}</Text>
              <Text
                style={[
                  s.clientStatus,
                  { color: client.status === 'Active' ? Colors.success : Colors.warning },
                ]}
              >
                {client.status}
              </Text>
            </View>
          </View>
        ))}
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
    marginTop: Spacing.s,
  },
  projectCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  projectTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.s,
  },
  projectClient: {
    fontSize: 11,
    color: Colors.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  projectTitle: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginTop: 2 },
  projectBudget: { fontSize: 16, fontWeight: '700', color: SemanticColors.bills },
  progressBar: {
    height: 6,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 3,
    marginBottom: Spacing.xs,
  },
  progressFill: { height: 6, backgroundColor: SemanticColors.bills, borderRadius: 3 },
  projectDeadline: { fontSize: 11, color: Colors.textTertiary },
  clientCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
  },
  clientLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  clientIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: SemanticColors.billsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clientName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  clientService: { fontSize: 11, color: Colors.textTertiary },
  clientRight: { alignItems: 'flex-end' },
  clientValue: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  clientStatus: { fontSize: 11, fontWeight: '600' },
});

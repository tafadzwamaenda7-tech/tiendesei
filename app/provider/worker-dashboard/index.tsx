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
import { useDemoStore } from '../../../src/store/demoStore';
import type { Job, JobApplication } from '../../../src/types';

export default function WorkerDashboard() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { user } = useApp();
  const { state, createJobApplication } = useDemoStore();
  
  // Get jobs and applications from store
  const jobsFromStore = state.jobs || [];
  const applicationsFromStore = state.jobApplications || [];
  
  const [availableJobs, setAvailableJobs] = useState<Job[]>(jobsFromStore.filter((j: Job) => j.status === 'open'));
  const [myApplications, setMyApplications] = useState<JobApplication[]>(applicationsFromStore);
  const [loading, setLoading] = useState(true);

  const handleApplyForJob = async (job: Job) => {
    const newApplication: JobApplication = {
      id: `APP-${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      employer: job.employer,
      status: 'pending',
      appliedAt: new Date().toISOString(),
    };
    
    await createJobApplication(newApplication);
    setMyApplications(prev => [...prev, newApplication]);
    setAvailableJobs(prev => prev.filter(j => j.id !== job.id));
  };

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
          <Text style={s.headerTitle}>Worker Dashboard</Text>
          <RoleSwitcher />
        </View>

        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statVal}>3</Text>
            <Text style={s.statLabel}>Applications</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>1</Text>
            <Text style={s.statLabel}>Interviews</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statVal}>$868</Text>
            <Text style={s.statLabel}>Total Earned</Text>
          </View>
        </View>

        <Text style={s.sectionTitle}>Available Jobs</Text>
        {availableJobs.length === 0 ? (
          <View style={[s.jobCard, s.emptyState]}>
            <Icon name="briefcase-outline" size={48} color={Colors.textTertiary} />
            <Text style={s.emptyTitle}>No Available Jobs</Text>
            <Text style={s.emptySubtitle}>Check back later for new opportunities.</Text>
          </View>
        ) : (
          availableJobs.map((job) => (
            <TouchableOpacity 
              key={job.id} 
              style={s.jobCard} 
              activeOpacity={0.7}
              onPress={() => handleApplyForJob(job)}
            >
              <View style={s.jobTop}>
                <View style={s.jobInfo}>
                  <Text style={s.jobTitle}>{job.title}</Text>
                  <Text style={s.jobEmployer}>{job.employer}</Text>
                </View>
                <View
                  style={[
                    s.urgencyBadge,
                    {
                      backgroundColor:
                        job.urgency === 'Urgent' ? Colors.errorLight : Colors.primarySurface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.urgencyText,
                      { color: job.urgency === 'Urgent' ? Colors.error : Colors.primary },
                    ]}
                  >
                    {job.urgency}
                  </Text>
                </View>
              </View>
              <View style={s.jobMeta}>
                <View style={s.jobMetaItem}>
                  <Icon name="location" size={12} color={Colors.textTertiary} />
                  <Text style={s.jobMetaText}>{job.location}</Text>
                </View>
                <View style={s.jobMetaItem}>
                  <Icon name="cash" size={12} color={Colors.textTertiary} />
                  <Text style={s.jobMetaText}>{job.pay}</Text>
                </View>
                <View style={s.jobMetaItem}>
                  <Icon name="time" size={12} color={Colors.textTertiary} />
                  <Text style={s.jobMetaText}>{job.type}</Text>
                </View>
              </View>
              <Button 
                title="Apply Now" 
                variant="primary" 
                size="small" 
                fullWidth
                onPress={() => handleApplyForJob(job)}
                style={{ marginTop: Spacing.s }}
              />
            </TouchableOpacity>
          ))
        )}

        <Text style={s.sectionTitle}>My Applications</Text>
        {myApplications.map((app) => (
          <View key={app.id} style={s.appCard}>
            <View>
              <Text style={s.appJob}>{app.job}</Text>
              <Text style={s.appEmployer}>{app.employer}</Text>
            </View>
            <View style={s.appRight}>
              <Text
                style={[
                  s.appStatus,
                  { color: app.status === 'Interview' ? Colors.success : Colors.warning },
                ]}
              >
                {app.status}
              </Text>
              <Text style={s.appDate}>{app.date}</Text>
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
  emptySubtitle: { fontSize: 13, color: Colors.textTertiary, marginTop: Spacing.xs, textAlign: 'center' },
});

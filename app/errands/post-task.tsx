import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useSafeBack } from '../../src/utils/navigation';
import { haptics } from '../../src/utils/haptics';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import {
  mockServiceCatalog,
  SERVICE_CATEGORIES,
  getPriceRange,
} from '../../src/data/serviceCatalog';
import type { ServiceCategory } from '../../src/types';

export default function PostTaskScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={40} height={40} borderRadius={20} />
          <SkeletonLoader width={140} height={20} style={{ marginLeft: Spacing.m }} />
        </View>
        <View style={{ paddingHorizontal: Spacing.l, marginTop: Spacing.m }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: Spacing.ms }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  const byCategory = (cat: ServiceCategory) =>
    mockServiceCatalog.filter((svc) => svc.category === cat);

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity style={s.backButton} onPress={() => safeBack('/errands')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>All Services</Text>
          <Text style={s.headerSub}>15 services · choose what you need done</Text>
        </View>
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.introCard}>
          <View style={s.introIconWrap}>
            <Icon name="sparkles" size={22} color={SemanticColors.errands} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.introTitle}>Each service has its own form</Text>
            <Text style={s.introSub}>
              Pick a service and we'll ask exactly the right questions for the job.
            </Text>
          </View>
        </View>

        {SERVICE_CATEGORIES.map((cat) => {
          const services = byCategory(cat.id);
          if (services.length === 0) return null;
          return (
            <View key={cat.id} style={s.categoryBlock}>
              <View style={s.categoryHead}>
                <View style={[s.categoryIcon, { backgroundColor: SemanticColors.errandsLight }]}>
                  <Icon name={cat.icon} size={16} color={SemanticColors.errands} />
                </View>
                <Text style={s.categoryTitle}>{cat.label}</Text>
                <Text style={s.categoryCount}>{services.length}</Text>
              </View>

              {services.map((service) => {
                const steps = service.workflow;
                return (
                  <TouchableOpacity
                    key={service.id}
                    style={s.serviceCard}
                    activeOpacity={0.85}
                    onPress={() => {
                      haptics.impact('light');
                      router.push(`/errands/service-form?serviceId=${service.id}`);
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={`Book ${service.name}`}
                  >
                    <View style={[s.serviceIcon, { backgroundColor: service.lightBg }]}>
                      <Icon name={service.iconName} size={26} color={service.color} />
                    </View>

                    <View style={s.serviceBody}>
                      <View style={s.serviceTitleRow}>
                        <Text style={s.serviceName} numberOfLines={1}>
                          {service.name}
                        </Text>
                        <View style={s.ratingWrap}>
                          <Icon name="star" size={11} color={Colors.star} />
                          <Text style={s.ratingText}>{service.rating.toFixed(1)}</Text>
                        </View>
                      </View>

                      <Text style={s.serviceDesc} numberOfLines={2}>
                        {service.description}
                      </Text>

                      <View style={s.metaRow}>
                        <Text style={[s.priceText, { color: service.color }]}>
                          {getPriceRange(service)}
                        </Text>
                        <View style={s.metaDivider} />
                        <Icon name="time-outline" size={12} color={Colors.textTertiary} />
                        <Text style={s.metaText}>{service.durationLabel}</Text>
                        <View style={s.metaDivider} />
                        <Icon name="calendar" size={12} color={Colors.textTertiary} />
                        <Text style={s.metaText}>{service.bookingWindow}</Text>
                      </View>

                      <View style={s.chipRow}>
                        <View style={s.chip}>
                          <Text style={s.chipText}>{steps.length} steps</Text>
                        </View>
                        {service.emergencySupported && (
                          <View style={[s.chip, { borderColor: '#FFCDD2' }]}>
                            <Icon name="flash" size={10} color={Colors.error} />
                            <Text style={[s.chipText, { color: Colors.error }]}>Emergency OK</Text>
                          </View>
                        )}
                      </View>
                    </View>

                    <View style={s.bookCol}>
                      <View style={[s.bookBtn, { backgroundColor: service.lightBg }]}>
                        <Icon name="arrow-forward" size={16} color={service.color} />
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}

        <View style={s.helpCard}>
          <Icon name="help-circle-outline" size={16} color={Colors.textTertiary} />
          <Text style={s.helpText}>
            Can't find what you need?{' '}
            <Text style={s.helpLink} onPress={() => router.push('/support' as never)}>
              Contact support
            </Text>
          </Text>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  headerSub: { fontSize: 12, color: Colors.textTertiary, fontWeight: '500', marginTop: 1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingTop: Spacing.m },

  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: SemanticColors.errandsLight,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
  },
  introIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introTitle: { fontSize: 14, fontWeight: '800', color: Colors.textPrimary },
  introSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2, lineHeight: 17 },

  categoryBlock: { marginTop: Spacing.l },
  categoryHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  categoryIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTitle: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary, flex: 1 },
  categoryCount: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textTertiary,
    backgroundColor: Colors.surfaceSecondary,
    paddingHorizontal: Spacing.s,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },

  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  serviceIcon: {
    width: 54,
    height: 54,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceBody: { flex: 1 },
  serviceTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  serviceName: { fontSize: 15, fontWeight: '800', color: Colors.textPrimary, flex: 1 },
  ratingWrap: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  serviceDesc: { fontSize: 12, color: Colors.textSecondary, marginTop: 3, lineHeight: 17 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.s },
  priceText: { fontSize: 13, fontWeight: '800' },
  metaDivider: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginHorizontal: 2,
  },
  metaText: { fontSize: 11, color: Colors.textTertiary, fontWeight: '500' },
  chipRow: { flexDirection: 'row', gap: Spacing.xs, marginTop: Spacing.s },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.s,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipText: { fontSize: 10, fontWeight: '700', color: Colors.textSecondary },
  bookCol: { alignSelf: 'stretch', justifyContent: 'center' },
  bookBtn: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },

  helpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xl,
  },
  helpText: { fontSize: 12, color: Colors.textTertiary },
  helpLink: { color: SemanticColors.errands, fontWeight: '700' },
});

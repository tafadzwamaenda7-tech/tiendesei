import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { ErrandTask } from '../../src/types';
import { mockTaskers } from '../../src/data/mockData';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import {
  createUrgentAuction,
  submitBid,
  resolveAuction,
  UrgentTaskAuction,
  triggerGuaranteedResponse,
} from '../../src/services/taskAuction';

const CATEGORIES = [
  { id: 'cleaning', label: 'Cleaning', icon: 'broom', family: 'material-community' as const },
  { id: 'shopping', label: 'Shopping', icon: 'shopping', family: 'material-community' as const },
  {
    id: 'delivery',
    label: 'Delivery',
    icon: 'truck-delivery',
    family: 'material-community' as const,
  },
  { id: 'handyman', label: 'Handyman', icon: 'toolbox', family: 'material-community' as const },
  {
    id: 'childcare',
    label: 'Childcare',
    icon: 'account-group',
    family: 'material-community' as const,
  },
  { id: 'petcare', label: 'Pet Care', icon: 'paw', family: 'ionicons' as const },
];

const DURATIONS = ['1hr', '2hr', '3hr', '4hr+'];

const ADDONS = ['Inside Fridge', 'Oven Cleaning', 'Laundry', 'Ironing'];

function resolveTaskerViaAuction(
  title: string,
  budget: number
): {
  taskerId: string;
  taskerName: string;
  taskerRating: number;
  taskerAvatar: string;
  auction: UrgentTaskAuction;
} {
  const auction = createUrgentAuction(
    `TASK-${Date.now().toString(36).toUpperCase()}`,
    title,
    budget
  );

  mockTaskers.forEach((t, idx) => {
    const delay = Math.random() * auction.acceptanceWindowSec * 0.8;
    const elapsed = delay;
    if (elapsed <= auction.acceptanceWindowSec) {
      Object.assign(auction, submitBid(auction, t.id, t.name, t.rating));
      auction.bidders.forEach((b, i) => {
        b.bidTime = delay + i * 2;
      });
    }
  });

  const result = resolveAuction(auction);

  if (result.acceptedBidder) {
    const bidder = result.acceptedBidder;
    return {
      taskerId: bidder.taskerId,
      taskerName: bidder.taskerName,
      taskerRating: bidder.rating,
      taskerAvatar: bidder.taskerName
        .split(' ')
        .map((n: string) => n[0])
        .join(''),
      auction,
    };
  }

  const fallback = triggerGuaranteedResponse(auction);
  return {
    taskerId: 'fallback-001',
    taskerName: 'Tiendesei Guaranteed Tasker',
    taskerRating: 4.5,
    taskerAvatar: 'TG',
    auction: fallback,
  };
}

export default function PostTaskScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { addErrandsTask } = useApp();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState('');
  const [budget, setBudget] = useState('');
  const [addOns, setAddOns] = useState<Record<string, boolean>>({});
  const [auctionState, setAuctionState] = useState<UrgentTaskAuction | null>(null);
  const [toast, setToast] = useState('');

  const toggleAddOn = (key: string) => {
    setAddOns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePost = () => {
    const taskId = `TASK-${Date.now().toString(36).toUpperCase()}`;
    const budgetNum = parseFloat(budget) || 0;
    const durationMap: Record<string, number> = { '1hr': 1, '2hr': 2, '3hr': 3, '4hr+': 4 };
    const durationNum = durationMap[duration] || 1;

    const { taskerId, taskerName, taskerRating, taskerAvatar, auction } = resolveTaskerViaAuction(
      title || 'Custom Task',
      budgetNum
    );
    setAuctionState(auction);

    const selectedAddOns = Object.entries(addOns)
      .filter(([_, v]) => v)
      .map(([k]) => ({ name: k, price: 5 }));

    const newTask: ErrandTask = {
      id: taskId,
      serviceId: category || 'other',
      serviceName: CATEGORIES.find((c) => c.id === category)?.label || 'Other',
      category,
      title: title || 'Custom Task',
      description,
      formValues: {},
      addOns: selectedAddOns,
      schedule: date || 'Not specified',
      time: time || 'Not specified',
      duration: durationNum,
      location,
      budget: budgetNum,
      estimate: budgetNum + selectedAddOns.reduce((sum, a) => sum + a.price, 0),
      status: 'accepted',
      taskerId,
      taskerName,
      taskerRating,
      taskerAvatar,
      paymentMethod: 'ecocash',
      paidBySelf: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addErrandsTask(newTask);
    setToast('Task posted!');
    setTimeout(() => {
      router.replace({
        pathname: '/errands/checkout',
        params: {
          taskId,
          serviceName: newTask.serviceName,
          serviceId: newTask.serviceId,
          serviceColor: SemanticColors.errands,
          estimate: newTask.estimate.toFixed(2),
          basePrice: newTask.budget.toFixed(2),
          pricingModel: 'custom',
          schedule: newTask.schedule,
          location: newTask.location,
          summary: newTask.description,
        },
      });
    }, 1200);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={120} height={20} style={{ marginLeft: 16 }} />
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {toast ? (
        <View style={styles.toast}>
          <Icon name="checkmark-circle" size={18} color={Colors.white} />
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}
      {toast && auctionState ? (
        <View
          style={[
            styles.card,
            { backgroundColor: SemanticColors.errandsLight, marginTop: Spacing.s },
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.s }}>
            <Icon name="timer" size={18} color={SemanticColors.errands} />
            <Text
              style={{
                ...Typography.subhead,
                fontWeight: '700',
                color: SemanticColors.errands,
                flex: 1,
              }}
            >
              {auctionState.fallbackTriggered
                ? 'Guaranteed tasker assigned (+$5 fee)'
                : `Tasker matched via auction (${auctionState.bidders.length} bidders)`}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => safeBack('/errands')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Post a Task</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Task Details</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Clean 3-bedroom house"
            placeholderTextColor={Colors.textTertiary}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            style={[styles.input, styles.inputMultiline]}
            placeholder="Describe what you need done..."
            placeholderTextColor={Colors.textTertiary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryPill, active && styles.categoryPillActive]}
                  onPress={() => setCategory(active ? '' : cat.id)}
                >
                  <Icon
                    name={cat.icon}
                    size={16}
                    color={active ? Colors.white : SemanticColors.errands}
                    family={cat.family}
                  />
                  <Text style={[styles.categoryPillText, active && styles.categoryPillTextActive]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Add Photos</Text>
          <TouchableOpacity style={styles.photoUpload}>
            <View style={styles.photoIconWrap}>
              <Icon name="camera" size={28} color={SemanticColors.errands} />
            </View>
            <Text style={styles.photoUploadText}>Tap to add photos</Text>
            <Text style={styles.photoUploadHint}>Optional</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter task location"
            placeholderTextColor={Colors.textTertiary}
            value={location}
            onChangeText={setLocation}
          />
          <TouchableOpacity style={styles.locationLink}>
            <View style={styles.locationIconWrap}>
              <Icon name="location" size={16} color={SemanticColors.errands} />
            </View>
            <Text style={styles.locationLinkText}>Use Current Location</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Schedule</Text>
          <View style={styles.scheduleRow}>
            <TouchableOpacity style={styles.scheduleButton}>
              <Icon name="calendar" size={18} color={SemanticColors.errands} />
              <Text
                style={[
                  styles.scheduleButtonText,
                  date ? { color: Colors.textPrimary } : undefined,
                ]}
              >
                {date || 'Select date'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.scheduleButton}>
              <Icon name="time" size={18} color={SemanticColors.errands} />
              <Text
                style={[
                  styles.scheduleButtonText,
                  time ? { color: Colors.textPrimary } : undefined,
                ]}
              >
                {time || 'Select time'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Estimated Duration</Text>
          <View style={styles.durationRow}>
            {DURATIONS.map((d) => {
              const active = duration === d;
              return (
                <TouchableOpacity
                  key={d}
                  style={[styles.durationPill, active && styles.durationPillActive]}
                  onPress={() => setDuration(active ? '' : d)}
                >
                  <Text style={[styles.durationPillText, active && styles.durationPillTextActive]}>
                    {d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Your Budget</Text>
          <View style={styles.budgetRow}>
            <Text style={styles.budgetSymbol}>$</Text>
            <TextInput
              style={styles.budgetInput}
              placeholder="0.00"
              placeholderTextColor={Colors.textTertiary}
              value={budget}
              onChangeText={setBudget}
              keyboardType="numeric"
            />
          </View>
          <Text style={styles.budgetCaption}>Taskers will see your proposed budget.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Optional Add-Ons</Text>
          {ADDONS.map((addon) => (
            <View key={addon} style={styles.addonRow}>
              <Text style={styles.addonLabel}>{addon}</Text>
              <Switch
                value={!!addOns[addon]}
                onValueChange={() => toggleAddOn(addon)}
                trackColor={{ false: Colors.border, true: SemanticColors.errandsMuted }}
                thumbColor={addOns[addon] ? SemanticColors.errands : Colors.textTertiary}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.postButton} onPress={handlePost} activeOpacity={0.8}>
          <Text style={styles.postButtonText}>Post Task - ${budget || '0.00'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  toast: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.textPrimary,
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.full,
    zIndex: 100,
    gap: Spacing.s,
    ...Shadow.md,
  },
  toastText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.m,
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
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  sectionLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  input: {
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
  inputMultiline: {
    height: 110,
    paddingTop: Spacing.ms,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SemanticColors.errandsLight,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
    gap: Spacing.xs,
  },
  categoryPillActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  categoryPillText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: SemanticColors.errands,
  },
  categoryPillTextActive: {
    color: Colors.white,
  },
  photoUpload: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  photoIconWrap: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  photoUploadText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  photoUploadHint: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
  },
  locationLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
    gap: Spacing.s,
  },
  locationIconWrap: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.s,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationLinkText: {
    ...Typography.subhead,
    fontWeight: '600',
    color: SemanticColors.errands,
  },
  scheduleRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  scheduleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.s,
    minHeight: 48,
  },
  scheduleButtonText: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },
  durationRow: {
    flexDirection: 'row',
    gap: Spacing.s,
  },
  durationPill: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  durationPillActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  durationPillText: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  durationPillTextActive: {
    color: Colors.white,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.s,
    marginBottom: Spacing.s,
  },
  budgetSymbol: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginRight: Spacing.s,
  },
  budgetInput: {
    flex: 1,
    ...Typography.headline,
    padding: 0,
    color: Colors.textPrimary,
  },
  budgetCaption: {
    ...Typography.caption1,
    color: Colors.textTertiary,
  },
  addonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  addonLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  bottomBar: {
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    paddingBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  postButton: {
    height: 52,
    backgroundColor: SemanticColors.errands,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  postButtonText: {
    ...Typography.buttonPrimary,
    color: Colors.white,
  },
});

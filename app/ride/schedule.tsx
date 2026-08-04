import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';

const SURGE = 1.0;
const BASE_FARE = 5.0;
const ESTIMATED_FARE = BASE_FARE * SURGE;

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getNextSevenDays() {
  const days = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    days.push(d);
  }
  return days;
}

function generateTimeSlots() {
  const slots: { label: string; hour: number; minute: number }[] = [];
  for (let h = 6; h <= 22; h++) {
    for (let m = 0; m < 60; m += 30) {
      if (h === 22 && m > 0) break;
      const period = h >= 12 ? 'PM' : 'AM';
      const displayHour = h > 12 ? h - 12 : h === 0 ? 12 : h;
      const label = `${displayHour}:${m.toString().padStart(2, '0')} ${period}`;
      slots.push({ label, hour: h, minute: m });
    }
  }
  return slots;
}

function isSlotPast(date: Date, hour: number, minute: number): boolean {
  const now = new Date();
  if (date.toDateString() !== now.toDateString()) return false;
  const slotTime = new Date(date);
  slotTime.setHours(hour, minute, 0, 0);
  return slotTime <= now;
}

function formatDate(date: Date): string {
  const month = date.toLocaleString('en-US', { month: 'short' });
  const day = date.getDate();
  const year = date.getFullYear();
  return `${month} ${day}, ${year}`;
}

function formatDayHeader(date: Date): string {
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return 'Today';
  return DAY_NAMES[date.getDay()];
}

function formatDaySubheader(date: Date): string {
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return `${DAY_NAMES[date.getDay()]} ${date.getDate()}`;
  }
  return `${date.getDate()}`;
}

export default function ScheduleRideScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { pickup, dropoff, vehicleId } = useLocalSearchParams<{
    pickup: string;
    dropoff: string;
    vehicleId: string;
  }>();

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const days = useMemo(() => getNextSevenDays(), []);
  const timeSlots = useMemo(() => generateTimeSlots(), []);

  const [selectedDate, setSelectedDate] = useState<Date>(days[0]);
  const [selectedTime, setSelectedTime] = useState<{
    label: string;
    hour: number;
    minute: number;
  } | null>(null);

  const selectedDateLabel = formatDayHeader(selectedDate);
  const selectedDateFull = formatDate(selectedDate);
  const selectedTimeLabel = selectedTime?.label ?? '--:-- --';

  const handleSchedule = () => {
    if (!selectedTime) {
      Alert.alert('Select a time', 'Please choose a time slot for your ride.');
      return;
    }
    Alert.alert(
      'Ride Scheduled',
      `Ride scheduled for ${selectedDateFull} at ${selectedTimeLabel}. You'll be notified 10 minutes before pickup.`,
      [{ text: 'OK', onPress: () => safeBack() }]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={120} height={20} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 44 }} />
        </View>
        <View style={{ paddingHorizontal: Spacing.l, paddingTop: Spacing.l }}>
          <SkeletonLoader width={40} height={14} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={80} borderRadius={8} style={{ marginBottom: Spacing.l }} />
          <SkeletonLoader width={40} height={14} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={200} borderRadius={8} style={{ marginBottom: Spacing.l }} />
          <SkeletonLoader width={60} height={14} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={200} borderRadius={8} style={{ marginBottom: Spacing.l }} />
          <SkeletonLoader height={52} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => safeBack()} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Schedule Ride</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Date Picker */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>DATE</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateRow}
            >
              {days.map((day) => {
                const isSelected = day.toDateString() === selectedDate.toDateString();
                const isToday = day.toDateString() === new Date().toDateString();
                return (
                  <TouchableOpacity
                    key={day.toDateString()}
                    style={[styles.dateCard, isSelected && styles.dateCardActive]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedDate(day)}
                  >
                    <Text style={[styles.dateCardDay, isSelected && styles.dateCardDayActive]}>
                      {isToday ? 'Today' : DAY_NAMES[day.getDay()]}
                    </Text>
                    <Text style={[styles.dateCardNum, isSelected && styles.dateCardNumActive]}>
                      {day.getDate()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Time Picker */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>TIME</Text>
            <View style={styles.timeGrid}>
              {timeSlots.map((slot) => {
                const past = isSlotPast(selectedDate, slot.hour, slot.minute);
                const isSelected =
                  selectedTime?.label === slot.label &&
                  selectedTime?.hour === slot.hour &&
                  selectedTime?.minute === slot.minute;
                return (
                  <TouchableOpacity
                    key={slot.label}
                    style={[
                      styles.timeSlot,
                      isSelected && styles.timeSlotActive,
                      past && styles.timeSlotDisabled,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => !past && setSelectedTime(slot)}
                    disabled={past}
                  >
                    <Text
                      style={[
                        styles.timeSlotText,
                        isSelected && styles.timeSlotTextActive,
                        past && styles.timeSlotTextDisabled,
                      ]}
                    >
                      {slot.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>SUMMARY</Text>
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryIconWrap}>
                  <Icon name="calendar" size={14} color={Colors.info} />
                </View>
                <Text style={styles.summaryText}>{selectedDateFull}</Text>
              </View>
              <View style={styles.summaryRow}>
                <View style={styles.summaryIconWrap}>
                  <Icon name="time" size={14} color={Colors.info} />
                </View>
                <Text style={styles.summaryText}>{selectedTimeLabel}</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <View style={styles.summaryIconWrap}>
                  <Icon name="location" size={14} color={Colors.success} />
                </View>
                <Text style={styles.summaryText} numberOfLines={1}>
                  {pickup || 'No pickup set'}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <View style={styles.summaryIconWrap}>
                  <Icon name="location" size={14} color={Colors.error} />
                </View>
                <Text style={styles.summaryText} numberOfLines={1}>
                  {dropoff || 'No dropoff set'}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryFareLabel}>Estimated fare</Text>
                <Text style={styles.summaryFare}>${ESTIMATED_FARE.toFixed(2)}</Text>
              </View>
            </View>
          </View>

          {/* Schedule Button */}
          <TouchableOpacity
            style={[styles.scheduleBtn, !selectedTime && styles.scheduleBtnDisabled]}
            activeOpacity={0.85}
            disabled={!selectedTime}
            onPress={handleSchedule}
          >
            <Text style={styles.scheduleBtnText}>Schedule Ride</Text>
          </TouchableOpacity>

          {/* Book Now Link */}
          <TouchableOpacity
            style={styles.bookNowLink}
            activeOpacity={0.7}
            onPress={() => safeBack()}
          >
            <Text style={styles.bookNowText}>Book Now Instead</Text>
          </TouchableOpacity>

          <View style={{ height: Spacing.xl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },

  /* Header */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    ...Typography.largeTitle,
    fontSize: 20,
  },
  headerSpacer: { width: 44 },

  /* Scroll */
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xl },

  /* Sections */
  section: { marginTop: Spacing.l, paddingHorizontal: Spacing.l },
  sectionLabel: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.s,
  },

  /* Date Cards */
  dateRow: { gap: Spacing.s, paddingVertical: Spacing.xs },
  dateCard: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    paddingHorizontal: Spacing.ms,
    minWidth: 64,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  dateCardActive: { backgroundColor: Colors.info, borderColor: Colors.info },
  dateCardDay: {
    ...Typography.caption2,
    color: Colors.textTertiary,
    marginBottom: Spacing.xxs,
  },
  dateCardDayActive: { color: 'rgba(255,255,255,0.8)' },
  dateCardNum: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  dateCardNumActive: { color: Colors.white },

  /* Time Grid */
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.s,
  },
  timeSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    paddingHorizontal: Spacing.ms,
    minHeight: 44,
    minWidth: '22%',
    flexGrow: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  timeSlotActive: { backgroundColor: Colors.info, borderColor: Colors.info },
  timeSlotDisabled: { opacity: 0.35 },
  timeSlotText: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
  },
  timeSlotTextActive: { color: Colors.white },
  timeSlotTextDisabled: { color: Colors.textTertiary },

  /* Summary */
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    gap: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m },
  summaryIconWrap: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryText: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    flex: 1,
  },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  summaryFareLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  summaryFare: {
    ...Typography.priceLarge,
    color: Colors.textPrimary,
  },

  /* Schedule Button */
  scheduleBtn: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.xl,
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleBtnDisabled: { opacity: 0.4 },
  scheduleBtnText: {
    ...Typography.buttonPrimary,
  },

  /* Book Now */
  bookNowLink: {
    marginTop: Spacing.m,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  bookNowText: {
    ...Typography.subhead,
    color: Colors.info,
    fontWeight: '600',
  },
});

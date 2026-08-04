import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';

const MOCK_CONTACTS = [
  { id: '1', name: 'Tendai M.', phone: '077 234 5678', initials: 'TM' },
  { id: '2', name: 'Grace K.', phone: '077 345 6789', initials: 'GK' },
  { id: '3', name: 'Joseph N.', phone: '077 456 7890', initials: 'JN' },
  { id: '4', name: 'Ruth M.', phone: '077 567 8901', initials: 'RM' },
  { id: '5', name: 'Devon C.', phone: '077 678 9012', initials: 'DC' },
];

const DURATION_OPTIONS = [
  { id: '15', label: '15 minutes' },
  { id: '30', label: '30 minutes' },
  { id: 'ride', label: 'Until ride ends' },
];

export default function ShareLocationScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { activeRide } = useApp();
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [selectedDuration, setSelectedDuration] = useState('ride');

  const allSelected = selectedContacts.length === MOCK_CONTACTS.length;

  const toggleContact = useCallback((id: string) => {
    setSelectedContacts((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }, []);

  const toggleAll = useCallback(() => {
    if (allSelected) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(MOCK_CONTACTS.map((c) => c.id));
    }
  }, [allSelected]);

  const etaFormatted = useMemo(() => {
    if (!activeRide) return '';
    const min = Math.floor(activeRide.etaSeconds / 60);
    const sec = activeRide.etaSeconds % 60;
    return `${min}:${sec.toString().padStart(2, '0')}`;
  }, [activeRide]);

  const handleSend = useCallback(() => {
    if (selectedContacts.length === 0) {
      Alert.alert(
        'No contacts selected',
        'Please select at least one contact to share your location.'
      );
      return;
    }
    const names = MOCK_CONTACTS.filter((c) => selectedContacts.includes(c.id))
      .map((c) => c.name)
      .join(', ');
    Alert.alert(
      'Live location shared',
      `Live location shared with ${names}. They can track your ride in real-time.`,
      [{ text: 'OK', onPress: () => safeBack() }]
    );
  }, [selectedContacts, router]);

  const handleCopyLink = useCallback(() => {
    Alert.alert('Link copied to clipboard');
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <SkeletonLoader width={44} height={44} borderRadius={22} />
          <SkeletonLoader width={160} height={20} style={{ marginHorizontal: 'auto' }} />
          <View style={{ width: 44 }} />
        </View>
        <View style={s.scrollContent}>
          <SkeletonLoader height={160} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader width={100} height={18} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={300} borderRadius={8} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={52} borderRadius={8} />
        </View>
      </SafeAreaView>
    );
  }

  // Empty state
  if (!activeRide) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Share Live Location</Text>
          <View style={s.headerSpacer} />
        </View>
        <View style={s.emptyContainer}>
          <View style={s.emptyIconWrap}>
            <Icon name="location" size={32} color={Colors.textTertiary} />
          </View>
          <Text style={s.emptyTitle}>No active ride to share</Text>
          <Text style={s.emptySubtitle}>
            Book a ride first, then share your live location with friends and family.
          </Text>
          <TouchableOpacity
            style={s.bookBtn}
            activeOpacity={0.8}
            onPress={() => router.replace('/')}
          >
            <Text style={s.bookBtnText}>Book a Ride</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Share Live Location</Text>
        <View style={s.headerSpacer} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Ride Summary */}
        <View style={s.card}>
          <View style={s.cardHeader}>
            <View style={s.cardHeaderIconWrap}>
              <Icon name="car" size={16} color={Colors.info} />
            </View>
            <Text style={s.cardHeaderText}>Current Ride</Text>
          </View>

          <View style={s.routeRow}>
            <View style={s.routeTimeline}>
              <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
              <View style={s.routeLine} />
              <View style={[s.routeDot, { backgroundColor: Colors.error }]} />
            </View>
            <View style={s.routeTextCol}>
              <Text style={s.routeLabel}>Pickup</Text>
              <Text style={s.routeValue}>{activeRide.pickup}</Text>
              <View style={{ height: Spacing.s }} />
              <Text style={s.routeLabel}>Drop-off</Text>
              <Text style={s.routeValue}>{activeRide.dropoff}</Text>
            </View>
          </View>

          <View style={s.cardDivider} />

          <View style={s.driverRow}>
            <View style={s.driverAvatar}>
              <Text style={s.driverInitials}>{activeRide.driver?.initials || '?'}</Text>
            </View>
            <View style={s.driverInfo}>
              <Text style={s.driverName}>{activeRide.driver?.name || 'Driver'}</Text>
              <Text style={s.driverVehicle}>{activeRide.driver?.vehicle || 'Vehicle'}</Text>
            </View>
            <View style={s.etaBadge}>
              <Icon name="time" size={12} color={Colors.info} />
              <Text style={s.etaText}>{etaFormatted}</Text>
            </View>
          </View>
        </View>

        {/* Share With */}
        <Text style={s.sectionTitle}>Share with</Text>
        <View style={s.card}>
          {/* Select All */}
          <TouchableOpacity style={s.selectRow} activeOpacity={0.7} onPress={toggleAll}>
            <View style={[s.checkbox, allSelected && s.checkboxActive]}>
              {allSelected && <Icon name="checkmark" size={14} color={Colors.white} />}
            </View>
            <Text style={s.selectLabel}>Select All</Text>
          </TouchableOpacity>

          <View style={s.cardDivider} />

          {MOCK_CONTACTS.map((contact, index) => {
            const isSelected = selectedContacts.includes(contact.id);
            return (
              <React.Fragment key={contact.id}>
                {index > 0 && <View style={s.cardDivider} />}
                <TouchableOpacity
                  style={s.contactRow}
                  activeOpacity={0.7}
                  onPress={() => toggleContact(contact.id)}
                >
                  <View style={s.contactLeft}>
                    <View style={s.contactAvatar}>
                      <Text style={s.contactInitials}>{contact.initials}</Text>
                    </View>
                    <View>
                      <Text style={s.contactName}>{contact.name}</Text>
                      <Text style={s.contactPhone}>{contact.phone}</Text>
                    </View>
                  </View>
                  <View style={[s.checkbox, isSelected && s.checkboxActive]}>
                    {isSelected && <Icon name="checkmark" size={14} color={Colors.white} />}
                  </View>
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        {/* Duration */}
        <Text style={s.sectionTitle}>Share duration</Text>
        <View style={s.durationRow}>
          {DURATION_OPTIONS.map((option) => {
            const isActive = selectedDuration === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[s.durationCard, isActive && s.durationCardActive]}
                activeOpacity={0.7}
                onPress={() => setSelectedDuration(option.id)}
              >
                {isActive && <Icon name="checkmark-circle" size={16} color={Colors.white} />}
                <Text style={[s.durationLabel, isActive && s.durationLabelActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Send Button */}
        <TouchableOpacity style={s.sendBtn} activeOpacity={0.85} onPress={handleSend}>
          <Icon name="send" size={18} color={Colors.white} />
          <Text style={s.sendBtnText}>Send Live Location</Text>
        </TouchableOpacity>

        {/* Copy Link */}
        <View style={s.card}>
          <View style={s.copyRow}>
            <View style={s.copyLeft}>
              <View style={s.copyIconWrap}>
                <Icon name="link" size={16} color={Colors.info} />
              </View>
              <View style={s.copyTextCol}>
                <Text style={s.copyLabel}>Copy ride link</Text>
                <Text style={s.copySubtext}>Anyone with the link can view your trip</Text>
              </View>
            </View>
            <TouchableOpacity style={s.copyBtn} activeOpacity={0.7} onPress={handleCopyLink}>
              <Text style={s.copyBtnText}>Copy</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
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

  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: Spacing.l, paddingBottom: Spacing.xl },

  // Empty state
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  emptyIconWrap: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  emptyTitle: {
    ...Typography.title3,
    textAlign: 'center',
    marginBottom: Spacing.s,
  },
  emptySubtitle: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 22,
  },
  bookBtn: {
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    height: 52,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnText: { ...Typography.buttonPrimary },

  // Card
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  cardHeaderIconWrap: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: { ...Typography.subhead, color: Colors.info, fontWeight: '600' },
  cardDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
    marginVertical: Spacing.m,
  },

  // Route
  routeRow: { flexDirection: 'row' },
  routeTimeline: { alignItems: 'center', marginRight: Spacing.m },
  routeDot: { width: 10, height: 10, borderRadius: 5 },
  routeLine: { width: 1.5, height: 24, backgroundColor: Colors.border, marginVertical: 3 },
  routeTextCol: { flex: 1 },
  routeLabel: { ...Typography.caption2, color: Colors.textTertiary },
  routeValue: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '500', marginTop: 2 },

  // Driver
  driverRow: { flexDirection: 'row', alignItems: 'center' },
  driverAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  driverInitials: { ...Typography.headline, color: Colors.white, fontSize: 14 },
  driverInfo: { flex: 1 },
  driverName: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  driverVehicle: { ...Typography.caption1, color: Colors.textSecondary, marginTop: 1 },
  etaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    gap: Spacing.xxs,
  },
  etaText: { ...Typography.caption1, color: Colors.info, fontWeight: '600' },

  // Section title
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginTop: Spacing.xl,
    marginBottom: Spacing.s,
    marginLeft: Spacing.xxs,
  },

  // Contacts
  selectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    minHeight: 44,
  },
  selectLabel: { ...Typography.subhead, color: Colors.textSecondary, fontWeight: '500' },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.xs,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: Colors.info,
    borderColor: Colors.info,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  contactLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m, flex: 1 },
  contactAvatar: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactInitials: { ...Typography.headline, fontSize: 14, color: Colors.textPrimary },
  contactName: { ...Typography.subhead, fontWeight: '500', color: Colors.textPrimary },
  contactPhone: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1 },

  // Duration
  durationRow: { flexDirection: 'row', gap: Spacing.s },
  durationCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    gap: Spacing.xs,
    minHeight: 52,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  durationCardActive: {
    backgroundColor: Colors.info,
    borderColor: Colors.info,
  },
  durationLabel: { ...Typography.caption1, color: Colors.textSecondary, fontWeight: '500' },
  durationLabelActive: { color: Colors.white },

  // Send
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    height: 52,
    marginTop: Spacing.xl,
    gap: Spacing.s,
  },
  sendBtnText: { ...Typography.buttonPrimary },

  // Copy link
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  copyLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.m, flex: 1 },
  copyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyTextCol: { flex: 1 },
  copyLabel: { ...Typography.subhead, fontWeight: '500', color: Colors.textPrimary },
  copySubtext: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1 },
  copyBtn: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyBtnText: { ...Typography.caption1, fontWeight: '600', color: Colors.info },
});

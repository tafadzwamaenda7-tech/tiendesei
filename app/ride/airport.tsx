import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  Alert,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';

const AIRLINES = [
  'Air Zimbabwe',
  'South African Airways',
  'Kenya Airways',
  'Emirates',
  'Qatar Airways',
];

const TIME_SLOTS = [
  '5:00 AM',
  '6:00 AM',
  '7:00 AM',
  '8:00 AM',
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:00 PM',
  '2:00 PM',
  '3:00 PM',
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
];

const AIRPORT = 'Robert Mugabe International Airport';

const VEHICLE_OPTIONS = [
  { name: 'Sedan', icon: 'car', bags: '0-2 bags', fare: 12 },
  { name: 'XL', icon: 'suv', bags: '3-4 bags', fare: 18 },
  { name: 'Truck', icon: 'truck', bags: '5+ bags', fare: 25 },
];

function getRecommendedVehicle(bags: number) {
  if (bags <= 2) return VEHICLE_OPTIONS[0];
  if (bags <= 4) return VEHICLE_OPTIONS[1];
  return VEHICLE_OPTIONS[2];
}

export function AirportRideScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();

  const [selectedAirline, setSelectedAirline] = useState('');
  const [flightNumber, setFlightNumber] = useState('');
  const [flightType, setFlightType] = useState<'arrival' | 'departure'>('arrival');
  const [trackFlight, setTrackFlight] = useState(false);
  const [pickup, setPickup] = useState('');
  const [dropoff, setDropoff] = useState('');
  const [bags, setBags] = useState(0);
  const [extraLuggage, setExtraLuggage] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');

  const vehicle = getRecommendedVehicle(bags);
  const baseFare = vehicle.fare;
  const luggageFee = extraLuggage ? 5 : 0;
  const estimatedFare = baseFare + luggageFee;

  const isArrival = flightType === 'arrival';

  const pickupValue = isArrival ? AIRPORT : pickup;
  const dropoffValue = isArrival ? dropoff : AIRPORT;

  const canBook =
    selectedAirline &&
    flightNumber.trim() &&
    pickupValue.trim() &&
    dropoffValue.trim() &&
    (isArrival || selectedTime);

  const handleBook = () => {
    if (!canBook) {
      Alert.alert('Incomplete', 'Please fill in all required fields.');
      return;
    }

    Alert.alert(
      'Book Airport Ride',
      `Confirm airport ride with ${selectedAirline} flight ${flightNumber}?\n\nEstimated fare: $${estimatedFare.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: () => safeBack() },
      ]
    );
  };

  const decrementBags = () => setBags((b) => Math.max(0, b - 1));
  const incrementBags = () => setBags((b) => Math.min(6, b + 1));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => safeBack()} activeOpacity={0.7}>
            <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Airport Ride</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionLabel}>
            <Icon name="airplane" size={14} color={Colors.info} />
            <Text style={styles.sectionLabelText}>Flight Information</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Airline</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pillsRow}
            >
              {AIRLINES.map((airline) => {
                const selected = selectedAirline === airline;
                return (
                  <TouchableOpacity
                    key={airline}
                    style={[styles.pill, selected && styles.pillSelected]}
                    activeOpacity={0.7}
                    onPress={() => setSelectedAirline(airline)}
                  >
                    <Text style={[styles.pillText, selected && styles.pillTextSelected]}>
                      {airline}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <View style={styles.fieldSpacer} />
            <Text style={styles.fieldLabel}>Flight Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. AZ 123"
              placeholderTextColor={Colors.textTertiary}
              value={flightNumber}
              onChangeText={setFlightNumber}
              autoCapitalize="characters"
            />

            <View style={styles.fieldSpacer} />
            <Text style={styles.fieldLabel}>Flight Type</Text>
            <View style={styles.toggleRow}>
              <TouchableOpacity
                style={[styles.typeCard, isArrival && styles.typeCardActive]}
                activeOpacity={0.7}
                onPress={() => setFlightType('arrival')}
              >
                <Icon
                  name="airplane"
                  size={20}
                  color={isArrival ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.typeCardText, isArrival && styles.typeCardTextActive]}>
                  Arrival
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeCard, !isArrival && styles.typeCardActive]}
                activeOpacity={0.7}
                onPress={() => setFlightType('departure')}
              >
                <Icon
                  name="arrow-forward"
                  size={20}
                  color={!isArrival ? Colors.white : Colors.textSecondary}
                />
                <Text style={[styles.typeCardText, !isArrival && styles.typeCardTextActive]}>
                  Departure
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {isArrival ? (
            <View style={styles.card}>
              <Text style={styles.fieldLabel}>Arrival Date & Time</Text>
              <View style={styles.dateDisplay}>
                <Icon name="time" size={16} color={Colors.info} />
                <Text style={styles.dateDisplayText}>Jul 28, 2026 at 3:45 PM</Text>
              </View>

              <View style={styles.fieldSpacer} />
              <View style={styles.toggleRow}>
                <View style={styles.toggleLeft}>
                  <Text style={styles.toggleLabel}>Track flight</Text>
                </View>
                <Switch
                  value={trackFlight}
                  onValueChange={setTrackFlight}
                  trackColor={{ false: Colors.border, true: Colors.infoMuted }}
                  thumbColor={trackFlight ? Colors.info : Colors.textMuted}
                />
              </View>
              {trackFlight && (
                <View style={styles.infoBanner}>
                  <Icon name="information-circle" size={14} color={Colors.info} />
                  <Text style={styles.infoBannerText}>
                    Driver will be notified when your flight lands
                  </Text>
                </View>
              )}

              <View style={styles.fieldSpacer} />
              <Text style={styles.fieldLabel}>Pickup</Text>
              <View style={styles.locationRow}>
                <Icon name="airplane" size={16} color={Colors.info} />
                <Text style={styles.locationText}>{AIRPORT}</Text>
              </View>

              <View style={styles.fieldSpacer} />
              <Text style={styles.fieldLabel}>Dropoff</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter destination"
                placeholderTextColor={Colors.textTertiary}
                value={dropoff}
                onChangeText={setDropoff}
              />
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.fieldLabel}>Departure Time</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.timeSlotsRow}
              >
                {TIME_SLOTS.map((time) => {
                  const selected = selectedTime === time;
                  return (
                    <TouchableOpacity
                      key={time}
                      style={[styles.timeSlot, selected && styles.timeSlotSelected]}
                      activeOpacity={0.7}
                      onPress={() => setSelectedTime(time)}
                    >
                      <Text style={[styles.timeSlotText, selected && styles.timeSlotTextSelected]}>
                        {time}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.fieldSpacer} />
              <Text style={styles.fieldLabel}>Pickup</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter pickup location"
                placeholderTextColor={Colors.textTertiary}
                value={pickup}
                onChangeText={setPickup}
              />

              <View style={styles.fieldSpacer} />
              <Text style={styles.fieldLabel}>Dropoff</Text>
              <View style={styles.locationRow}>
                <Icon name="airplane" size={16} color={Colors.info} />
                <Text style={styles.locationText}>{AIRPORT}</Text>
              </View>
            </View>
          )}

          <View style={styles.sectionLabel}>
            <Icon name="briefcase" size={14} color={Colors.info} />
            <Text style={styles.sectionLabelText}>Luggage</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.fieldLabel}>Number of bags</Text>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={[styles.counterBtn, bags === 0 && styles.counterBtnDisabled]}
                activeOpacity={0.7}
                onPress={decrementBags}
                disabled={bags === 0}
              >
                <Icon
                  name="remove"
                  size={18}
                  color={bags === 0 ? Colors.textMuted : Colors.textPrimary}
                />
              </TouchableOpacity>
              <Text style={styles.counterValue}>{bags}</Text>
              <TouchableOpacity
                style={[styles.counterBtn, bags === 6 && styles.counterBtnDisabled]}
                activeOpacity={0.7}
                onPress={incrementBags}
                disabled={bags === 6}
              >
                <Icon
                  name="add"
                  size={18}
                  color={bags === 6 ? Colors.textMuted : Colors.textPrimary}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.fieldSpacer} />
            <View style={styles.toggleRow}>
              <View style={styles.toggleLeft}>
                <Icon name="warning" size={16} color={Colors.warning} />
                <Text style={styles.toggleLabel}>Extra luggage</Text>
              </View>
              <Switch
                value={extraLuggage}
                onValueChange={setExtraLuggage}
                trackColor={{ false: Colors.border, true: Colors.infoMuted }}
                thumbColor={extraLuggage ? Colors.info : Colors.textMuted}
              />
            </View>
          </View>

          <View style={styles.sectionLabel}>
            <Icon name="car" size={14} color={Colors.info} />
            <Text style={styles.sectionLabelText}>Vehicle</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.fieldLabel}>
              Recommended for {bags} bag{bags !== 1 ? 's' : ''}
            </Text>
            <View style={styles.vehicleCard}>
              <View style={styles.vehicleIconWrap}>
                <Icon
                  name={vehicle.icon}
                  size={28}
                  color={Colors.info}
                  family="material-community"
                />
              </View>
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleName}>{vehicle.name}</Text>
                <Text style={styles.vehicleMeta}>{vehicle.bags} -- ETA 4 min</Text>
              </View>
              <Text style={styles.vehicleFare}>${baseFare}</Text>
            </View>
          </View>

          <View style={styles.sectionLabel}>
            <Icon name="receipt" size={14} color={Colors.info} />
            <Text style={styles.sectionLabelText}>Summary</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Route</Text>
              <Text style={styles.summaryValue} numberOfLines={1}>
                {pickupValue || '---'} to {dropoffValue || '---'}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Flight</Text>
              <Text style={styles.summaryValue}>
                {selectedAirline ? `${selectedAirline} ${flightNumber || '---'}` : '---'}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Type</Text>
              <Text style={styles.summaryValue}>{isArrival ? 'Arrival' : 'Departure'}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Bags</Text>
              <Text style={styles.summaryValue}>
                {bags}
                {extraLuggage ? ' (extra luggage)' : ''}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Vehicle</Text>
              <Text style={styles.summaryValue}>{vehicle.name}</Text>
            </View>
            {extraLuggage && (
              <>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Extra luggage fee</Text>
                  <Text style={styles.summaryValue}>+$5.00</Text>
                </View>
              </>
            )}
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryTotal}>Estimated Fare</Text>
              <Text style={styles.summaryTotalValue}>${estimatedFare.toFixed(2)}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.bookBtn, !canBook && styles.bookBtnDisabled]}
            activeOpacity={0.85}
            onPress={handleBook}
            disabled={!canBook}
          >
            <Icon name="airplane" size={18} color={Colors.white} />
            <Text style={styles.bookBtnText}>Book Airport Ride</Text>
          </TouchableOpacity>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

export default AirportRideScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.ms,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.title2,
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: { width: 44 },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.l, paddingBottom: Spacing.xxxl },

  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.ms,
    marginTop: Spacing.l,
  },
  sectionLabelText: {
    ...Typography.caption2,
    color: Colors.textTertiary,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ml,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },

  fieldLabel: {
    ...Typography.footnote,
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
  },
  input: {
    ...Typography.body,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  fieldSpacer: { height: Spacing.m },

  pillsRow: {
    gap: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  pill: {
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    minHeight: 44,
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: Colors.info,
  },
  pillText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  pillTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.s,
    minHeight: 44,
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
  },
  toggleLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
  },

  toggle: {
    width: 44,
    height: 26,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.border,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleActive: { backgroundColor: Colors.info },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.white,
    ...Shadow.xs,
  },
  toggleKnobActive: { alignSelf: 'flex-end' },

  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    marginTop: Spacing.s,
  },
  infoBannerText: {
    ...Typography.footnote,
    color: Colors.info,
    flex: 1,
  },

  typeCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    minHeight: 52,
  },
  typeCardActive: {
    backgroundColor: Colors.info,
  },
  typeCardText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  typeCardTextActive: {
    color: Colors.white,
  },

  dateDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    minHeight: 48,
  },
  dateDisplayText: {
    ...Typography.subhead,
    color: Colors.info,
    fontWeight: '600',
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    minHeight: 48,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  locationText: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    flex: 1,
  },

  timeSlotsRow: {
    gap: Spacing.s,
    paddingVertical: Spacing.xs,
  },
  timeSlot: {
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    minWidth: 80,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  timeSlotSelected: {
    backgroundColor: Colors.info,
  },
  timeSlotText: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  timeSlotTextSelected: {
    color: Colors.white,
    fontWeight: '600',
  },

  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xl,
  },
  counterBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnDisabled: {
    opacity: 0.4,
  },
  counterValue: {
    ...Typography.title3,
    minWidth: 36,
    textAlign: 'center',
  },

  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
  },
  vehicleIconWrap: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleInfo: { flex: 1 },
  vehicleName: {
    ...Typography.headline,
    color: Colors.info,
  },
  vehicleMeta: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  vehicleFare: {
    ...Typography.price,
    color: Colors.info,
  },

  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  summaryLabel: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },
  summaryValue: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '500',
    maxWidth: '60%',
    textAlign: 'right',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  summaryTotal: {
    ...Typography.headline,
    paddingTop: Spacing.s,
  },
  summaryTotalValue: {
    ...Typography.title3,
    color: Colors.primary,
    paddingTop: Spacing.s,
  },

  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.info,
    borderRadius: BorderRadius.m,
    height: 52,
    gap: Spacing.s,
    marginTop: Spacing.m,
  },
  bookBtnDisabled: {
    opacity: 0.5,
  },
  bookBtnText: {
    ...Typography.buttonPrimary,
  },

  bottomSpacer: { height: Spacing.xl },
});

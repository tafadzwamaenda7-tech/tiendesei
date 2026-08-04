import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import Colors from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';

const SOUND_OPTIONS: Record<string, { label: string; icon: string } & Record<string, string>> = {
  buttonClick: {
    label: 'Button Click',
    icon: 'finger-print',
    click: 'click',
    pop: 'pop',
    tap: 'tap',
    soft: 'soft',
    none: 'none',
  },
  notification: {
    label: 'Notifications',
    icon: 'notifications',
    ding: 'ding',
    chime: 'chime',
    bell: 'bell',
    soft: 'soft',
    none: 'none',
  },
  orderConfirmation: {
    label: 'Order Confirmation',
    icon: 'cash-register',
    success: 'success',
    cheer: 'cheer',
    celebration: 'celebration',
    soft: 'soft',
    none: 'none',
  },
  rideArrival: {
    label: 'Ride Arrival',
    icon: 'car',
    horn: 'horn',
    bell: 'bell',
    soft: 'soft',
    none: 'none',
  },
  paymentSuccess: {
    label: 'Payment Success',
    icon: 'card',
    cash_register: 'cash register',
    success: 'success',
    soft: 'soft',
    none: 'none',
  },
  error: { label: 'Errors', icon: 'alert-circle', buzzer: 'buzzer', soft: 'soft', none: 'none' },
  qrScan: {
    label: 'QR Scan',
    icon: 'qr-code',
    beep: 'beep',
    success: 'success',
    soft: 'soft',
    none: 'none',
  },
};

export default function SoundHapticsScreen() {
  const safeBack = useSafeBack();
  const { soundSettings, hapticSettings, updateSoundSettings, updateHapticSettings } = useApp();

  const [sound, setSound] = useState(soundSettings);
  const [haptic, setHaptic] = useState(hapticSettings);

  useEffect(() => {
    updateSoundSettings(sound);
  }, [sound]);

  useEffect(() => {
    updateHapticSettings(haptic);
  }, [haptic]);

  const soundPresets = [
    { label: 'click', value: 'click' },
    { label: 'pop', value: 'pop' },
    { label: 'tap', value: 'tap' },
    { label: 'soft', value: 'soft' },
    { label: 'none', value: 'none' },
  ];

  const notificationPresets = [
    { label: 'ding', value: 'ding' },
    { label: 'chime', value: 'chime' },
    { label: 'bell', value: 'bell' },
    { label: 'soft', value: 'soft' },
    { label: 'none', value: 'none' },
  ];

  const confirmationPresets = [
    { label: 'success', value: 'success' },
    { label: 'cheer', value: 'cheer' },
    { label: 'celebration', value: 'celebration' },
    { label: 'soft', value: 'soft' },
    { label: 'none', value: 'none' },
  ];

  const getPresets = (key: keyof typeof SOUND_OPTIONS) => {
    if (key === 'buttonClick') return soundPresets;
    if (key === 'notification') return notificationPresets;
    if (key === 'orderConfirmation') return confirmationPresets;
    if (key === 'rideArrival')
      return [
        { label: 'horn', value: 'horn' },
        { label: 'bell', value: 'bell' },
        { label: 'soft', value: 'soft' },
        { label: 'none', value: 'none' },
      ];
    if (key === 'paymentSuccess')
      return [
        { label: 'cash register', value: 'cash_register' },
        { label: 'success', value: 'success' },
        { label: 'soft', value: 'soft' },
        { label: 'none', value: 'none' },
      ];
    if (key === 'error')
      return [
        { label: 'buzzer', value: 'buzzer' },
        { label: 'soft', value: 'soft' },
        { label: 'none', value: 'none' },
      ];
    return soundPresets;
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Sound & Haptics</Text>
        <TouchableOpacity
          onPress={() => {
            setSound({
              buttonClick: 'click',
              notification: 'ding',
              orderConfirmation: 'success',
              rideArrival: 'bell',
              paymentSuccess: 'success',
              error: 'soft',
              qrScan: 'beep',
            });
            setHaptic({
              buttonTap: true,
              addToCart: true,
              orderPlaced: true,
              toggleSwitch: true,
              notification: true,
              qrScan: true,
            });
          }}
          style={s.resetBtn}
          activeOpacity={0.7}
        >
          <Icon name="refresh" size={18} color={Colors.textTertiary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={s.sectionTitle}>Sound Settings</Text>

        {Object.entries(SOUND_OPTIONS).map(([key, opt]) => {
          const presets = getPresets(key as keyof typeof SOUND_OPTIONS);
          return (
            <View key={key} style={s.settingGroup}>
              <View style={s.settingHeader}>
                <View style={s.settingIconWrap}>
                  <Icon name={opt.icon} size={18} color={Colors.primary} />
                </View>
                <Text style={s.settingLabel}>{opt.label}</Text>
              </View>
              <View style={s.presetRow}>
                {presets.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    style={[
                      s.presetOption,
                      sound[key as keyof typeof sound] === p.value && s.presetOptionActive,
                    ]}
                    onPress={() => setSound({ ...sound, [key]: p.value })}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        s.presetText,
                        sound[key as keyof typeof sound] === p.value && s.presetTextActive,
                      ]}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}

        <Text style={s.sectionTitle}>Haptic Settings</Text>
        <View style={s.settingGroup}>
          <ToggleRow
            label="Button Tap"
            value={haptic.buttonTap}
            onValueChange={(v) => setHaptic({ ...haptic, buttonTap: v })}
          />
          <ToggleRow
            label="Add to Cart"
            value={haptic.addToCart}
            onValueChange={(v) => setHaptic({ ...haptic, addToCart: v })}
          />
          <ToggleRow
            label="Order Placed"
            value={haptic.orderPlaced}
            onValueChange={(v) => setHaptic({ ...haptic, orderPlaced: v })}
          />
          <ToggleRow
            label="Toggle Switches"
            value={haptic.toggleSwitch}
            onValueChange={(v) => setHaptic({ ...haptic, toggleSwitch: v })}
          />
          <ToggleRow
            label="Notifications"
            value={haptic.notification}
            onValueChange={(v) => setHaptic({ ...haptic, notification: v })}
            last
          />
          <ToggleRow
            label="QR Scan"
            value={haptic.qrScan}
            onValueChange={(v) => setHaptic({ ...haptic, qrScan: v })}
            last
          />
        </View>
      </ScrollView>

      <View style={s.footer}>
        <Button title="Save Settings" onPress={() => safeBack()} style={{ width: '100%' }} />
      </View>
    </SafeAreaView>
  );
}

function ToggleRow({
  label,
  value,
  onValueChange,
  last = false,
}: {
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  last?: boolean;
}) {
  return (
    <View style={[s.toggleRow, !last && s.toggleRowDivider]}>
      <Text style={s.toggleLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: Colors.border, true: '#004D40' + '40' }}
        thumbColor={value ? '#004D40' : Colors.white}
      />
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  resetBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },

  sectionTitle: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.m,
    marginLeft: Spacing.xxs,
  },

  settingGroup: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  settingIconWrap: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: { ...Typography.subhead, color: Colors.textPrimary },

  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  presetOption: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetOptionActive: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary },
  presetText: { ...Typography.caption1, color: Colors.textSecondary },
  presetTextActive: { color: Colors.primary, fontWeight: '600' },

  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  toggleRowDivider: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  toggleLabel: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },

  footer: {
    padding: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
});

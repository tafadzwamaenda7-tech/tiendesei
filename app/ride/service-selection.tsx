import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { haptics } from '../../src/utils/haptics';

interface ServiceDef {
  id: string;
  icon: string;
  iconFamily: 'ionicons' | 'material-community';
  label: string;
  color: string;
  route: string;
}

const SERVICES: ServiceDef[] = [
  {
    id: 'people',
    icon: 'car',
    iconFamily: 'ionicons',
    label: 'People',
    color: SemanticColors.ride,
    route: '/ride/people-transport',
  },
  {
    id: 'kombi',
    icon: 'bus',
    iconFamily: 'material-community',
    label: 'Kombi',
    color: '#D97706',
    route: '/ride/kombi',
  },
  {
    id: 'parcel',
    icon: 'truck-outline',
    iconFamily: 'material-community',
    label: 'Parcel',
    color: '#4CAF50',
    route: '/ride/parcel',
  },
];

export default function ServiceSelectionScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();

  const handleSelect = (svc: ServiceDef) => {
    haptics.impact('medium');
    router.push(svc.route as never);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => safeBack()} style={styles.iconBtn}>
          <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>What are you moving?</Text>
          <Text style={styles.headerSub}>People, groups or goods</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.iconRow}>
        {SERVICES.map((svc) => (
          <TouchableOpacity
            key={svc.id}
            style={[styles.iconBtnBig, { backgroundColor: svc.color + '12' }]}
            activeOpacity={0.85}
            onPress={() => handleSelect(svc)}
            accessibilityRole="button"
          >
            <Icon name={svc.icon} size={40} color={svc.color} family={svc.iconFamily} />
            <Text style={[styles.iconLabel, { color: svc.color }]}>{svc.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F5F5F5' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: '#F5F5F5',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    ...Shadow.xs,
  },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  headerSub: { ...Typography.caption2, color: Colors.textTertiary },
  headerSpacer: { width: 40 },

  iconRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.xl,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxxl,
  },
  iconBtnBig: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  iconLabel: {
    ...Typography.subhead,
    fontWeight: '700',
    marginTop: Spacing.xs,
  },
});

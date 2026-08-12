import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Spacing } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { useApp, FleetWorkerRole } from '../../../src/store/AppContext';
import { s } from './_shared';

const ROLE_OPTIONS: FleetWorkerRole[] = ['driver', 'tasker', 'shop_hand', 'both'];

export default function FleetCreateScreen() {
  const safeBack = useSafeBack();
  const { addFleetWorker } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<FleetWorkerRole>('driver');
  const [vehicleId, setVehicleId] = useState('');

  const canSubmit = name.trim().length > 1 && phone.trim().length > 6;

  const handleCreate = () => {
    if (!canSubmit) return;
    addFleetWorker({
      name: name.trim(),
      role,
      status: 'available',
      rating: 4.5,
      totalTasks: 0,
      earnings: 0,
      joinedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      phone: phone.trim(),
      vehicleAssigned: vehicleId || null,
    });
    setName('');
    setPhone('');
    setVehicleId('');
  };

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Add Worker</Text>
        <View style={s.backBtn} />
      </View>

      <View style={{ padding: Spacing.l }}>
        <View style={s.createCard}>
          <Text style={s.createTitle}>Worker Details</Text>
          <TextInput
            style={s.createInput}
            placeholder="Full name"
            placeholderTextColor={Colors.textTertiary}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={s.createInput}
            placeholder="Phone number"
            placeholderTextColor={Colors.textTertiary}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <View style={s.createRoleRow}>
            {ROLE_OPTIONS.map((r) => (
              <TouchableOpacity
                key={r}
                style={[s.createRolePill, role === r && s.createRolePillActive]}
                onPress={() => setRole(r)}
              >
                <Text style={[s.createRoleText, role === r && s.createRoleTextActive]}>
                  {r.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={[s.createBtn, !canSubmit && s.createBtnDisabled]}
            onPress={handleCreate}
            disabled={!canSubmit}
          >
            <Icon name="person-add" size={18} color={Colors.white} />
            <Text style={s.createBtnText}>Create Worker</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';
import { s } from './_shared';

export default function FleetVehiclesScreen() {
  const safeBack = useSafeBack();
  const { fleetVehicles } = useApp();
  const [search, setSearch] = useState('');

  const filteredVehicles = useMemo(() => {
    if (!search.trim()) return fleetVehicles;
    const q = search.toLowerCase();
    return fleetVehicles.filter(
      (v) => v.plate.toLowerCase().includes(q) || v.type.toLowerCase().includes(q)
    );
  }, [search, fleetVehicles]);

  const active = fleetVehicles.filter((v) => v.status === 'active').length;
  const maintenance = fleetVehicles.filter((v) => v.status === 'maintenance').length;
  const idle = fleetVehicles.filter((v) => v.status === 'idle').length;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Vehicles</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="ellipsis-vertical" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.success }]}>{active}</Text>
          <Text style={s.statLabel}>Active</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: SemanticColors.shop }]}>{maintenance}</Text>
          <Text style={s.statLabel}>In Service</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.textTertiary }]}>{idle}</Text>
          <Text style={s.statLabel}>Idle</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: SemanticColors.errands }]}>
            {fleetVehicles.length}
          </Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
      </View>

      <View style={s.searchRow}>
        <View style={s.searchBar}>
          <Icon name="search" size={16} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search vehicles..."
            placeholderTextColor={Colors.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredVehicles.map((v) => (
          <TouchableOpacity key={v.id} style={s.workerCard} activeOpacity={0.7}>
            <View style={s.workerTop}>
              <View style={[s.vehicleIcon, { backgroundColor: SemanticColors.errandsLight }]}>
                <Icon name="car" size={20} color={SemanticColors.errands} />
              </View>
              <View style={s.workerInfo}>
                <Text style={s.workerName}>{v.plate}</Text>
                <Text style={s.workerRole}>{v.type.replace(/_/g, ' ')}</Text>
              </View>
              <View
                style={[
                  s.workerStatusBadge,
                  { backgroundColor: STATUS_VEHICLE_COLORS[v.status] + '20' },
                ]}
              >
                <Text style={[s.workerStatusText, { color: STATUS_VEHICLE_COLORS[v.status] }]}>
                  {v.status.replace('_', ' ')}
                </Text>
              </View>
            </View>
            <View style={s.workerMeta}>
              <View style={s.workerMetaItem}>
                <Icon name="people" size={12} color={Colors.textTertiary} />
                <Text style={s.workerMetaText}>{v.type}</Text>
              </View>
              {v.driver && (
                <View style={s.workerMetaItem}>
                  <Icon name="person" size={12} color={SemanticColors.errands} />
                  <Text style={s.workerMetaText}>{v.driver}</Text>
                </View>
              )}
            </View>
            <View style={s.workerBottom}>
              <Text style={s.workerDetail}>Last service {v.lastService}</Text>
              <Text style={s.workerDetail}>{v.id.toUpperCase()}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const STATUS_VEHICLE_COLORS: Record<string, string> = {
  active: Colors.success,
  maintenance: Colors.error,
  idle: Colors.textTertiary,
};

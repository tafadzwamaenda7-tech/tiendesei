import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';
import { s, STATUS_COLORS } from './_shared';

export default function FleetWorkersScreen() {
  const safeBack = useSafeBack();
  const { fleetWorkers, fleetVehicles } = useApp();
  const [search, setSearch] = useState('');

  const filteredWorkers = useMemo(() => {
    if (!search.trim()) return fleetWorkers;
    const q = search.toLowerCase();
    return fleetWorkers.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.role.includes(q) ||
        (w.vehicleAssigned || '').toLowerCase().includes(q)
    );
  }, [search, fleetWorkers]);

  const availableWorkers = fleetWorkers.filter((w) => w.status === 'available').length;
  const onTask = fleetWorkers.filter((w) => w.status === 'on_task').length;
  const activeVehicles = fleetVehicles.filter((v) => v.status === 'active').length;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Workers</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="ellipsis-vertical" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statValue}>{fleetWorkers.length}</Text>
          <Text style={s.statLabel}>Total Workers</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.success }]}>{availableWorkers}</Text>
          <Text style={s.statLabel}>Available</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: SemanticColors.shop }]}>{onTask}</Text>
          <Text style={s.statLabel}>On Task</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: SemanticColors.errands }]}>
            {activeVehicles}/{fleetVehicles.length}
          </Text>
          <Text style={s.statLabel}>Active Vehicles</Text>
        </View>
      </View>

      <View style={s.searchRow}>
        <View style={s.searchBar}>
          <Icon name="search" size={16} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search workers..."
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
        {filteredWorkers.map((w) => (
          <TouchableOpacity key={w.id} style={s.workerCard} activeOpacity={0.7}>
            <View style={s.workerTop}>
              <View style={s.workerAvatar}>
                <Text style={s.workerAvatarText}>
                  {w.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')}
                </Text>
                <View style={[s.workerStatusDot, { backgroundColor: STATUS_COLORS[w.status] }]} />
              </View>
              <View style={s.workerInfo}>
                <Text style={s.workerName}>{w.name}</Text>
                <Text style={s.workerRole}>{w.role.replace('_', ' ')}</Text>
              </View>
              <View
                style={[s.workerStatusBadge, { backgroundColor: STATUS_COLORS[w.status] + '20' }]}
              >
                <Text style={[s.workerStatusText, { color: STATUS_COLORS[w.status] }]}>
                  {w.status.replace('_', ' ')}
                </Text>
              </View>
            </View>
            <View style={s.workerMeta}>
              <View style={s.workerMetaItem}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={s.workerMetaText}>{w.rating}</Text>
              </View>
              <View style={s.workerMetaItem}>
                <Icon name="briefcase" size={12} color={Colors.textTertiary} />
                <Text style={s.workerMetaText}>{w.totalTasks} tasks</Text>
              </View>
              <View style={s.workerMetaItem}>
                <Icon name="cash" size={12} color={Colors.success} />
                <Text style={s.workerMetaText}>${w.earnings}</Text>
              </View>
            </View>
            <View style={s.workerBottom}>
              <Text style={s.workerDetail}>Since {w.joinedAt}</Text>
              {w.vehicleAssigned && <Text style={s.workerDetail}>{w.vehicleAssigned}</Text>}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

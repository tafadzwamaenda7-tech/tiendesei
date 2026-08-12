import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';
import { s, STATUS_COLORS } from './_shared';

export default function FleetAttendanceScreen() {
  const safeBack = useSafeBack();
  const { fleetWorkers } = useApp();

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => safeBack('/')}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Attendance</Text>
        <TouchableOpacity style={s.backBtn}>
          <Icon name="ellipsis-vertical" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.success }]}>
            {fleetWorkers.filter((w) => w.status === 'available').length}
          </Text>
          <Text style={s.statLabel}>Present</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: SemanticColors.shop }]}>
            {fleetWorkers.filter((w) => w.status === 'on_task').length}
          </Text>
          <Text style={s.statLabel}>On Shift</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.textTertiary }]}>
            {fleetWorkers.filter((w) => w.status === 'offline').length}
          </Text>
          <Text style={s.statLabel}>Absent</Text>
        </View>
      </View>

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        {fleetWorkers.map((w) => (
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
                <Icon name="calendar" size={12} color={Colors.textTertiary} />
                <Text style={s.workerMetaText}>Joined {w.joinedAt}</Text>
              </View>
              <View style={s.workerMetaItem}>
                <Icon name="briefcase" size={12} color={SemanticColors.errands} />
                <Text style={s.workerMetaText}>{w.totalTasks} tasks</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

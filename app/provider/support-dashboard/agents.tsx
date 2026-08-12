import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';
import { SupportHeader, s } from './_shared';

export default function SupportAgentsScreen() {
  const { supportAgents, supportCsat, supportTickets } = useApp();
  const online = supportAgents.filter((a) => a.status === 'online').length;
  const openTickets = supportTickets.filter((t) => t.status === 'open').length;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <SupportHeader title="Agents" />

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.summaryCard}>
          <View style={s.summaryHead}>
            <View style={s.summaryIcon}>
              <Icon name="people" size={18} color={SemanticColors.errands} />
            </View>
            <Text style={s.summaryTitle}>Team Overview</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Agents online</Text>
            <Text style={s.summaryValue}>
              {online}/{supportAgents.length}
            </Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>CSAT</Text>
            <Text style={s.summaryValue}>{supportCsat}</Text>
          </View>
          <View style={[s.summaryRow, s.summaryRowLast]}>
            <Text style={s.summaryLabel}>Open tickets</Text>
            <Text style={s.summaryValue}>{openTickets}</Text>
          </View>
        </View>

        {supportAgents.map((a) => (
          <View key={a.id} style={s.agentListCard}>
            <View style={s.agentAvatar}>
              <Text style={s.agentAvatarText}>{a.name[0]}</Text>
              <View
                style={[
                  s.agentStatusDot,
                  { backgroundColor: a.status === 'online' ? Colors.success : Colors.textTertiary },
                ]}
              />
            </View>
            <View style={s.agentListInfo}>
              <Text style={s.agentName}>{a.name}</Text>
              <Text style={s.agentListMeta}>{a.openTickets} open tickets</Text>
            </View>
            <Text style={s.agentListMeta}>Avg response {a.avgResponse}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

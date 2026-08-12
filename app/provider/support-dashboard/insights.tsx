import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { useApp } from '../../../src/store/AppContext';
import { SupportHeader, s } from './_shared';

export default function SupportInsightsScreen() {
  const { supportTickets, supportAgents, supportCsat } = useApp();

  const byStatus = (status: string) => supportTickets.filter((t) => t.status === status).length;
  const byPriority = (priority: string) =>
    supportTickets.filter((t) => t.priority === priority).length;
  const totalMessages = supportTickets.reduce((sum, t) => sum + t.messages, 0);
  const avgResponse = supportAgents.length
    ? Math.round(
        (supportAgents.reduce((sum, a) => sum + parseInt(a.avgResponse, 10) || 0, 0) /
          supportAgents.length) *
          10
      ) / 10
    : 0;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <SupportHeader title="Insights" />

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.summaryCard}>
          <View style={s.summaryHead}>
            <View style={s.summaryIcon}>
              <Icon name="star" size={18} color={Colors.star} />
            </View>
            <Text style={s.summaryTitle}>Customer Satisfaction</Text>
            <Text style={s.statValue}>{supportCsat}</Text>
          </View>
          <Text style={s.agentStat}>
            CSAT score across {supportTickets.length} recent tickets · {totalMessages} messages
            exchanged
          </Text>
        </View>

        <View style={s.summaryCard}>
          <View style={s.summaryHead}>
            <View style={s.summaryIcon}>
              <Icon name="alert-circle" size={18} color={SemanticColors.eat} />
            </View>
            <Text style={s.summaryTitle}>Ticket Pipeline</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Open</Text>
            <Text style={s.summaryValue}>{byStatus('open')}</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>In progress</Text>
            <Text style={s.summaryValue}>{byStatus('in_progress')}</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Waiting on user</Text>
            <Text style={s.summaryValue}>{byStatus('waiting_on_user')}</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Resolved</Text>
            <Text style={s.summaryValue}>{byStatus('resolved')}</Text>
          </View>
          <View style={[s.summaryRow, s.summaryRowLast]}>
            <Text style={s.summaryLabel}>Closed</Text>
            <Text style={s.summaryValue}>{byStatus('closed')}</Text>
          </View>
        </View>

        <View style={s.summaryCard}>
          <View style={s.summaryHead}>
            <View style={s.summaryIcon}>
              <Icon name="warning" size={18} color={Colors.error} />
            </View>
            <Text style={s.summaryTitle}>Priority Mix</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Low</Text>
            <Text style={s.summaryValue}>{byPriority('low')}</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Medium</Text>
            <Text style={s.summaryValue}>{byPriority('medium')}</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>High</Text>
            <Text style={s.summaryValue}>{byPriority('high')}</Text>
          </View>
          <View style={[s.summaryRow, s.summaryRowLast]}>
            <Text style={s.summaryLabel}>Critical</Text>
            <Text style={s.summaryValue}>{byPriority('critical')}</Text>
          </View>
        </View>

        <View style={s.summaryCard}>
          <View style={s.summaryHead}>
            <View style={s.summaryIcon}>
              <Icon name="timer" size={18} color={Colors.info} />
            </View>
            <Text style={s.summaryTitle}>Response Health</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Avg response time</Text>
            <Text style={s.summaryValue}>{avgResponse} min</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.summaryLabel}>Agents</Text>
            <Text style={s.summaryValue}>{supportAgents.length}</Text>
          </View>
          <View style={[s.summaryRow, s.summaryRowLast]}>
            <Text style={s.summaryLabel}>Messages handled</Text>
            <Text style={s.summaryValue}>{totalMessages}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

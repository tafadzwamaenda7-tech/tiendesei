import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, SemanticColors } from '../../../src/theme/colors';
import { Icon } from '../../../src/components/Icon';
import { Toast } from '../../../src/components/Toast';
import { useApp, SupportTicket } from '../../../src/store/AppContext';
import {
  SupportHeader,
  TABS,
  PRIORITY_COLORS,
  PRIORITY_BGS,
  STATUS_LABELS,
  TicketTab,
  s,
} from './_shared';

export default function SupportTicketsScreen() {
  const { supportTickets, supportAgents, supportCsat, updateSupportTicket } = useApp();
  const [activeTab, setActiveTab] = useState<TicketTab>('all');
  const [search, setSearch] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  const advanceTicket = (ticket: SupportTicket, next: SupportTicket['status']) => {
    updateSupportTicket(ticket.id, { status: next });
    setSelectedTicket((prev) => (prev ? { ...prev, status: next } : prev));
    showToast(`${ticket.id} → ${STATUS_LABELS[next] ?? next}`, 'success');
  };

  const filtered = useMemo(() => {
    let list = supportTickets;
    if (activeTab === 'open') list = list.filter((t) => t.status === 'open');
    else if (activeTab === 'in_progress') list = list.filter((t) => t.status === 'in_progress');
    else if (activeTab === 'waiting') list = list.filter((t) => t.status === 'waiting_on_user');
    else if (activeTab === 'resolved')
      list = list.filter((t) => t.status === 'resolved' || t.status === 'closed');
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.user.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [activeTab, search, supportTickets]);

  const openCount = supportTickets.filter((t) => t.status === 'open').length;
  const criticalCount = supportTickets.filter((t) => t.priority === 'critical').length;

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <SupportHeader title="Tickets" />

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statValue}>{openCount}</Text>
          <Text style={s.statLabel}>Open</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statValue, { color: Colors.error }]}>{criticalCount}</Text>
          <Text style={s.statLabel}>Critical</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>{supportAgents.length}</Text>
          <Text style={s.statLabel}>Agents</Text>
        </View>
        <View style={s.statCard}>
          <Text style={s.statValue}>{supportCsat}</Text>
          <Text style={s.statLabel}>CSAT</Text>
        </View>
      </View>

      <View style={s.searchRow}>
        <View style={s.searchBar}>
          <Icon name="search" size={16} color={Colors.textTertiary} />
          <TextInput
            style={s.searchInput}
            placeholder="Search tickets..."
            placeholderTextColor={Colors.textTertiary}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <View style={s.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[s.tab, activeTab === tab.key && s.tabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[s.tabText, activeTab === tab.key && s.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={s.list}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.map((ticket) => (
          <TouchableOpacity
            key={ticket.id}
            style={s.ticketCard}
            activeOpacity={0.7}
            onPress={() => setSelectedTicket(ticket)}
          >
            <View style={s.ticketTop}>
              <View
                style={[s.priorityDot, { backgroundColor: PRIORITY_COLORS[ticket.priority] }]}
              />
              <Text style={s.ticketId}>{ticket.id}</Text>
              <View style={[s.priorityBadge, { backgroundColor: PRIORITY_BGS[ticket.priority] }]}>
                <Text style={[s.priorityText, { color: PRIORITY_COLORS[ticket.priority] }]}>
                  {ticket.priority}
                </Text>
              </View>
            </View>
            <Text style={s.ticketUser}>
              {ticket.user} · {ticket.type}
            </Text>
            <Text style={s.ticketDesc} numberOfLines={2}>
              {ticket.description}
            </Text>
            <View style={s.ticketBottom}>
              <View style={s.ticketMeta}>
                <Icon name="chatbubble-outline" size={12} color={Colors.textTertiary} />
                <Text style={s.ticketMetaText}>{ticket.messages}</Text>
                <Icon
                  name="time-outline"
                  size={12}
                  color={Colors.textTertiary}
                  style={{ marginLeft: 8 }}
                />
                <Text style={s.ticketMetaText}>{ticket.created_at}</Text>
              </View>
              <View style={s.ticketStatusWrap}>
                <Text
                  style={[
                    s.ticketStatusText,
                    {
                      color:
                        ticket.status === 'open'
                          ? SemanticColors.eat
                          : ticket.status === 'resolved'
                            ? Colors.success
                            : SemanticColors.shop,
                    },
                  ]}
                >
                  {STATUS_LABELS[ticket.status]}
                </Text>
                {ticket.assignedTo && <Text style={s.ticketAssigned}>@{ticket.assignedTo}</Text>}
              </View>
            </View>
          </TouchableOpacity>
        ))}
        {filtered.length === 0 && (
          <View style={s.emptyState}>
            <Icon name="checkmark-circle-outline" size={48} color={Colors.success} />
            <Text style={s.emptyTitle}>All clear</Text>
            <Text style={s.emptySub}>No tickets match your filter.</Text>
          </View>
        )}
      </ScrollView>

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />

      <Modal visible={!!selectedTicket} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            {selectedTicket && (
              <>
                <View style={s.modalHeader}>
                  <TouchableOpacity onPress={() => setSelectedTicket(null)} style={s.closeBtn}>
                    <Icon name="close" size={20} color={Colors.textPrimary} />
                  </TouchableOpacity>
                  <Text style={s.modalTitle}>{selectedTicket.id}</Text>
                  <View style={{ width: 40 }} />
                </View>
                <ScrollView contentContainerStyle={s.modalBody}>
                  <View style={s.modalTopRow}>
                    <View
                      style={[
                        s.priorityBadge,
                        { backgroundColor: PRIORITY_BGS[selectedTicket.priority] },
                      ]}
                    >
                      <Text
                        style={[
                          s.priorityText,
                          { color: PRIORITY_COLORS[selectedTicket.priority] },
                        ]}
                      >
                        {selectedTicket.priority} priority
                      </Text>
                    </View>
                    <View style={s.ticketStatusWrap}>
                      <Text style={s.ticketStatusText}>{STATUS_LABELS[selectedTicket.status]}</Text>
                      {selectedTicket.assignedTo && (
                        <Text style={s.ticketAssigned}>@{selectedTicket.assignedTo}</Text>
                      )}
                    </View>
                  </View>
                  <Text style={s.modalUser}>
                    {selectedTicket.user} · {selectedTicket.type}
                  </Text>
                  <Text style={s.modalDesc}>{selectedTicket.description}</Text>
                  <View style={s.modalMetaRow}>
                    <View style={s.ticketMeta}>
                      <Icon name="chatbubble-outline" size={12} color={Colors.textTertiary} />
                      <Text style={s.ticketMetaText}>{selectedTicket.messages} messages</Text>
                    </View>
                    <Text style={s.ticketMetaText}>Opened {selectedTicket.created_at}</Text>
                  </View>

                  <View style={s.modalActions}>
                    {selectedTicket.status === 'open' && (
                      <TouchableOpacity
                        style={s.actionBtn}
                        onPress={() => {
                          const agent =
                            supportAgents.find((a) => a.status === 'online') ?? supportAgents[0];
                          updateSupportTicket(selectedTicket.id, {
                            status: 'in_progress',
                            assignedTo: agent?.name,
                          });
                          setSelectedTicket((prev) =>
                            prev
                              ? { ...prev, status: 'in_progress', assignedTo: agent?.name }
                              : prev
                          );
                          showToast(
                            `Assigned to ${agent?.name ?? 'agent'} · in progress`,
                            'success'
                          );
                        }}
                      >
                        <Icon name="person-add" size={16} color={Colors.white} />
                        <Text style={s.actionBtnText}>Assign & Start</Text>
                      </TouchableOpacity>
                    )}
                    {selectedTicket.status === 'in_progress' && (
                      <TouchableOpacity
                        style={s.actionBtn}
                        onPress={() => advanceTicket(selectedTicket, 'resolved')}
                      >
                        <Icon name="checkmark-circle" size={16} color={Colors.white} />
                        <Text style={s.actionBtnText}>Mark Resolved</Text>
                      </TouchableOpacity>
                    )}
                    {selectedTicket.status === 'resolved' && (
                      <>
                        <TouchableOpacity
                          style={s.actionBtnGhost}
                          onPress={() => advanceTicket(selectedTicket, 'open')}
                        >
                          <Icon name="refresh" size={16} color={SemanticColors.errands} />
                          <Text style={s.actionBtnGhostText}>Reopen</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={s.actionBtn}
                          onPress={() => advanceTicket(selectedTicket, 'closed')}
                        >
                          <Icon name="lock-closed" size={16} color={Colors.white} />
                          <Text style={s.actionBtnText}>Close Ticket</Text>
                        </TouchableOpacity>
                      </>
                    )}
                    {selectedTicket.status === 'closed' && (
                      <TouchableOpacity
                        style={s.actionBtnGhost}
                        onPress={() => advanceTicket(selectedTicket, 'open')}
                      >
                        <Icon name="refresh" size={16} color={SemanticColors.errands} />
                        <Text style={s.actionBtnGhostText}>Reopen</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import Colors from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { StatusBadge } from '../../src/components/Badge';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { EmptyState } from '../../src/components/Card';
import { useApp } from '../../src/store/AppContext';

type TicketTab = 'all' | 'open' | 'in_progress' | 'resolved';

interface TicketMessage {
  id: string;
  sender: string;
  type: 'user' | 'agent' | 'system';
  text: string;
  timestamp: string;
}

interface InternalNote {
  id: string;
  agent: string;
  text: string;
  timestamp: string;
}

interface TicketEvidence {
  type: string;
  url: string;
}

interface Ticket {
  id: string;
  user: { name: string; phone: string };
  type: string;
  description: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  createdAt: string;
  messages: TicketMessage[];
  internalNotes: InternalNote[];
  evidence: TicketEvidence[];
}

const AGENT = {
  name: 'Support Agent 1',
  openTickets: 5,
  avgResponse: '2.5 mins',
  avgResolution: '4.2 hrs',
  satisfactionRate: 92,
  status: 'online' as const,
};

const TICKETS: Ticket[] = [
  {
    id: 'TKT-1047',
    user: { name: 'James M.', phone: '+263 77 123 4567' },
    type: 'Ride',
    description: 'Driver never showed up. I waited for 20 minutes.',
    priority: 'high',
    status: 'open',
    assignedTo: null,
    createdAt: 'Jul 28, 2026, 09:00',
    messages: [
      {
        id: 'm1',
        sender: 'James M.',
        type: 'user',
        text: 'Driver never showed up. I waited for 20 minutes.',
        timestamp: '09:00',
      },
    ],
    internalNotes: [],
    evidence: [{ type: 'GPS Log', url: '#' }],
  },
  {
    id: 'TKT-1046',
    user: { name: 'Sarah T.', phone: '+263 77 987 6543' },
    type: 'Shop',
    description: 'Item arrived damaged. Requesting a refund or replacement.',
    priority: 'medium',
    status: 'in_progress',
    assignedTo: 'Support Agent 1',
    createdAt: 'Jul 28, 2026, 08:00',
    messages: [
      {
        id: 'm2',
        sender: 'Sarah T.',
        type: 'user',
        text: 'The phone I ordered arrived with a cracked screen.',
        timestamp: '08:00',
      },
      {
        id: 'm3',
        sender: 'Support Agent 1',
        type: 'agent',
        text: "I'm sorry to hear that. Could you upload a photo of the damage?",
        timestamp: '08:05',
      },
      {
        id: 'm4',
        sender: 'Sarah T.',
        type: 'user',
        text: 'Yes, uploading now.',
        timestamp: '08:10',
      },
    ],
    internalNotes: [
      {
        id: 'n1',
        agent: 'Support Agent 1',
        text: 'Client is upset. Handle with care and prioritize.',
        timestamp: '08:06',
      },
    ],
    evidence: [{ type: 'Photo', url: '#' }],
  },
  {
    id: 'TKT-1045',
    user: { name: 'Tendai R.', phone: '+263 77 456 7890' },
    type: 'Payment',
    description: 'Double charged for my last ride. Need a refund.',
    priority: 'high',
    status: 'open',
    assignedTo: null,
    createdAt: 'Jul 27, 2026, 14:30',
    messages: [
      {
        id: 'm5',
        sender: 'Tendai R.',
        type: 'user',
        text: 'I was charged twice for ride RIDE-4829.',
        timestamp: '14:30',
      },
    ],
    internalNotes: [],
    evidence: [{ type: 'Screenshot', url: '#' }],
  },
  {
    id: 'TKT-1044',
    user: { name: 'Chiedza M.', phone: '+263 77 111 2222' },
    type: 'Account',
    description: 'Cannot log in after password reset. Account may be locked.',
    priority: 'low',
    status: 'resolved',
    assignedTo: 'Support Agent 1',
    createdAt: 'Jul 26, 2026, 10:00',
    messages: [
      {
        id: 'm6',
        sender: 'Chiedza M.',
        type: 'user',
        text: "I reset my password but now I can't log in.",
        timestamp: '10:00',
      },
      {
        id: 'm7',
        sender: 'Support Agent 1',
        type: 'agent',
        text: "I've unlocked your account. Please try again.",
        timestamp: '10:15',
      },
      {
        id: 'm8',
        sender: 'Chiedza M.',
        type: 'user',
        text: 'It works now. Thank you!',
        timestamp: '10:20',
      },
    ],
    internalNotes: [],
    evidence: [],
  },
  {
    id: 'TKT-1043',
    user: { name: 'Farai N.', phone: '+263 77 333 4444' },
    type: 'Eat',
    description: 'Order was incorrect. Received wrong items.',
    priority: 'medium',
    status: 'open',
    assignedTo: null,
    createdAt: 'Jul 26, 2026, 12:00',
    messages: [
      {
        id: 'm9',
        sender: 'Farai N.',
        type: 'user',
        text: 'I ordered Chicken & Chips but got a burger instead.',
        timestamp: '12:00',
      },
    ],
    internalNotes: [],
    evidence: [{ type: 'Photo', url: '#' }],
  },
];

const KB_ARTICLES = [
  {
    id: 'kb1',
    title: 'Payment Failed — Troubleshooting',
    category: 'Payments',
    solution: '1. Check wallet balance. 2. Try alternative method. 3. Contact bank.',
  },
  {
    id: 'kb2',
    title: 'Driver No-Show — Resolution',
    category: 'Rides',
    solution: '1. Escalate to Admin. 2. Refund client. 3. Penalize driver.',
  },
  {
    id: 'kb3',
    title: 'Damaged Item — Refund Process',
    category: 'Shop',
    solution: '1. Request photo evidence. 2. Contact vendor. 3. Process refund.',
  },
  {
    id: 'kb4',
    title: 'Wrong Order — Eat Mode',
    category: 'Eat',
    solution:
      '1. Confirm items with restaurant. 2. Issue partial/full refund. 3. Offer promo code.',
  },
  {
    id: 'kb5',
    title: 'Account Locked — Recovery',
    category: 'Account',
    solution: '1. Verify identity via SMS OTP. 2. Unlock account. 3. Suggest password reset.',
  },
];

const CSAT_RESPONSES = [
  {
    id: 'c1',
    user: 'James M.',
    rating: 5,
    comment: 'Resolved quickly and professionally.',
    date: 'Jul 28',
  },
  {
    id: 'c2',
    user: 'Sarah T.',
    rating: 4,
    comment: 'Good support, but took a bit long.',
    date: 'Jul 27',
  },
  {
    id: 'c3',
    user: 'Chiedza M.',
    rating: 5,
    comment: 'Excellent service! Very helpful.',
    date: 'Jul 26',
  },
];

export default function SupportDashboard() {
  const { user, signOut } = useApp();
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<TicketTab>('all');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showKB, setShowKB] = useState(false);
  const [showCSAT, setShowCSAT] = useState(false);
  const [kbSearch, setKBSearch] = useState('');
  const [noteText, setNoteText] = useState('');
  const [tickets, setTickets] = useState(TICKETS);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const filteredTickets = useMemo(() => {
    if (activeTab === 'all') return tickets;
    return tickets.filter((t) => t.status === activeTab);
  }, [activeTab, tickets]);

  const openCount = tickets.filter((t) => t.status === 'open').length;
  const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;

  const filteredKB = useMemo(() => {
    if (!kbSearch) return KB_ARTICLES;
    return KB_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(kbSearch.toLowerCase()) ||
        a.category.toLowerCase().includes(kbSearch.toLowerCase())
    );
  }, [kbSearch]);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.container}>
          <View style={s.header}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <View style={{ flex: 1, marginLeft: Spacing.s }}>
              <SkeletonLoader width={160} height={18} />
              <SkeletonLoader width={80} height={12} style={{ marginTop: 4 }} />
            </View>
            <SkeletonLoader width={80} height={28} borderRadius={14} />
          </View>
          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: Spacing.m,
              gap: 4,
              marginBottom: Spacing.m,
            }}
          >
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
            ))}
          </View>
          <ScrollView
            contentContainerStyle={{ padding: Spacing.m }}
            showsVerticalScrollIndicator={false}
          >
            {[1, 2, 3].map((i) => (
              <View key={i} style={{ marginBottom: Spacing.s }}>
                <SkeletonCard />
              </View>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
  }

  if (user.role !== 'support') {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.l }}
        >
          <Icon name="headset" size={48} color={Colors.error} />
          <Text
            style={{ fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginTop: 12 }}
          >
            Access Denied
          </Text>
          <Text
            style={{ fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 8 }}
          >
            Support agent access only.
          </Text>
          <TouchableOpacity
            style={{
              marginTop: 20,
              backgroundColor: Colors.primary,
              paddingVertical: 12,
              paddingHorizontal: 24,
              borderRadius: BorderRadius.l,
            }}
            onPress={() => {
              signOut();
              router.replace('/auth/login');
            }}
          >
            <Text style={{ color: Colors.white, fontWeight: '700' }}>Go to Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleTakeTicket = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, assignedTo: AGENT.name, status: 'in_progress' as const } : t
      )
    );
  };

  const handleResolve = (ticketId: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'resolved' as const } : t))
    );
    setSelectedTicket(null);
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !selectedTicket) return;
    const newNote: InternalNote = {
      id: `n${Date.now()}`,
      agent: AGENT.name,
      text: noteText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id ? { ...t, internalNotes: [...t.internalNotes, newNote] } : t
      )
    );
    setSelectedTicket((prev) =>
      prev
        ? {
            ...prev,
            internalNotes: [...prev.internalNotes, newNote],
          }
        : null
    );
    setNoteText('');
  };

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedTicket) return;
    const newMsg: TicketMessage = {
      id: `m${Date.now()}`,
      sender: AGENT.name,
      type: 'agent',
      text: messageText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id ? { ...t, messages: [...t.messages, newMsg] } : t
      )
    );
    setSelectedTicket((prev) =>
      prev
        ? {
            ...prev,
            messages: [...prev.messages, newMsg],
          }
        : null
    );
    setMessageText('');
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'critical':
        return Colors.error;
      case 'high':
        return Colors.warning;
      case 'medium':
        return Colors.info;
      default:
        return Colors.textTertiary;
    }
  };

  const getStatusLabel = (s: string) => {
    switch (s) {
      case 'open':
        return 'Open';
      case 'in_progress':
        return 'In Progress';
      case 'resolved':
        return 'Resolved';
      case 'closed':
        return 'Closed';
      default:
        return s;
    }
  };

  const getTypeIcon = (t: string) => {
    switch (t.toLowerCase()) {
      case 'ride':
        return 'car';
      case 'shop':
        return 'bag-handle';
      case 'eat':
        return 'fast-food';
      case 'errands':
        return 'clipboard';
      case 'payment':
        return 'card';
      case 'account':
        return 'person';
      default:
        return 'help-buoy';
    }
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={s.headerInfo}>
            <Text style={s.headerTitle}>Support Dashboard</Text>
            <View style={s.statusRow}>
              <View style={[s.statusDot, { backgroundColor: Colors.success }]} />
              <Text style={s.statusText}>{AGENT.status}</Text>
            </View>
          </View>
          <View style={s.headerActions}>
            <TouchableOpacity
              onPress={() => setShowKB(true)}
              style={s.headerBtn}
              activeOpacity={0.7}
            >
              <Icon name="book" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowCSAT(true)}
              style={s.headerBtn}
              activeOpacity={0.7}
            >
              <Icon name="happy" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                signOut();
                router.replace('/auth/login');
              }}
              style={s.signOutBtn}
              activeOpacity={0.7}
            >
              <Icon name="log-out" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statValue}>{openCount}</Text>
            <Text style={s.statLabel}>Open</Text>
          </View>
          <View style={s.statCard}>
            <Text style={[s.statValue, { color: Colors.info }]}>{inProgressCount}</Text>
            <Text style={s.statLabel}>In Progress</Text>
          </View>
          <View style={s.statCard}>
            <Text style={[s.statValue, { color: Colors.success }]}>{AGENT.satisfactionRate}%</Text>
            <Text style={s.statLabel}>CSAT</Text>
          </View>
          <View style={s.statCard}>
            <Text style={[s.statValue, { color: Colors.textTertiary }]}>{AGENT.avgResolution}</Text>
            <Text style={s.statLabel}>Avg Resolve</Text>
          </View>
        </View>

        <View style={s.tabRow}>
          {(['all', 'open', 'in_progress', 'resolved'] as TicketTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[s.tab, activeTab === tab && s.tabActive]}
              onPress={() => setActiveTab(tab)}
              activeOpacity={0.7}
            >
              <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>
                {tab === 'all'
                  ? 'All'
                  : tab === 'in_progress'
                    ? 'In Progress'
                    : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
              {tab === 'open' && openCount > 0 && (
                <View style={s.tabBadge}>
                  <Text style={s.tabBadgeText}>{openCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={filteredTickets}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              title="No tickets found"
              subtitle="All caught up!"
              action={
                <TouchableOpacity
                  style={{
                    backgroundColor: Colors.primary,
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: 20,
                    marginTop: 12,
                  }}
                  onPress={() => {}}
                >
                  <Text style={{ color: Colors.white, fontWeight: '600', fontSize: 14 }}>
                    Refresh
                  </Text>
                </TouchableOpacity>
              }
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={s.ticketCard}
              onPress={() => setSelectedTicket(item)}
              activeOpacity={0.7}
            >
              <View style={s.ticketLeft}>
                <View
                  style={[s.priorityBar, { backgroundColor: getPriorityColor(item.priority) }]}
                />
              </View>
              <View style={s.ticketContent}>
                <View style={s.ticketTop}>
                  <View style={s.ticketTypeRow}>
                    <Icon name={getTypeIcon(item.type)} size={14} color={Colors.textTertiary} />
                    <Text style={s.ticketType}>{item.type}</Text>
                    <View
                      style={[
                        s.priorityPill,
                        { backgroundColor: getPriorityColor(item.priority) + '20' },
                      ]}
                    >
                      <Text style={[s.priorityText, { color: getPriorityColor(item.priority) }]}>
                        {item.priority}
                      </Text>
                    </View>
                  </View>
                  <StatusBadge
                    status={item.status === 'in_progress' ? 'processing' : item.status}
                  />
                </View>
                <Text style={s.ticketUser}>{item.user.name}</Text>
                <Text style={s.ticketDesc} numberOfLines={2}>
                  {item.description}
                </Text>
                <View style={s.ticketBottom}>
                  <Text style={s.ticketTime}>{item.createdAt}</Text>
                  {!item.assignedTo && (
                    <TouchableOpacity
                      style={s.takeBtn}
                      onPress={() => handleTakeTicket(item.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={s.takeBtnText}>Take</Text>
                    </TouchableOpacity>
                  )}
                  {item.assignedTo && <Text style={s.assignedText}>{item.assignedTo}</Text>}
                </View>
              </View>
            </TouchableOpacity>
          )}
        />

        <Modal visible={!!selectedTicket} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              {selectedTicket && (
                <>
                  <View style={s.modalHeader}>
                    <TouchableOpacity onPress={() => setSelectedTicket(null)} activeOpacity={0.7}>
                      <Icon name="close" size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={s.modalTitle}>Ticket {selectedTicket.id}</Text>
                    <View style={{ width: 24 }} />
                  </View>

                  <View style={s.modalUserInfo}>
                    <View style={s.userAvatar}>
                      <Text style={s.userAvatarText}>{selectedTicket.user.name.charAt(0)}</Text>
                    </View>
                    <View style={s.userDetails}>
                      <Text style={s.userName}>{selectedTicket.user.name}</Text>
                      <Text style={s.userPhone}>{selectedTicket.user.phone}</Text>
                    </View>
                    <StatusBadge
                      status={
                        selectedTicket.status === 'in_progress'
                          ? 'processing'
                          : selectedTicket.status
                      }
                    />
                  </View>

                  <View style={s.modalDesc}>
                    <Text style={s.descLabel}>Issue:</Text>
                    <Text style={s.descText}>{selectedTicket.description}</Text>
                  </View>

                  <View style={s.modalTabs}>
                    {['Messages', 'Notes', 'Evidence'].map((tab) => (
                      <TouchableOpacity key={tab} style={[s.modalTab, s.modalTabActive]}>
                        <Text style={[s.modalTabText, s.modalTabTextActive]}>{tab}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={s.conversation}>
                    {selectedTicket.messages.map((msg) => (
                      <View
                        key={msg.id}
                        style={[
                          s.messageBubble,
                          msg.type === 'agent'
                            ? s.agentBubble
                            : msg.type === 'system'
                              ? s.systemBubble
                              : s.userBubble,
                        ]}
                      >
                        <Text
                          style={[
                            s.messageText,
                            msg.type === 'agent' && s.agentMessageText,
                            msg.type === 'system' && s.systemMessageText,
                          ]}
                        >
                          {msg.text}
                        </Text>
                        <Text style={[s.messageTime, msg.type === 'agent' && s.agentMessageTime]}>
                          {msg.sender} • {msg.timestamp}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={s.inputRow}>
                    <TextInput
                      style={s.messageInput}
                      placeholder="Type a reply..."
                      placeholderTextColor={Colors.textTertiary}
                      value={messageText}
                      onChangeText={setMessageText}
                    />
                    <TouchableOpacity
                      onPress={handleSendMessage}
                      style={s.sendBtn}
                      activeOpacity={0.7}
                    >
                      <Icon name="send" size={18} color={Colors.white} />
                    </TouchableOpacity>
                  </View>

                  <View style={s.internalNotes}>
                    <Text style={s.notesTitle}>Internal Notes</Text>
                    {selectedTicket.internalNotes.length === 0 && (
                      <Text style={s.noNotes}>No internal notes yet.</Text>
                    )}
                    {selectedTicket.internalNotes.map((note) => (
                      <View key={note.id} style={s.noteItem}>
                        <Text style={s.noteAgent}>{note.agent}</Text>
                        <Text style={s.noteText}>{note.text}</Text>
                        <Text style={s.noteTime}>{note.timestamp}</Text>
                      </View>
                    ))}
                    <View style={s.noteInputRow}>
                      <TextInput
                        style={s.noteInput}
                        placeholder="Add a private note..."
                        placeholderTextColor={Colors.textTertiary}
                        value={noteText}
                        onChangeText={setNoteText}
                      />
                      <TouchableOpacity
                        onPress={handleAddNote}
                        style={s.noteAddBtn}
                        activeOpacity={0.7}
                      >
                        <Text style={s.noteAddText}>Add</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={s.actionRow}>
                    {selectedTicket.status !== 'resolved' && (
                      <TouchableOpacity
                        style={s.resolveBtn}
                        onPress={() => handleResolve(selectedTicket.id)}
                        activeOpacity={0.7}
                      >
                        <Icon name="checkmark-circle" size={18} color={Colors.white} />
                        <Text style={s.actionBtnText}>Resolve</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity style={s.escalateBtn} activeOpacity={0.7}>
                      <Icon name="arrow-up-circle" size={18} color={Colors.warning} />
                      <Text style={[s.actionBtnText, { color: Colors.warning }]}>Escalate</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>

        <Modal visible={showKB} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              <View style={s.modalHeader}>
                <TouchableOpacity onPress={() => setShowKB(false)} activeOpacity={0.7}>
                  <Icon name="close" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={s.modalTitle}>Knowledge Base</Text>
                <View style={{ width: 24 }} />
              </View>
              <View style={s.kbSearchBar}>
                <Icon name="search" size={18} color={Colors.textTertiary} />
                <TextInput
                  style={s.kbSearchInput}
                  placeholder="Search articles..."
                  placeholderTextColor={Colors.textTertiary}
                  value={kbSearch}
                  onChangeText={setKBSearch}
                />
              </View>
              <FlatList
                data={filteredKB}
                keyExtractor={(item) => item.id}
                contentContainerStyle={s.kbList}
                renderItem={({ item }) => (
                  <View style={s.kbArticle}>
                    <View style={s.kbCategory}>
                      <Text style={s.kbCategoryText}>{item.category}</Text>
                    </View>
                    <Text style={s.kbTitle}>{item.title}</Text>
                    <Text style={s.kbSolution}>{item.solution}</Text>
                  </View>
                )}
              />
            </View>
          </View>
        </Modal>

        <Modal visible={showCSAT} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              <View style={s.modalHeader}>
                <TouchableOpacity onPress={() => setShowCSAT(false)} activeOpacity={0.7}>
                  <Icon name="close" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={s.modalTitle}>CSAT Surveys</Text>
                <View style={{ width: 24 }} />
              </View>
              <View style={s.csatSummary}>
                <Text style={s.csatScore}>{AGENT.satisfactionRate}%</Text>
                <Text style={s.csatLabel}>Satisfaction Rate</Text>
                <Text style={s.csatCount}>{CSAT_RESPONSES.length} responses</Text>
              </View>
              <FlatList
                data={CSAT_RESPONSES}
                keyExtractor={(item) => item.id}
                contentContainerStyle={s.csatList}
                renderItem={({ item }) => (
                  <View style={s.csatItem}>
                    <View style={s.csatTop}>
                      <Text style={s.csatUser}>{item.user}</Text>
                      <View style={s.csatStars}>
                        {[1, 2, 3, 4, 5].map((starNum) => (
                          <Icon
                            key={starNum}
                            name="star"
                            size={14}
                            color={starNum <= item.rating ? Colors.star : Colors.textTertiary}
                          />
                        ))}
                      </View>
                    </View>
                    {item.comment && <Text style={s.csatComment}>"{item.comment}"</Text>}
                    <Text style={s.csatDate}>{item.date}</Text>
                  </View>
                )}
              />
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: { flex: 1, marginLeft: Spacing.s },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xxxs,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '500' },
  headerActions: { flexDirection: 'row', gap: Spacing.s },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.ms,
    gap: Spacing.s,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: { ...Typography.title2, color: Colors.textPrimary, fontWeight: '700' },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.ml,
    marginBottom: Spacing.s,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.xxs,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.s,
    gap: Spacing.xs,
    minHeight: 44,
  },
  tabActive: { backgroundColor: Colors.surface },
  tabText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '500' },
  tabTextActive: { color: Colors.textPrimary, fontWeight: '600' },
  tabBadge: {
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.full,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
  },
  tabBadgeText: { fontSize: 11, fontWeight: '700', color: Colors.white },
  listContent: { paddingHorizontal: Spacing.ml, paddingBottom: Spacing.xxl },
  ticketCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  ticketLeft: { width: 4 },
  priorityBar: { width: 4, height: '100%' },
  ticketContent: { flex: 1, padding: Spacing.m },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  ticketTypeRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  ticketType: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '500' },
  priorityPill: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  priorityText: { ...Typography.caption2, fontWeight: '600' },
  ticketUser: {
    ...Typography.callout,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: Spacing.xxxs,
  },
  ticketDesc: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.s,
  },
  ticketBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ticketTime: { ...Typography.caption1, color: Colors.textTertiary },
  takeBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
  },
  takeBtnText: { ...Typography.caption1, color: Colors.white, fontWeight: '600' },
  assignedText: { ...Typography.caption1, color: Colors.primary, fontWeight: '500' },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '90%',
    paddingBottom: Spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: { ...Typography.title3, color: Colors.textPrimary },
  modalUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.ml,
    gap: Spacing.s,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { ...Typography.title2, color: Colors.white, fontWeight: '700' },
  userDetails: { flex: 1 },
  userName: { ...Typography.headline, color: Colors.textPrimary },
  userPhone: { ...Typography.subhead, color: Colors.textTertiary },
  modalDesc: { paddingHorizontal: Spacing.ml, marginBottom: Spacing.ms },
  descLabel: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    marginBottom: Spacing.xxs,
  },
  descText: { ...Typography.callout, color: Colors.textPrimary, lineHeight: 22 },
  modalTabs: {
    flexDirection: 'row',
    marginHorizontal: Spacing.ml,
    marginBottom: Spacing.ms,
    gap: Spacing.s,
  },
  modalTab: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.m,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  modalTabActive: { backgroundColor: Colors.primary },
  modalTabText: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '500' },
  modalTabTextActive: { color: Colors.white, fontWeight: '600' },
  conversation: { paddingHorizontal: Spacing.ml, maxHeight: 200, marginBottom: Spacing.ms },
  messageBubble: {
    padding: Spacing.ms,
    borderRadius: BorderRadius.m,
    marginBottom: Spacing.s,
    maxWidth: '85%',
  },
  userBubble: { backgroundColor: Colors.surfaceSecondary, alignSelf: 'flex-start' },
  agentBubble: { backgroundColor: Colors.primary, alignSelf: 'flex-end' },
  systemBubble: { backgroundColor: Colors.warningLight, alignSelf: 'center', maxWidth: '95%' },
  messageText: { ...Typography.subhead, color: Colors.textPrimary, lineHeight: 20 },
  agentMessageText: { color: Colors.white },
  systemMessageText: { color: Colors.warning },
  messageTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  agentMessageTime: { color: 'rgba(255,255,255,0.7)' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    gap: Spacing.s,
    marginBottom: Spacing.m,
  },
  messageInput: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.m,
    ...Typography.subhead,
    color: Colors.textPrimary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  internalNotes: {
    paddingHorizontal: Spacing.ml,
    marginBottom: Spacing.ms,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: Spacing.ml,
  },
  notesTitle: {
    ...Typography.footnote,
    color: Colors.warning,
    fontWeight: '600',
    marginBottom: Spacing.s,
  },
  noNotes: { ...Typography.caption1, color: Colors.textTertiary, fontStyle: 'italic' },
  noteItem: { marginBottom: Spacing.s },
  noteAgent: { ...Typography.caption1, color: Colors.warning, fontWeight: '600' },
  noteText: { ...Typography.subhead, color: Colors.textPrimary, marginTop: Spacing.xxxs },
  noteTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  noteInputRow: { flexDirection: 'row', gap: Spacing.s, marginTop: Spacing.s },
  noteInput: {
    flex: 1,
    height: 40,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.s,
    paddingHorizontal: Spacing.s,
    ...Typography.caption1,
    color: Colors.textPrimary,
  },
  noteAddBtn: {
    height: 40,
    paddingHorizontal: Spacing.m,
    backgroundColor: Colors.warning,
    borderRadius: BorderRadius.s,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteAddText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  actionRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.ml,
    gap: Spacing.s,
    marginTop: Spacing.s,
  },
  resolveBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
  },
  escalateBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.warning,
  },
  actionBtnText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  kbSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.ml,
    marginTop: Spacing.ms,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 44,
  },
  kbSearchInput: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
    marginLeft: Spacing.s,
    paddingVertical: 0,
  },
  kbList: { padding: Spacing.ml },
  kbArticle: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  kbCategory: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xs,
  },
  kbCategoryText: { ...Typography.caption1, color: Colors.primary, fontWeight: '600' },
  kbTitle: {
    ...Typography.callout,
    color: Colors.textPrimary,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  kbSolution: { ...Typography.subhead, color: Colors.textSecondary, lineHeight: 20 },
  csatSummary: { alignItems: 'center', padding: Spacing.ml },
  csatScore: { ...Typography.largeTitle, color: Colors.primary, fontWeight: '700' },
  csatLabel: { ...Typography.headline, color: Colors.textPrimary, marginTop: Spacing.xs },
  csatCount: { ...Typography.subhead, color: Colors.textTertiary, marginTop: Spacing.xxs },
  csatList: { paddingHorizontal: Spacing.ml },
  csatItem: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  csatTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  csatUser: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  csatStars: { flexDirection: 'row', gap: 2 },
  csatComment: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    fontStyle: 'italic',
    marginTop: Spacing.xs,
  },
  csatDate: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xs },
});

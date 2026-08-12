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
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import Colors, { SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { StatusBadge, Badge } from '../../src/components/Badge';
import { Button } from '../../src/components/Button';
import { SkeletonLoader } from '../../src/components/SkeletonLoader';
import { useApp } from '../../src/store/AppContext';
import { formatBlockedUntil } from '../../src/services/driverSafety';

type AdminTab =
  'overview' | 'users' | 'transactions' | 'disputes' | 'compliance' | 'settings' | 'ucp';

const PLATFORM_METRICS = {
  totalUsers: 15000,
  totalTransactions: 125000,
  totalRevenue: 450000,
  activeProviders: 350,
  disputeRate: 0.8,
  userGrowthMonthly: 1500,
  topMode: 'Ride',
  dailyActiveUsers: 4500,
  weeklyActiveUsers: 12000,
};

const USERS: {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
  status: string;
  kycTier: number;
  totalSpent: number;
  lastActive: string;
}[] = [
  {
    id: 'usr_12345',
    name: 'James Moyo',
    email: 'james@email.com',
    phone: '+263 77 123 4567',
    type: 'client',
    status: 'active',
    kycTier: 2,
    totalSpent: 1200,
    lastActive: 'Jul 28, 2026',
  },
  {
    id: 'drv_001',
    name: 'Tinashe M.',
    email: 'tinashe@email.com',
    phone: '+263 77 123 4567',
    type: 'driver',
    status: 'active',
    kycTier: 3,
    totalSpent: 8500,
    lastActive: 'Jul 28, 2026',
  },
  {
    id: 'shop_123',
    name: 'OK Zimbabwe',
    email: 'info@okzim.co.zw',
    phone: '+263 77 123 4567',
    type: 'shop',
    status: 'active',
    kycTier: 3,
    totalSpent: 12500,
    lastActive: 'Jul 28, 2026',
  },
  {
    id: 'usr_67890',
    name: 'Sarah T.',
    email: 'sarah@email.com',
    phone: '+263 77 987 6543',
    type: 'client',
    status: 'frozen',
    kycTier: 1,
    totalSpent: 450,
    lastActive: 'Jul 25, 2026',
  },
  {
    id: 'p2p_001',
    name: "John's Electronics",
    email: 'john@email.com',
    phone: '+263 77 456 7890',
    type: 'vendor',
    status: 'active',
    kycTier: 2,
    totalSpent: 2500,
    lastActive: 'Jul 27, 2026',
  },
];

const RECENT_TRANSACTIONS = [
  {
    id: 'TXN-7845',
    user: 'James M.',
    amount: 12.5,
    type: 'Ride Payment',
    status: 'captured' as const,
    mode: 'ride' as const,
    createdAt: 'Jul 28, 10:00',
  },
  {
    id: 'TXN-7844',
    user: 'Sarah T.',
    amount: 899.0,
    type: 'Shop Payment',
    status: 'pending' as const,
    mode: 'shop' as const,
    createdAt: 'Jul 28, 09:30',
    flagged: true,
  },
  {
    id: 'TXN-7843',
    user: 'Tendai R.',
    amount: 25.0,
    type: 'Eat Payment',
    status: 'captured' as const,
    mode: 'eat' as const,
    createdAt: 'Jul 28, 09:00',
  },
  {
    id: 'TXN-7842',
    user: 'Chiedza M.',
    amount: 50.0,
    type: 'Top Up',
    status: 'failed' as const,
    mode: 'ride' as const,
    createdAt: 'Jul 27, 16:00',
  },
  {
    id: 'TXN-7841',
    user: 'Farai N.',
    amount: 500.0,
    type: 'Shop Payment',
    status: 'refunded' as const,
    mode: 'shop' as const,
    createdAt: 'Jul 27, 14:00',
  },
];

const DISPUTES: {
  id: string;
  user: string;
  type: string;
  desc: string;
  amount: number;
  priority: string;
  status: string;
  createdAt: string;
}[] = [
  {
    id: 'DISP-001',
    user: 'James M.',
    type: 'Ride',
    desc: 'Driver never showed up',
    amount: 12.5,
    priority: 'high',
    status: 'open',
    createdAt: 'Jul 28, 09:00',
  },
  {
    id: 'DISP-002',
    user: 'Sarah T.',
    type: 'Shop',
    desc: 'Item arrived damaged',
    amount: 899.0,
    priority: 'medium',
    status: 'reviewing',
    createdAt: 'Jul 28, 08:00',
  },
  {
    id: 'DISP-003',
    user: 'Tendai R.',
    type: 'Ride',
    desc: 'Driver took wrong route',
    amount: 15.0,
    priority: 'low',
    status: 'open',
    createdAt: 'Jul 27, 12:00',
  },
  {
    id: 'DISP-004',
    user: 'Chiedza M.',
    type: 'Eat',
    desc: 'Order was incorrect',
    amount: 27.0,
    priority: 'medium',
    status: 'resolved',
    createdAt: 'Jul 26, 10:00',
  },
];

const PROMO_CODES = [
  {
    id: 'p1',
    code: 'WELCOME10',
    discount: 10,
    usage: 500,
    limit: 1000,
    expiry: 'Dec 31, 2026',
    active: true,
  },
  {
    id: 'p2',
    code: 'SAVE20',
    discount: 20,
    usage: 200,
    limit: 500,
    expiry: 'Jul 31, 2026',
    active: true,
  },
  {
    id: 'p3',
    code: 'FREERIDE',
    discount: 5,
    usage: 50,
    limit: 200,
    expiry: 'Aug 15, 2026',
    active: true,
  },
];

const HEALTH_ITEMS = [
  { label: 'API Response', value: '42ms', status: 'good' as const },
  { label: 'Uptime', value: '99.98%', status: 'good' as const },
  { label: 'Error Rate', value: '0.12%', status: 'good' as const },
  { label: 'Queue Depth', value: '23', status: 'warning' as const },
];

const UCP_METRICS = {
  activeMerchants: 45,
  totalOrders: 1200,
  syncErrors: 3,
  lastSync: 'Jul 28, 2026, 10:00',
  errors: [
    { merchant: 'GMC-12345', error: 'Product feed sync failed', time: 'Jul 28, 09:00' },
    { merchant: 'GMC-67890', error: 'Inventory mismatch', time: 'Jul 28, 09:30' },
  ],
};

export default function AdminDashboard() {
  const {
    user,
    signOut,
    driverVerification,
    sobrietyChecks,
    clearDriverBlock,
    penalizeDriverPermanently,
    reportDriverForIntoxication,
  } = useApp();
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [selectedDispute, setSelectedDispute] = useState<(typeof DISPUTES)[0] | null>(null);
  const [selectedUser, setSelectedUser] = useState<(typeof USERS)[0] | null>(null);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [users, setUsers] = useState(USERS);
  const [disputes, setDisputes] = useState(DISPUTES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const filteredUsers = useMemo(() => {
    if (!userSearch) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.id.toLowerCase().includes(userSearch.toLowerCase())
    );
  }, [userSearch, users]);

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={s.header}>
          <SkeletonLoader width={36} height={36} borderRadius={18} />
          <SkeletonLoader width={100} height={20} />
          <SkeletonLoader width={36} height={36} borderRadius={18} />
        </View>
        <View
          style={{
            flexDirection: 'row',
            paddingHorizontal: Spacing.m,
            gap: 4,
            marginBottom: Spacing.m,
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonLoader key={i} height={36} style={{ flex: 1 }} borderRadius={18} />
          ))}
        </View>
        <ScrollView
          contentContainerStyle={{ padding: Spacing.m }}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: Spacing.m }}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonLoader key={i} height={80} style={{ flex: 1 }} borderRadius={12} />
            ))}
          </View>
          <SkeletonLoader height={200} borderRadius={12} style={{ marginBottom: Spacing.m }} />
          <SkeletonLoader height={120} borderRadius={12} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (user.role !== 'admin') {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.l }}
        >
          <Icon name="shield-checkmark" size={48} color={Colors.error} />
          <Text
            style={{ fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginTop: 12 }}
          >
            Access Denied
          </Text>
          <Text
            style={{ fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginTop: 8 }}
          >
            Admin access only. Please log in with an admin account.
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

  const handleFreezeUser = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const newStatus = u.status === 'frozen' ? 'active' : 'frozen';
        return { ...u, status: newStatus };
      })
    );
  };

  const handleResolveDispute = (disputeId: string, resolution: 'refund' | 'dismiss') => {
    setDisputes((prev) => prev.map((d) => (d.id === disputeId ? { ...d, status: 'resolved' } : d)));
    setSelectedDispute(null);
  };

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.container}>
        <View style={s.headerBg}>
          <View style={s.header}>
            <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
              <Icon name="chevron-back" size={22} color={Colors.white} />
            </TouchableOpacity>
            <View style={s.headerCenter}>
              <View style={s.headerIcon}>
                <Icon name="settings" size={18} color={Colors.white} />
              </View>
              <Text style={s.headerTitle}>Admin</Text>
            </View>
            <View style={s.statusBadge}>
              <View style={s.statusDot} />
              <Text style={s.statusText}>Operational</Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                signOut();
                router.replace('/auth/login');
              }}
              style={s.signOutBtn}
              activeOpacity={0.7}
            >
              <Icon name="log-out" size={18} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={s.tabScroll}
            contentContainerStyle={s.tabScrollContent}
          >
            {[
              { key: 'overview' as AdminTab, label: 'Overview' },
              { key: 'users' as AdminTab, label: 'Users' },
              { key: 'transactions' as AdminTab, label: 'Transactions' },
              { key: 'disputes' as AdminTab, label: 'Disputes' },
              { key: 'compliance' as AdminTab, label: 'Compliance' },
              { key: 'settings' as AdminTab, label: 'Settings' },
              { key: 'ucp' as AdminTab, label: 'UCP' },
            ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                style={[s.headerTab, activeTab === tab.key && s.headerTabActive]}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.7}
              >
                <Text style={[s.headerTabText, activeTab === tab.key && s.headerTabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 'overview' && (
            <>
              <View style={s.metricsGrid}>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.infoLight }]}>
                    <Icon name="people" size={20} color={Colors.info} />
                  </View>
                  <Text style={s.metricValue}>
                    {(PLATFORM_METRICS.totalUsers / 1000).toFixed(1)}K
                  </Text>
                  <Text style={s.metricLabel}>Users</Text>
                </View>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.successLight }]}>
                    <Icon name="cash" size={20} color={Colors.success} />
                  </View>
                  <Text style={s.metricValue}>
                    ${(PLATFORM_METRICS.totalRevenue / 1000).toFixed(0)}K
                  </Text>
                  <Text style={s.metricLabel}>Revenue</Text>
                </View>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.warningLight }]}>
                    <Icon name="repeat" size={20} color={Colors.warning} />
                  </View>
                  <Text style={s.metricValue}>
                    {(PLATFORM_METRICS.totalTransactions / 1000).toFixed(0)}K
                  </Text>
                  <Text style={s.metricLabel}>Orders</Text>
                </View>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.primarySurface }]}>
                    <Icon name="flash" size={20} color={Colors.primary} />
                  </View>
                  <Text style={s.metricValue}>{PLATFORM_METRICS.activeProviders}</Text>
                  <Text style={s.metricLabel}>Providers</Text>
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>System Health</Text>
                <View style={s.healthGrid}>
                  {HEALTH_ITEMS.map((item) => (
                    <View key={item.label} style={s.healthCard}>
                      <View
                        style={[
                          s.healthDot,
                          {
                            backgroundColor:
                              item.status === 'good' ? Colors.success : Colors.warning,
                          },
                        ]}
                      />
                      <View>
                        <Text style={s.healthValue}>{item.value}</Text>
                        <Text style={s.healthLabel}>{item.label}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Revenue Breakdown</Text>
                <View style={s.card}>
                  {[
                    { mode: 'Ride', revenue: 45, color: SemanticColors.ride },
                    { mode: 'Shop', revenue: 30, color: SemanticColors.shop },
                    { mode: 'Eat', revenue: 20, color: SemanticColors.eat },
                    { mode: 'Errands', revenue: 5, color: SemanticColors.errands },
                  ].map((item) => (
                    <View key={item.mode} style={s.revenueRow}>
                      <View style={s.revenueLeft}>
                        <View style={[s.revenueDot, { backgroundColor: item.color }]} />
                        <Text style={s.revenueMode}>{item.mode}</Text>
                      </View>
                      <View style={s.revenueBarWrap}>
                        <View
                          style={[
                            s.revenueBar,
                            { width: `${item.revenue}%`, backgroundColor: item.color },
                          ]}
                        />
                      </View>
                      <Text style={s.revenuePct}>{item.revenue}%</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={s.section}>
                <Text style={s.sectionTitle}>Recent Disputes</Text>
                {disputes
                  .filter((d) => d.status !== 'resolved')
                  .slice(0, 3)
                  .map((d) => (
                    <TouchableOpacity
                      key={d.id}
                      style={s.disputeRow}
                      onPress={() => setSelectedDispute(d)}
                      activeOpacity={0.7}
                    >
                      <View style={s.disputeLeft}>
                        <View
                          style={[
                            s.priorityDot,
                            {
                              backgroundColor:
                                d.priority === 'high'
                                  ? Colors.error
                                  : d.priority === 'medium'
                                    ? Colors.warning
                                    : Colors.info,
                            },
                          ]}
                        />
                        <View>
                          <Text style={s.disputeUser}>{d.user}</Text>
                          <Text style={s.disputeDesc}>{d.desc}</Text>
                        </View>
                      </View>
                      <StatusBadge status={d.status === 'reviewing' ? 'processing' : d.status} />
                    </TouchableOpacity>
                  ))}
              </View>
            </>
          )}

          {activeTab === 'users' && (
            <View style={s.section}>
              <View style={s.searchBar}>
                <Icon name="search" size={18} color={Colors.textTertiary} />
                <TextInput
                  style={s.searchInput}
                  placeholder="Search users by name, email, or ID..."
                  placeholderTextColor={Colors.textTertiary}
                  value={userSearch}
                  onChangeText={setUserSearch}
                />
              </View>
              {filteredUsers.map((u) => (
                <View key={u.id} style={s.userCard}>
                  <View style={s.userTop}>
                    <View style={s.userAvatar}>
                      <Text style={s.userAvatarText}>{u.name.charAt(0)}</Text>
                    </View>
                    <View style={s.userInfo}>
                      <Text style={s.userName}>{u.name}</Text>
                      <Text style={s.userEmail}>{u.email}</Text>
                    </View>
                    <StatusBadge status={u.status} />
                  </View>
                  <View style={s.userMeta}>
                    <View style={s.typeBadge}>
                      <Text style={s.typeBadgeText}>{u.type}</Text>
                    </View>
                    <Text style={s.userMetaText}>KYC Tier {u.kycTier}</Text>
                    <Text style={s.userMetaText}>${u.totalSpent}</Text>
                    <Text style={s.userMetaText}>{u.lastActive}</Text>
                  </View>
                  <View style={s.userActions}>
                    <Button
                      title={u.status === 'frozen' ? 'Unfreeze' : 'Freeze'}
                      variant={u.status === 'frozen' ? 'primary' : 'danger'}
                      size="small"
                      fullWidth={false}
                      onPress={() => handleFreezeUser(u.id)}
                    />
                    <Button
                      title="View"
                      variant="ghost"
                      size="small"
                      fullWidth={false}
                      onPress={() => setSelectedUser(u)}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'transactions' && (
            <View style={s.section}>
              <View style={s.card}>
                {RECENT_TRANSACTIONS.map((txn, i) => (
                  <React.Fragment key={txn.id}>
                    <View style={s.txnRow}>
                      <View style={s.txnLeft}>
                        <View
                          style={[
                            s.txnIcon,
                            {
                              backgroundColor:
                                txn.mode === 'ride'
                                  ? SemanticColors.rideLight
                                  : txn.mode === 'shop'
                                    ? SemanticColors.shopLight
                                    : SemanticColors.eatLight,
                            },
                          ]}
                        >
                          <Icon
                            name={
                              txn.mode === 'ride'
                                ? 'car'
                                : txn.mode === 'shop'
                                  ? 'bag-handle'
                                  : 'fast-food'
                            }
                            size={16}
                            color={
                              txn.mode === 'ride'
                                ? SemanticColors.ride
                                : txn.mode === 'shop'
                                  ? SemanticColors.shop
                                  : SemanticColors.eat
                            }
                          />
                        </View>
                        <View>
                          <View style={s.txnTop}>
                            <Text style={s.txnUser}>{txn.user}</Text>
                            {txn.flagged && (
                              <View style={s.flagBadge}>
                                <Text style={s.flagText}>Flagged</Text>
                              </View>
                            )}
                          </View>
                          <Text style={s.txnType}>{txn.type}</Text>
                          <Text style={s.txnTime}>{txn.createdAt}</Text>
                        </View>
                      </View>
                      <View style={s.txnRight}>
                        <Text style={s.txnAmount}>${txn.amount.toFixed(2)}</Text>
                        <StatusBadge status={txn.status} />
                      </View>
                    </View>
                    {i < RECENT_TRANSACTIONS.length - 1 && <View style={s.divider} />}
                  </React.Fragment>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'disputes' && (
            <View style={s.section}>
              {disputes.map((d, i) => (
                <TouchableOpacity
                  key={d.id}
                  style={s.disputeCard}
                  onPress={() => setSelectedDispute(d)}
                  activeOpacity={0.7}
                >
                  <View style={s.disputeCardTop}>
                    <View style={s.disputeCardLeft}>
                      <View
                        style={[
                          s.priorityDotLg,
                          {
                            backgroundColor:
                              d.priority === 'high'
                                ? Colors.error
                                : d.priority === 'medium'
                                  ? Colors.warning
                                  : Colors.info,
                          },
                        ]}
                      />
                      <View>
                        <Text style={s.disputeCardUser}>{d.user}</Text>
                        <Text style={s.disputeCardType}>
                          {d.type} • ${d.amount.toFixed(2)}
                        </Text>
                      </View>
                    </View>
                    <StatusBadge status={d.status === 'reviewing' ? 'processing' : d.status} />
                  </View>
                  <Text style={s.disputeCardDesc}>{d.desc}</Text>
                  <Text style={s.disputeCardTime}>{d.createdAt}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {activeTab === 'compliance' && (
            <View style={s.section}>
              <View style={s.complianceHeader}>
                <View>
                  <Text style={s.sectionTitle}>Driver Compliance Monitoring</Text>
                  <Text style={s.complianceSubtitle}>Sobriety, verification & safety status</Text>
                </View>
                <View
                  style={[
                    s.complianceStatusPill,
                    {
                      backgroundColor:
                        driverVerification?.sobrietyStatus === 'clear'
                          ? Colors.successLight
                          : Colors.errorLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      s.complianceStatusDot,
                      {
                        backgroundColor:
                          driverVerification?.sobrietyStatus === 'clear'
                            ? Colors.success
                            : Colors.error,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      s.complianceStatusText,
                      {
                        color:
                          driverVerification?.sobrietyStatus === 'clear'
                            ? Colors.success
                            : Colors.error,
                      },
                    ]}
                  >
                    {driverVerification?.sobrietyStatus === 'clear' ? 'CLEAR' : 'FLAGGED'}
                  </Text>
                </View>
              </View>

              {driverVerification && (
                <View style={s.complianceCard}>
                  <View style={s.complianceCardTop}>
                    <View style={s.complianceDriverInfo}>
                      <View style={s.complianceAvatar}>
                        <Text style={s.complianceAvatarText}>
                          {driverVerification.driverName.charAt(0)}
                        </Text>
                      </View>
                      <View>
                        <Text style={s.complianceDriverName}>{driverVerification.driverName}</Text>
                        <Text style={s.complianceDriverMeta}>{driverVerification.driverPhone}</Text>
                      </View>
                    </View>
                    <StatusBadge status={driverVerification.overallStatus} />
                  </View>

                  <View style={s.complianceStatsRow}>
                    <View style={s.complianceStat}>
                      <Text
                        style={[
                          s.complianceStatValue,
                          {
                            color:
                              driverVerification.sobrietyViolations >= 3
                                ? Colors.error
                                : driverVerification.sobrietyViolations >= 2
                                  ? Colors.warning
                                  : Colors.success,
                          },
                        ]}
                      >
                        {driverVerification.sobrietyViolations}
                      </Text>
                      <Text style={s.complianceStatLabel}>Violations</Text>
                    </View>
                    <View style={s.complianceStat}>
                      <Text style={s.complianceStatValue}>{sobrietyChecks.length}</Text>
                      <Text style={s.complianceStatLabel}>Total Checks</Text>
                    </View>
                    <View style={s.complianceStat}>
                      <Text
                        style={[
                          s.complianceStatValue,
                          {
                            color:
                              driverVerification.sobrietyStatus === 'clear'
                                ? Colors.success
                                : Colors.error,
                          },
                        ]}
                      >
                        {driverVerification.sobrietyStatus === 'clear' ? 'OK' : 'BLOCKED'}
                      </Text>
                      <Text style={s.complianceStatLabel}>Sobriety</Text>
                    </View>
                  </View>

                  {driverVerification.sobrietyBlockedUntil && (
                    <View style={s.complianceBlockInfo}>
                      <Icon name="time-outline" size={16} color={Colors.error} />
                      <Text style={s.complianceBlockText}>
                        Blocked until {formatBlockedUntil(driverVerification.sobrietyBlockedUntil)}
                      </Text>
                    </View>
                  )}

                  {driverVerification.sobrietyStatus === 'under_review' && (
                    <View style={s.complianceReviewInfo}>
                      <Icon name="alert-circle" size={16} color={Colors.warning} />
                      <Text style={s.complianceReviewText}>
                        Pending investigation — driver is blocked while under review
                      </Text>
                    </View>
                  )}

                  <View style={s.complianceActions}>
                    <Button
                      title="Investigate"
                      variant="outline"
                      size="small"
                      fullWidth={false}
                      onPress={() =>
                        reportDriverForIntoxication(
                          driverVerification.driverId,
                          driverVerification.driverName,
                          user.name,
                          'Admin-initiated investigation'
                        )
                      }
                    />
                    <Button
                      title="Clear Block"
                      variant="primary"
                      size="small"
                      fullWidth={false}
                      onPress={clearDriverBlock}
                      disabled={
                        !driverVerification.sobrietyBlockedUntil &&
                        driverVerification.sobrietyStatus === 'clear'
                      }
                    />
                    <Button
                      title="Penalize"
                      variant="danger"
                      size="small"
                      fullWidth={false}
                      onPress={penalizeDriverPermanently}
                    />
                  </View>
                </View>
              )}

              <Text style={s.sectionTitle}>Recent Sobriety Checks</Text>
              {sobrietyChecks.length === 0 ? (
                <View style={s.emptyCompliance}>
                  <Icon name="shield-checkmark" size={40} color={Colors.textTertiary} />
                  <Text style={s.emptyComplianceText}>No sobriety checks recorded yet</Text>
                </View>
              ) : (
                [...sobrietyChecks].reverse().map((check) => {
                  const passed = check.result === 'pass';
                  const failed = check.result === 'fail';
                  return (
                    <View key={check.id} style={s.checkCard}>
                      <View style={s.checkTop}>
                        <View
                          style={[
                            s.checkIcon,
                            {
                              backgroundColor: passed
                                ? Colors.successLight
                                : failed
                                  ? Colors.errorLight
                                  : Colors.surfaceSecondary,
                            },
                          ]}
                        >
                          <Icon
                            name={
                              passed ? 'checkmark-circle' : failed ? 'close-circle' : 'time-outline'
                            }
                            size={18}
                            color={
                              passed ? Colors.success : failed ? Colors.error : Colors.textTertiary
                            }
                          />
                        </View>
                        <View style={s.checkInfo}>
                          <Text style={s.checkDriver}>{check.driverName}</Text>
                          <Text style={s.checkMeta}>
                            {check.triggeredBy === 'report'
                              ? 'Passenger report'
                              : check.triggeredBy === 'random'
                                ? 'Random check'
                                : check.triggeredBy === 'ai'
                                  ? 'AI detection'
                                  : 'Self-initiated'}
                            {check.reportedBy ? ` · by ${check.reportedBy}` : ''}
                          </Text>
                          <Text style={s.checkTime}>
                            {new Date(check.createdAt).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                            {' · '}
                            {new Date(check.createdAt).toLocaleTimeString('en-GB', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Text>
                        </View>
                        <StatusBadge
                          status={passed ? 'Approved' : failed ? 'Blocked' : 'Processing'}
                          size="small"
                        />
                      </View>
                      {check.reportReason && (
                        <Text style={s.checkReason}>Reason: {check.reportReason}</Text>
                      )}
                      {check.blockedUntil && (
                        <Text style={s.checkBlockedUntil}>
                          Blocked until {formatBlockedUntil(check.blockedUntil)}
                        </Text>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          )}

          {activeTab === 'settings' && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Fee Structure</Text>
              <View style={s.card}>
                {[
                  { label: 'Ride', pct: 15 },
                  { label: 'Shop', pct: 12 },
                  { label: 'Eat', pct: 12 },
                  { label: 'Errands', pct: 10 },
                  { label: 'Pro Discount', pct: 2 },
                ].map((item) => (
                  <View key={item.label} style={s.feeRow}>
                    <Text style={s.feeLabel}>{item.label}</Text>
                    <Text style={s.feeValue}>{item.pct}%</Text>
                  </View>
                ))}
              </View>

              <Text style={s.sectionTitle}>Promo Codes</Text>
              <TouchableOpacity onPress={() => setShowPromoModal(true)} style={s.promoCard}>
                {PROMO_CODES.map((p, i) => (
                  <React.Fragment key={p.id}>
                    <View style={s.promoRow}>
                      <View>
                        <Text style={s.promoCode}>{p.code}</Text>
                        <Text style={s.promoDesc}>
                          {p.discount}% off • {p.usage}/{p.limit} used
                        </Text>
                      </View>
                      <View style={s.promoRight}>
                        <Text style={s.promoExpiry}>{p.expiry}</Text>
                        <StatusBadge status={p.active ? 'active' : 'inactive'} />
                      </View>
                    </View>
                    {i < PROMO_CODES.length - 1 && <View style={s.divider} />}
                  </React.Fragment>
                ))}
              </TouchableOpacity>
            </View>
          )}

          {activeTab === 'ucp' && (
            <View style={s.section}>
              <View style={s.metricsGrid}>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.infoLight }]}>
                    <Icon name="storefront" size={20} color={Colors.info} />
                  </View>
                  <Text style={s.metricValue}>{UCP_METRICS.activeMerchants}</Text>
                  <Text style={s.metricLabel}>Merchants</Text>
                </View>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.successLight }]}>
                    <Icon name="cart" size={20} color={Colors.success} />
                  </View>
                  <Text style={s.metricValue}>{UCP_METRICS.totalOrders}</Text>
                  <Text style={s.metricLabel}>Orders</Text>
                </View>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.errorLight }]}>
                    <Icon name="warning" size={20} color={Colors.error} />
                  </View>
                  <Text style={[s.metricValue, { color: Colors.error }]}>
                    {UCP_METRICS.syncErrors}
                  </Text>
                  <Text style={s.metricLabel}>Errors</Text>
                </View>
                <View style={s.metricCard}>
                  <View style={[s.metricIcon, { backgroundColor: Colors.primarySurface }]}>
                    <Icon name="sync" size={20} color={Colors.primary} />
                  </View>
                  <Text style={s.metricValue}>Sync</Text>
                  <Text style={s.metricLabel}>{UCP_METRICS.lastSync}</Text>
                </View>
              </View>

              <Text style={s.sectionTitle}>Sync Errors</Text>
              {UCP_METRICS.errors.map((err, i) => (
                <View key={i} style={s.errorCard}>
                  <View style={s.errorTop}>
                    <Icon name="alert-circle" size={16} color={Colors.error} />
                    <Text style={s.errorMerchant}>{err.merchant}</Text>
                  </View>
                  <Text style={s.errorText}>{err.error}</Text>
                  <Text style={s.errorTime}>{err.time}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <Modal visible={!!selectedDispute} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              {selectedDispute && (
                <>
                  <View style={s.modalHeader}>
                    <TouchableOpacity onPress={() => setSelectedDispute(null)} activeOpacity={0.7}>
                      <Icon name="close" size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={s.modalTitle}>Dispute {selectedDispute.id}</Text>
                    <StatusBadge
                      status={
                        selectedDispute.status === 'reviewing'
                          ? 'processing'
                          : selectedDispute.status
                      }
                    />
                  </View>
                  <View style={s.modalBody}>
                    <Text style={s.modalLabel}>User</Text>
                    <Text style={s.modalValue}>{selectedDispute.user}</Text>
                    <Text style={s.modalLabel}>Type</Text>
                    <Text style={s.modalValue}>{selectedDispute.type}</Text>
                    <Text style={s.modalLabel}>Description</Text>
                    <Text style={s.modalValue}>{selectedDispute.desc}</Text>
                    <Text style={s.modalLabel}>Amount</Text>
                    <Text style={s.modalValue}>${selectedDispute.amount.toFixed(2)}</Text>
                    <Text style={s.modalLabel}>Priority</Text>
                    <View
                      style={[
                        s.priorityPill,
                        {
                          backgroundColor:
                            selectedDispute.priority === 'high'
                              ? Colors.errorLight
                              : selectedDispute.priority === 'medium'
                                ? Colors.warningLight
                                : Colors.infoLight,
                          alignSelf: 'flex-start',
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color:
                            selectedDispute.priority === 'high'
                              ? Colors.error
                              : selectedDispute.priority === 'medium'
                                ? Colors.warning
                                : Colors.info,
                          fontWeight: '600',
                          ...Typography.caption1,
                        }}
                      >
                        {selectedDispute.priority}
                      </Text>
                    </View>
                  </View>
                  <View style={s.modalActions}>
                    <TouchableOpacity
                      style={s.refundBtn}
                      onPress={() => handleResolveDispute(selectedDispute.id, 'refund')}
                      activeOpacity={0.7}
                    >
                      <Icon name="refresh" size={18} color={Colors.white} />
                      <Text style={s.actionBtnText}>Refund & Resolve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={s.dismissBtn}
                      onPress={() => handleResolveDispute(selectedDispute.id, 'dismiss')}
                      activeOpacity={0.7}
                    >
                      <Icon name="close-circle" size={18} color={Colors.error} />
                      <Text style={[s.actionBtnText, { color: Colors.error }]}>Dismiss</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>

        <Modal visible={!!selectedUser} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              {selectedUser && (
                <>
                  <View style={s.modalHeader}>
                    <TouchableOpacity onPress={() => setSelectedUser(null)} activeOpacity={0.7}>
                      <Icon name="close" size={24} color={Colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={s.modalTitle}>User Profile</Text>
                    <StatusBadge
                      status={selectedUser.status === 'frozen' ? 'inactive' : 'active'}
                    />
                  </View>
                  <View style={s.modalBody}>
                    <View style={s.userDetailCard}>
                      <View style={s.userDetailAvatar}>
                        <Text style={s.userDetailAvatarText}>{selectedUser.name.charAt(0)}</Text>
                      </View>
                      <View style={s.userDetailInfo}>
                        <Text style={s.userDetailName}>{selectedUser.name}</Text>
                        <View style={s.typeBadge}>
                          <Text style={s.typeBadgeText}>{selectedUser.type}</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={s.modalLabel}>User ID</Text>
                    <Text style={s.modalValue}>{selectedUser.id}</Text>
                    <Text style={s.modalLabel}>Email</Text>
                    <Text style={s.modalValue}>{selectedUser.email}</Text>
                    <Text style={s.modalLabel}>Phone</Text>
                    <Text style={s.modalValue}>{selectedUser.phone}</Text>
                    <Text style={s.modalLabel}>KYC Tier</Text>
                    <Text style={s.modalValue}>{selectedUser.kycTier}</Text>
                    <Text style={s.modalLabel}>Total Spent</Text>
                    <Text style={s.modalValue}>${selectedUser.totalSpent.toLocaleString()}</Text>
                    <Text style={s.modalLabel}>Last Active</Text>
                    <Text style={s.modalValue}>{selectedUser.lastActive}</Text>
                  </View>
                  <View style={s.modalActions}>
                    <Button
                      title={selectedUser.status === 'frozen' ? 'Unfreeze' : 'Freeze'}
                      variant={selectedUser.status === 'frozen' ? 'primary' : 'danger'}
                      fullWidth={false}
                      onPress={() => {
                        handleFreezeUser(selectedUser.id);
                        setSelectedUser(null);
                      }}
                    />
                    <Button
                      title="Call"
                      variant="outline"
                      fullWidth={false}
                      onPress={() =>
                        Linking.openURL(`tel:${selectedUser.phone.replace(/\s/g, '')}`)
                      }
                    />
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>

        <Modal visible={showPromoModal} animationType="slide" transparent>
          <View style={s.modalOverlay}>
            <View style={s.modalContent}>
              <View style={s.modalHeader}>
                <TouchableOpacity onPress={() => setShowPromoModal(false)} activeOpacity={0.7}>
                  <Icon name="close" size={24} color={Colors.textPrimary} />
                </TouchableOpacity>
                <Text style={s.modalTitle}>Promo Codes</Text>
                <View style={{ width: 24 }} />
              </View>
              <View style={s.modalBody}>
                {PROMO_CODES.map((p) => (
                  <View key={p.id} style={s.promoDetailCard}>
                    <View style={s.promoDetailTop}>
                      <Text style={s.promoCodeLabel}>{p.code}</Text>
                      <StatusBadge status={p.active ? 'active' : 'inactive'} />
                    </View>
                    <Text style={s.promoDetailDesc}>{p.discount}% discount</Text>
                    <Text style={s.promoDetailMeta}>
                      Used: {p.usage}/{p.limit} • Expires: {p.expiry}
                    </Text>
                  </View>
                ))}
              </View>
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
  headerBg: {
    backgroundColor: Colors.textPrimary,
    borderBottomLeftRadius: BorderRadius.xxl,
    borderBottomRightRadius: BorderRadius.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingTop: Spacing.m,
    paddingBottom: Spacing.s,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.white },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(22,163,74,0.2)',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  statusText: { ...Typography.caption1, color: Colors.white, fontWeight: '600' },
  signOutBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.s,
  },
  tabScroll: { paddingBottom: Spacing.ms },
  tabScrollContent: { paddingHorizontal: Spacing.ml, gap: Spacing.s, paddingBottom: Spacing.s },
  headerTab: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.ms,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  headerTabActive: { backgroundColor: Colors.primary },
  headerTabText: { ...Typography.subhead, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  headerTabTextActive: { color: Colors.white, fontWeight: '600' },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    gap: Spacing.s,
  },
  metricCard: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  metricValue: { ...Typography.title2, color: Colors.textPrimary },
  metricLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },
  section: { paddingHorizontal: Spacing.l, marginTop: Spacing.l },
  sectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.ms },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  healthGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  healthCard: {
    width: '47.5%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 64,
  },
  healthDot: { width: 12, height: 12, borderRadius: 6 },
  healthValue: { ...Typography.headline, color: Colors.textPrimary, fontWeight: '700' },
  healthLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  revenueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.ms,
    gap: Spacing.s,
  },
  revenueLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, width: 80 },
  revenueDot: { width: 10, height: 10, borderRadius: 5 },
  revenueMode: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  revenueBarWrap: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  revenueBar: { height: 8, borderRadius: 4 },
  revenuePct: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
  disputeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.s,
  },
  disputeLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  priorityDot: { width: 10, height: 10, borderRadius: 5 },
  disputeUser: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  disputeDesc: { ...Typography.caption1, color: Colors.textSecondary, marginTop: Spacing.xxxs },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    height: 44,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.ms,
  },
  searchInput: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
    marginLeft: Spacing.s,
    paddingVertical: 0,
  },
  userCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.s,
  },
  userTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginBottom: Spacing.s },
  userAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: { ...Typography.headline, color: Colors.white, fontWeight: '700' },
  userInfo: { flex: 1 },
  userName: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  userEmail: { ...Typography.caption1, color: Colors.textTertiary },
  userMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, marginBottom: Spacing.s },
  userMetaText: { ...Typography.caption1, color: Colors.textTertiary },
  userDetailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
  },
  userDetailAvatar: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDetailAvatarText: { ...Typography.title1, color: Colors.white, fontWeight: '700' },
  userDetailInfo: { flex: 1, gap: Spacing.xs },
  userDetailName: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '700' },
  typeBadge: {
    backgroundColor: Colors.primarySurface,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
  },
  typeBadgeText: { ...Typography.caption2, color: Colors.primary, fontWeight: '600' },
  userActions: { flexDirection: 'row', gap: Spacing.s },
  txnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  txnLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  txnIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txnTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  txnUser: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  flagBadge: {
    backgroundColor: Colors.errorLight,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  flagText: { ...Typography.caption2, color: Colors.error, fontWeight: '600' },
  txnType: { ...Typography.caption1, color: Colors.textTertiary },
  txnTime: { ...Typography.caption2, color: Colors.textTertiary },
  txnRight: { alignItems: 'flex-end', gap: Spacing.xs },
  txnAmount: { ...Typography.headline, color: Colors.textPrimary },
  divider: { height: 1, backgroundColor: Colors.divider },
  disputeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.s,
  },
  disputeCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.s,
  },
  disputeCardLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s, flex: 1 },
  priorityDotLg: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  disputeCardUser: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  disputeCardType: { ...Typography.caption1, color: Colors.textTertiary },
  disputeCardDesc: { ...Typography.subhead, color: Colors.textSecondary, marginBottom: Spacing.xs },
  disputeCardTime: { ...Typography.caption2, color: Colors.textTertiary },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  feeLabel: { ...Typography.callout, color: Colors.textPrimary },
  feeValue: { ...Typography.headline, color: Colors.textPrimary },
  promoCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  promoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  promoCode: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  promoDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  promoRight: { alignItems: 'flex-end', gap: Spacing.xs },
  promoExpiry: { ...Typography.caption1, color: Colors.textTertiary },
  complianceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.ms,
  },
  complianceSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
  },
  complianceStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  complianceStatusDot: { width: 8, height: 8, borderRadius: 4 },
  complianceStatusText: { ...Typography.caption1, fontWeight: '700' },
  complianceCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.l,
    ...Shadow.xs,
  },
  complianceCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.m,
  },
  complianceDriverInfo: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  complianceAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: SemanticColors.ride,
    alignItems: 'center',
    justifyContent: 'center',
  },
  complianceAvatarText: { ...Typography.headline, color: Colors.white, fontWeight: '700' },
  complianceDriverName: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  complianceDriverMeta: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  complianceStatsRow: { flexDirection: 'row', gap: Spacing.s, marginBottom: Spacing.m },
  complianceStat: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.ms,
    alignItems: 'center',
  },
  complianceStatValue: { ...Typography.title3, color: Colors.textPrimary, fontWeight: '700' },
  complianceStatLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
  },
  complianceBlockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: Spacing.s,
  },
  complianceBlockText: { ...Typography.footnote, color: Colors.error, fontWeight: '600', flex: 1 },
  complianceReviewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.s,
    marginBottom: Spacing.s,
  },
  complianceReviewText: {
    ...Typography.footnote,
    color: Colors.warning,
    fontWeight: '600',
    flex: 1,
  },
  complianceActions: { flexDirection: 'row', gap: Spacing.s },
  emptyCompliance: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyComplianceText: { ...Typography.subhead, color: Colors.textTertiary, marginTop: Spacing.s },
  checkCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.s,
  },
  checkTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  checkIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkInfo: { flex: 1 },
  checkDriver: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  checkMeta: { ...Typography.caption1, color: Colors.textSecondary, marginTop: Spacing.xxxs },
  checkTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  checkReason: { ...Typography.footnote, color: Colors.textSecondary, marginTop: Spacing.s },
  checkBlockedUntil: {
    ...Typography.caption1,
    color: Colors.error,
    marginTop: Spacing.xxs,
    fontWeight: '600',
  },
  errorCard: {
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  errorTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.xs,
  },
  errorMerchant: { ...Typography.callout, color: Colors.textPrimary, fontWeight: '600' },
  errorText: { ...Typography.subhead, color: Colors.textSecondary },
  errorTime: { ...Typography.caption2, color: Colors.textTertiary, marginTop: Spacing.xxs },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xxl,
    borderTopRightRadius: BorderRadius.xxl,
    maxHeight: '80%',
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
  modalBody: { padding: Spacing.ml },
  modalLabel: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    marginTop: Spacing.ms,
    marginBottom: Spacing.xxs,
  },
  modalValue: { ...Typography.callout, color: Colors.textPrimary },
  priorityPill: {
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxxs,
    borderRadius: BorderRadius.full,
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.ml,
    gap: Spacing.s,
    marginTop: Spacing.s,
  },
  refundBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
  },
  dismissBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.ms,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  actionBtnText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  promoDetailCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
  },
  promoDetailTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  promoCodeLabel: { ...Typography.headline, color: Colors.primary, fontWeight: '700' },
  promoDetailDesc: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxs,
  },
  promoDetailMeta: { ...Typography.caption1, color: Colors.textTertiary },
});

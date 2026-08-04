import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon, IconCircle } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';
import { StatusBadge } from '../../src/components/Badge';
import { UnifiedSearchBar } from '../../src/components/UnifiedSearchBar';
import { mockLifeVaultItems } from '../../src/data/mockData';
import { LifeVaultItem } from '../../src/types';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

const CATEGORY_TABS = ['All', 'Bills', 'Insurance', 'Documents', 'Subscriptions', 'Family'];

const CATEGORY_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
  bill: { icon: 'receipt-outline', color: Colors.warning, bg: Colors.warningLight },
  insurance: { icon: 'shield-checkmark-outline', color: Colors.success, bg: Colors.successLight },
  subscription: { icon: 'card-outline', color: Colors.info, bg: Colors.infoLight },
  document: { icon: 'folder-outline', color: Colors.primary, bg: Colors.primarySurface },
  contract: {
    icon: 'document-text',
    color: SemanticColors.errands,
    bg: SemanticColors.errandsLight,
  },
};

const SORT_OPTIONS = [
  { key: 'dueDate', label: 'Due Date' },
  { key: 'name', label: 'Name' },
  { key: 'category', label: 'Category' },
] as const;

type SortKey = (typeof SORT_OPTIONS)[number]['key'];

function formatDate(dateString?: string) {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isDueSoon(dateString?: string): boolean {
  if (!dateString) return false;
  const due = new Date(dateString).getTime();
  const now = Date.now();
  const week = 7 * 24 * 60 * 60 * 1000;
  return due > now && due < now + week;
}

function isOverdue(dateString?: string): boolean {
  if (!dateString) return false;
  return new Date(dateString).getTime() < Date.now();
}

function getItemStatus(item: LifeVaultItem): string {
  if (item.status === 'pending' && item.dueDate && isOverdue(item.dueDate)) return 'overdue';
  if (item.status === 'pending' && item.dueDate && isDueSoon(item.dueDate)) return 'due_soon';
  if (item.expiryDate && isDueSoon(item.expiryDate)) return 'expiring';
  return item.status;
}

function getStatusBadgeProps(status: string): { status: string; label: string } {
  switch (status) {
    case 'overdue':
      return { status: 'error', label: 'Overdue' };
    case 'due_soon':
      return { status: 'warning', label: 'Due Soon' };
    case 'expiring':
      return { status: 'warning', label: 'Expiring' };
    case 'pending':
      return { status: 'warning', label: 'Pending' };
    case 'active':
      return { status: 'success', label: 'Active' };
    default:
      return { status: 'default', label: status };
  }
}

export default function LifeVaultScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const [activeTab, setActiveTab] = useState('All');
  const [sortKey, setSortKey] = useState<SortKey>('dueDate');
  const [selectedItem, setSelectedItem] = useState<LifeVaultItem | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const filteredItems = useMemo(() => {
    let items = [...mockLifeVaultItems];

    if (activeTab !== 'All') {
      const cat = activeTab.toLowerCase();
      items = items.filter((item) => {
        if (cat === 'bills') return item.category === 'bill';
        if (cat === 'insurance') return item.category === 'insurance';
        if (cat === 'documents') return item.category === 'document';
        if (cat === 'subscriptions') return item.category === 'subscription';
        if (cat === 'family') return item.category === 'contract';
        return true;
      });
    }

    items.sort((a, b) => {
      switch (sortKey) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'category':
          return a.category.localeCompare(b.category);
        case 'dueDate':
        default: {
          const da = a.dueDate || a.expiryDate || '';
          const db = b.dueDate || b.expiryDate || '';
          return da.localeCompare(db);
        }
      }
    });

    return items;
  }, [activeTab, sortKey]);

  const totalItems = mockLifeVaultItems.length;
  const dueSoonCount = mockLifeVaultItems.filter(
    (i) => (i.dueDate && isDueSoon(i.dueDate)) || (i.expiryDate && isDueSoon(i.expiryDate))
  ).length;
  const overdueCount = mockLifeVaultItems.filter((i) => i.dueDate && isOverdue(i.dueDate)).length;
  const monthlyTotal = mockLifeVaultItems
    .filter((i) => i.category === 'bill' || i.category === 'subscription')
    .reduce((sum, i) => {
      const match = i.value.match(/\$?([\d.]+)/);
      return sum + (match ? parseFloat(match[1]) : 0);
    }, 0);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <SkeletonLoader height={30} width="40%" style={{ marginBottom: 16 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => safeBack()} style={s.backBtn} activeOpacity={0.7}>
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={s.headerCenter}>
            <Icon name="shield-checkmark-outline" size={20} color={Colors.primary} />
            <Text style={s.headerTitle}>Life Vault</Text>
          </View>
          <TouchableOpacity style={s.headerBtn} activeOpacity={0.7}>
            <Icon name="add" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.statsRow}>
            <View style={s.statCard}>
              <IconCircle
                iconName="folder-open-outline"
                backgroundColor={Colors.primarySurface}
                iconColor={Colors.primary}
                size={36}
                iconSize={18}
              />
              <Text style={s.statValue}>{totalItems}</Text>
              <Text style={s.statLabel}>Total Items</Text>
            </View>
            <View style={s.statCard}>
              <IconCircle
                iconName="alarm-outline"
                backgroundColor={overdueCount > 0 ? Colors.errorLight : Colors.warningLight}
                iconColor={overdueCount > 0 ? Colors.error : Colors.warning}
                size={36}
                iconSize={18}
              />
              <Text style={[s.statValue, overdueCount > 0 && { color: Colors.error }]}>
                {overdueCount > 0 ? overdueCount : dueSoonCount}
              </Text>
              <Text style={s.statLabel}>{overdueCount > 0 ? 'Overdue' : 'Due Soon'}</Text>
            </View>
            <View style={s.statCard}>
              <IconCircle
                iconName="cash-outline"
                backgroundColor={Colors.successLight}
                iconColor={Colors.success}
                size={36}
                iconSize={18}
              />
              <Text style={s.statValue}>${monthlyTotal.toFixed(0)}</Text>
              <Text style={s.statLabel}>Monthly Bills</Text>
            </View>
          </View>

          <View style={s.searchRow}>
            <UnifiedSearchBar placeholder="Search vault items..." />
          </View>

          <View style={s.filterRow}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={s.tabsContainer}
            >
              {CATEGORY_TABS.map((tab) => (
                <TouchableOpacity
                  key={tab}
                  style={[s.tab, activeTab === tab && s.tabActive]}
                  onPress={() => setActiveTab(tab)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.tabText, activeTab === tab && s.tabTextActive]}>{tab}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={s.sortRow}>
              {SORT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.key}
                  style={[s.sortChip, sortKey === opt.key && s.sortChipActive]}
                  onPress={() => setSortKey(opt.key)}
                  activeOpacity={0.7}
                >
                  <Text style={[s.sortChipText, sortKey === opt.key && s.sortChipTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {overdueCount > 0 && (
            <View style={s.alertBanner}>
              <Icon name="alert-circle" size={16} color={Colors.error} />
              <Text style={s.alertText}>
                {overdueCount} item{overdueCount > 1 ? 's' : ''} overdue — pay now to avoid late
                fees
              </Text>
            </View>
          )}

          <View style={s.itemsSection}>
            {filteredItems.length === 0 ? (
              <View style={s.emptyState}>
                <Icon name="folder-open-outline" size={48} color={Colors.textTertiary} />
                <Text style={s.emptyTitle}>No items found</Text>
                <Text style={s.emptySubtitle}>Tap + to add a new vault item</Text>
              </View>
            ) : (
              filteredItems.map((item) => {
                const status = getItemStatus(item);
                const badgeProps = getStatusBadgeProps(status);
                const config = CATEGORY_CONFIG[item.category] || CATEGORY_CONFIG.bill;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={s.card}
                    activeOpacity={0.7}
                    onPress={() => setSelectedItem(item)}
                  >
                    <View style={[s.itemIconWrap, { backgroundColor: config.bg }]}>
                      <Icon name={config.icon} size={20} color={config.color} />
                    </View>
                    <View style={s.itemInfo}>
                      <Text style={s.itemName}>{item.name}</Text>
                      <Text style={s.itemValue}>{item.value}</Text>
                      <Text style={s.itemDate}>
                        {item.dueDate
                          ? `Due ${formatDate(item.dueDate)}`
                          : item.expiryDate
                            ? `Expires ${formatDate(item.expiryDate)}`
                            : ''}
                      </Text>
                    </View>
                    <View style={s.cardRight}>
                      <StatusBadge status={badgeProps.label} />
                      {(item.category === 'bill' || item.category === 'subscription') &&
                        status !== 'active' && (
                          <TouchableOpacity style={s.payBtn} activeOpacity={0.7} onPress={() => {}}>
                            <Text style={s.payBtnText}>Pay</Text>
                          </TouchableOpacity>
                        )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>

          <View style={s.actionSection}>
            <Button
              title="Add New Item"
              onPress={() => {}}
              variant="primary"
              leftIcon={<Icon name="add" size={18} color={Colors.white} />}
            />
            <TouchableOpacity style={s.familyLink} activeOpacity={0.7}>
              <Icon name="people" size={18} color={Colors.primary} />
              <Text style={s.familyLinkText}>Family Shared Vault</Text>
              <Icon name="chevron-forward" size={16} color={Colors.textTertiary} />
            </TouchableOpacity>
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>

      {/* ── ITEM DETAIL MODAL ── */}
      <Modal
        visible={!!selectedItem}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <Pressable style={s.detailOverlay} onPress={() => setSelectedItem(null)}>
          <Pressable style={s.detailSheet} onPress={() => {}}>
            {selectedItem &&
              (() => {
                const config = CATEGORY_CONFIG[selectedItem.category] || CATEGORY_CONFIG.bill;
                const status = getItemStatus(selectedItem);
                const badgeProps = getStatusBadgeProps(status);
                return (
                  <>
                    <View style={s.detailHandle} />
                    <View style={s.detailHeader}>
                      <View style={[s.detailIconLarge, { backgroundColor: config.bg }]}>
                        <Icon name={config.icon} size={28} color={config.color} />
                      </View>
                      <View style={s.detailHeaderText}>
                        <Text style={s.detailTitle}>{selectedItem.name}</Text>
                        <StatusBadge status={badgeProps.label} />
                      </View>
                    </View>

                    <View style={s.detailFields}>
                      <View style={s.detailField}>
                        <Text style={s.detailFieldLabel}>Value</Text>
                        <Text style={s.detailFieldValue}>{selectedItem.value}</Text>
                      </View>
                      {selectedItem.dueDate && (
                        <View style={s.detailField}>
                          <Text style={s.detailFieldLabel}>Due Date</Text>
                          <Text style={s.detailFieldValue}>{formatDate(selectedItem.dueDate)}</Text>
                        </View>
                      )}
                      {selectedItem.expiryDate && (
                        <View style={s.detailField}>
                          <Text style={s.detailFieldLabel}>Expiry</Text>
                          <Text style={s.detailFieldValue}>
                            {formatDate(selectedItem.expiryDate)}
                          </Text>
                        </View>
                      )}
                      <View style={s.detailField}>
                        <Text style={s.detailFieldLabel}>Category</Text>
                        <Text style={s.detailFieldValue}>{selectedItem.category}</Text>
                      </View>
                    </View>

                    <View style={s.detailActions}>
                      {(selectedItem.category === 'bill' ||
                        selectedItem.category === 'subscription') &&
                        status !== 'active' && (
                          <Button
                            title="Pay Now"
                            onPress={() => {}}
                            variant="primary"
                            style={s.detailActionBtn}
                          />
                        )}
                      <Button
                        title="Remind Later"
                        onPress={() => setSelectedItem(null)}
                        variant="outline"
                        style={s.detailActionBtn}
                      />
                      {selectedItem.category === 'document' && (
                        <Button
                          title="View Document"
                          onPress={() => {}}
                          variant="outline"
                          style={s.detailActionBtn}
                        />
                      )}
                      {selectedItem.category === 'insurance' && (
                        <Button
                          title="View Policy"
                          onPress={() => {}}
                          variant="outline"
                          style={s.detailActionBtn}
                        />
                      )}
                    </View>

                    <TouchableOpacity
                      style={s.detailCloseBtn}
                      onPress={() => setSelectedItem(null)}
                      activeOpacity={0.7}
                    >
                      <Text style={s.detailCloseText}>Close</Text>
                    </TouchableOpacity>
                  </>
                );
              })()}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: Spacing.xxl },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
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
    ...Shadow.xs,
  },
  statValue: { ...Typography.title2, color: Colors.textPrimary, marginTop: Spacing.s },
  statLabel: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxs },
  searchRow: { paddingHorizontal: Spacing.l, marginTop: Spacing.m },
  filterRow: { paddingHorizontal: Spacing.l },
  tabsContainer: {
    paddingVertical: Spacing.m,
    gap: Spacing.s,
  },
  tab: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 40,
    justifyContent: 'center',
  },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { ...Typography.footnote, fontWeight: '600', color: Colors.textSecondary },
  tabTextActive: { color: Colors.white },
  sortRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.m,
  },
  sortChip: {
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortChipActive: { backgroundColor: Colors.primarySurface, borderColor: Colors.primaryMuted },
  sortChipText: { fontSize: 11, fontWeight: '600', color: Colors.textTertiary },
  sortChipTextActive: { color: Colors.primary },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginHorizontal: Spacing.l,
    marginBottom: Spacing.m,
    backgroundColor: Colors.errorLight,
    padding: Spacing.ms,
    borderRadius: BorderRadius.m,
  },
  alertText: { fontSize: 12, fontWeight: '600', color: Colors.error, flex: 1 },
  itemsSection: { paddingHorizontal: Spacing.l },
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xxl * 2, gap: Spacing.s },
  emptyTitle: { ...Typography.title3, color: Colors.textTertiary },
  emptySubtitle: { ...Typography.caption1, color: Colors.textTertiary, textAlign: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 72,
    ...Shadow.xs,
  },
  itemIconWrap: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.ms,
  },
  itemInfo: { flex: 1 },
  itemName: { ...Typography.headline, color: Colors.textPrimary },
  itemValue: { ...Typography.footnote, color: Colors.textSecondary, marginTop: Spacing.xxxs },
  itemDate: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  cardRight: { alignItems: 'flex-end', gap: 6 },
  payBtn: {
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.s,
  },
  payBtnText: { fontSize: 11, fontWeight: '800', color: Colors.success },
  actionSection: { paddingHorizontal: Spacing.l, marginTop: Spacing.l, gap: Spacing.ms },
  familyLink: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySurface,
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    gap: Spacing.s,
  },
  familyLinkText: { flex: 1, fontSize: 14, fontWeight: '700', color: Colors.primary },

  /* Detail Modal */
  detailOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.6)', justifyContent: 'flex-end' },
  detailSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingBottom: 40,
  },
  detailHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderLight,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  detailHeader: { flexDirection: 'row', gap: Spacing.m, paddingHorizontal: Spacing.l },
  detailIconLarge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHeaderText: { flex: 1, gap: Spacing.xs },
  detailTitle: { ...Typography.title2, color: Colors.textPrimary },
  detailFields: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
    backgroundColor: Colors.surfaceSecondary,
    marginHorizontal: Spacing.l,
    borderRadius: BorderRadius.m,
  },
  detailField: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailFieldLabel: { ...Typography.footnote, color: Colors.textTertiary },
  detailFieldValue: { ...Typography.footnote, fontWeight: '700', color: Colors.textPrimary },
  detailActions: { paddingHorizontal: Spacing.l, marginTop: Spacing.l, gap: Spacing.s },
  detailActionBtn: {},
  detailCloseBtn: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    paddingVertical: 14,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
  },
  detailCloseText: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
});

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

interface Props {
  visible: boolean;
  item: {
    id: string;
    name: string;
    description: string;
    price: number;
    modifiers?: { name: string; price: number }[];
  } | null;
  restaurantName: string;
  onClose: () => void;
  onAddToCart: (data: {
    item: any;
    modifiers: { name: string; price: number }[];
    qty: number;
  }) => void;
}

export default function CustomizationModal(props: Props) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const { visible, item, restaurantName, onClose, onAddToCart } = props;

  const [qty, setQty] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<string[]>([]);

  const toggleModifier = (name: string) => {
    setSelectedModifiers((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const modifierTotal =
    item?.modifiers
      ?.filter((m) => selectedModifiers.includes(m.name))
      .reduce((s, m) => s + m.price, 0) || 0;

  const unitPrice = (item?.price || 0) + modifierTotal;
  const total = unitPrice * qty;

  const formatPrice = (value: number) => `$${value.toFixed(2)}`;

  const handleAddToCart = () => {
    if (!item) return;
    const selectedModifierObjects =
      item.modifiers?.filter((m) => selectedModifiers.includes(m.name)) || [];
    onAddToCart({ item, modifiers: selectedModifierObjects, qty });
    onClose();
  };

  if (loading) {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <SkeletonLoader width={36} height={36} borderRadius={18} />
            <SkeletonLoader width={120} height={20} style={{ marginLeft: 16 }} />
          </View>
          {[1, 2, 3].map((i) => (
            <View key={i} style={{ marginBottom: 12 }}>
              <SkeletonCard />
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (!item) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handleBar} />

          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityLabel="Close customization modal"
            accessibilityRole="button"
          >
            <Icon name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.dishSection}>
              <View style={styles.dishImage}>
                <Icon name="restaurant" family="ionicons" size={28} color={SemanticColors.eat} />
              </View>
              <View style={styles.dishInfo}>
                <Text style={styles.dishName}>{item.name}</Text>
                <Text style={styles.dishDescription}>{item.description}</Text>
                <Text style={styles.dishPrice}>{formatPrice(item.price)}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            {item.modifiers && item.modifiers.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Customize your order</Text>
                  <Text style={styles.sectionSubtitle}>Optional</Text>
                </View>
                <View style={styles.modifiersList}>
                  {item.modifiers.map((modifier, index) => {
                    const isSelected = selectedModifiers.includes(modifier.name);
                    return (
                      <TouchableOpacity
                        key={index}
                        style={[styles.modifierRow, isSelected && styles.modifierRowSelected]}
                        activeOpacity={0.7}
                        onPress={() => toggleModifier(modifier.name)}
                      >
                        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                          {isSelected && (
                            <Icon
                              name="checkmark"
                              family="ionicons"
                              size={14}
                              color={Colors.white}
                            />
                          )}
                        </View>
                        <Text style={styles.modifierName}>{modifier.name}</Text>
                        <Text style={styles.modifierPrice}>+{formatPrice(modifier.price)}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <View style={styles.divider} />
              </>
            )}

            <View style={styles.quantitySection}>
              <Text style={styles.sectionTitle}>Quantity</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={[styles.stepperBtn, styles.stepperBtnMinus]}
                  activeOpacity={0.7}
                  onPress={() => setQty((prev) => Math.max(1, prev - 1))}
                >
                  <Icon
                    name="remove"
                    family="ionicons"
                    size={18}
                    color={qty === 1 ? Colors.textTertiary : Colors.textPrimary}
                  />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{qty}</Text>
                <TouchableOpacity
                  style={[styles.stepperBtn, styles.stepperBtnPlus]}
                  activeOpacity={0.7}
                  onPress={() => setQty((prev) => prev + 1)}
                >
                  <Icon name="add" family="ionicons" size={18} color={Colors.white} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.totalSection}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Subtotal</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(unitPrice)} x {qty}
                </Text>
              </View>
              <View style={styles.totalRowTotal}>
                <Text style={styles.totalLabelLarge}>Total</Text>
                <Text style={styles.totalValueLarge}>{formatPrice(total)}</Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.bottomBar}>
            <TouchableOpacity
              style={styles.addButton}
              activeOpacity={0.8}
              onPress={handleAddToCart}
            >
              <Icon name="cart" size={18} color={Colors.white} />
              <Text style={styles.addButtonText}>Add to Cart - {formatPrice(total)}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '85%',
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.textMuted,
    alignSelf: 'center',
    marginTop: Spacing.s,
    marginBottom: Spacing.m,
  },
  closeButton: {
    position: 'absolute',
    top: Spacing.s,
    right: Spacing.m,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  scrollContent: {
    paddingBottom: Spacing.m,
  },
  dishSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
  },
  dishImage: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.eatLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dishInfo: {
    flex: 1,
    marginLeft: Spacing.m,
  },
  dishName: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.xxxs,
  },
  dishDescription: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginBottom: Spacing.xs,
  },
  dishPrice: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.m,
    marginHorizontal: Spacing.l,
  },
  sectionHeader: {
    paddingHorizontal: Spacing.l,
    marginBottom: Spacing.s,
  },
  sectionTitle: {
    ...Typography.label,
    color: Colors.textPrimary,
  },
  sectionSubtitle: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  modifiersList: {
    gap: Spacing.xs,
  },
  modifierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.s,
    marginHorizontal: Spacing.l,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
  },
  modifierRowSelected: {
    backgroundColor: SemanticColors.eatLight,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.full,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.m,
  },
  checkboxSelected: {
    backgroundColor: SemanticColors.eat,
    borderColor: SemanticColors.eat,
  },
  modifierName: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textPrimary,
    flex: 1,
  },
  modifierPrice: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  quantitySection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.l,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
  },
  stepperBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnMinus: {
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepperBtnPlus: {
    backgroundColor: SemanticColors.eat,
  },
  qtyText: {
    ...Typography.title3,
    color: Colors.textPrimary,
    minWidth: 32,
    textAlign: 'center',
  },
  totalSection: {
    paddingHorizontal: Spacing.l,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  totalLabel: {
    ...Typography.subhead,
    color: Colors.textTertiary,
  },
  totalValue: {
    ...Typography.subhead,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  totalRowTotal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.s,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  totalLabelLarge: {
    ...Typography.headline,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  totalValueLarge: {
    ...Typography.title2,
    fontWeight: '700',
    color: Colors.primary,
  },
  bottomBar: {
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.s,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.s,
    backgroundColor: SemanticColors.eat,
    borderRadius: BorderRadius.m,
    height: 56,
  },
  addButtonText: {
    ...Typography.buttonPrimary,
  },
});

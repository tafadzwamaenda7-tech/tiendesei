import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { VIBE_CONFIGS, getVibeConfig } from '../../src/services/prdServices';
import { ScreenVibe } from '../../src/types/prd';
import Colors from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_GAP = 12;
const CARD_W = (SCREEN_WIDTH - Spacing.m * 2 - GRID_GAP) / 2;

export default function ScreenVibesScreen() {
  const safeBack = useSafeBack();
  const { activeVibe, setVibe } = useApp();
  const [selectedVibe, setSelectedVibe] = useState<ScreenVibe>(activeVibe);
  const [showPreview, setShowPreview] = useState(false);
  const [previewVibe, setPreviewVibe] = useState<ScreenVibe | null>(null);

  useEffect(() => {
    setVibe(selectedVibe);
  }, []);

  const handleSelect = (vibe: ScreenVibe) => {
    setSelectedVibe(vibe);
    setVibe(vibe);
  };

  const handlePreview = (vibe: ScreenVibe) => {
    setPreviewVibe(vibe);
    setShowPreview(true);
  };

  const handleApply = () => {
    setVibe(previewVibe!);
    setSelectedVibe(previewVibe!);
    setShowPreview(false);
  };

  const config = getVibeConfig(selectedVibe);
  const previewConfig = previewVibe ? getVibeConfig(previewVibe) : null;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: config.backgroundColor }]} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={config.textColor} />
        </TouchableOpacity>
        <Text style={[s.headerTitle, { color: config.textColor }]}>Screen Vibes</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.currentVibeCard}>
          <View style={[s.currentVibeHeader, { backgroundColor: config.primaryColor }]}>
            <Icon name={config.icon} size={28} color={Colors.white} family="ionicons" />
            <View style={s.currentVibeText}>
              <Text style={s.currentVibeLabel}>Current Vibe</Text>
              <Text style={s.currentVibeName}>{config.label}</Text>
            </View>
          </View>
          <Text style={[s.currentVibeDesc, { color: config.textColor }]}>{config.description}</Text>
        </View>

        <Text style={[s.sectionLabel, { color: config.textColor }]}>Choose a Vibe</Text>
        <View style={s.grid}>
          {VIBE_CONFIGS.map((v) => (
            <TouchableOpacity
              key={v.id}
              style={[
                s.vibeCard,
                { backgroundColor: v.backgroundColor, borderColor: v.surfaceColor },
                selectedVibe === v.id && { borderWidth: 3, transform: [{ scale: 1.03 }] },
              ]}
              onPress={() => handleSelect(v.id)}
              onLongPress={() => handlePreview(v.id)}
              activeOpacity={0.8}
            >
              <View style={s.vibeIconWrap}>
                <Icon name={v.icon} size={22} color={v.primaryColor} family="ionicons" />
              </View>
              <Text style={[s.vibeLabel, { color: v.textColor }]}>{v.label}</Text>
              <Text style={[s.vibeDesc, { color: v.textColor, opacity: 0.6 }]}>
                {v.description}
              </Text>
              {selectedVibe === v.id && (
                <View style={[s.vibeCheck, { backgroundColor: v.primaryColor }]}>
                  <Icon name="checkmark" size={16} color={Colors.white} />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={s.tipCard}>
          <Icon name="information-circle" size={16} color={Colors.textTertiary} />
          <Text style={s.tipText}>
            Tap a vibe to apply it instantly. Long-press to preview before applying.
          </Text>
        </View>
      </ScrollView>

      <Modal visible={showPreview} animationType="fade" transparent>
        <View style={s.previewOverlay}>
          <View style={[s.previewContent, { backgroundColor: previewConfig?.surfaceColor }]}>
            <View style={s.previewHeader}>
              <Text style={[s.previewTitle, { color: previewConfig?.textColor }]}>
                Preview: {previewConfig?.label}
              </Text>
              <TouchableOpacity onPress={() => setShowPreview(false)} activeOpacity={0.7}>
                <Icon name="close" size={24} color={previewConfig?.textColor} />
              </TouchableOpacity>
            </View>
            <View style={s.previewBody}>
              <Icon
                name={previewConfig?.icon ?? 'star'}
                size={64}
                color={previewConfig?.primaryColor}
                family="ionicons"
              />
              <Text
                style={[s.previewDesc, { color: previewConfig?.textColor, marginTop: Spacing.l }]}
              >
                {previewConfig?.description}
              </Text>
              <View style={s.previewPreview}>
                <View
                  style={[s.previewSampleCard, { backgroundColor: previewConfig?.surfaceColor }]}
                >
                  <Text style={[s.previewSampleText, { color: previewConfig?.textColor }]}>
                    This is how your app will look with the {previewConfig?.label} vibe applied.
                  </Text>
                </View>
              </View>
            </View>
            <View style={s.previewActions}>
              <Button
                title="Cancel"
                variant="ghost"
                size="medium"
                onPress={() => setShowPreview(false)}
                fullWidth={false}
              />
              <Button
                title="Apply Vibe"
                variant="primary"
                size="medium"
                onPress={handleApply}
                fullWidth={false}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, fontWeight: '600' },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },

  currentVibeCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    overflow: 'hidden',
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.l,
  },
  currentVibeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    padding: Spacing.m,
  },
  currentVibeText: { flex: 1 },
  currentVibeLabel: { ...Typography.caption2, color: Colors.textInverse, opacity: 0.7 },
  currentVibeName: { ...Typography.title3, color: Colors.textInverse, fontWeight: '700' },
  currentVibeDesc: { ...Typography.body, padding: Spacing.m, paddingTop: 0 },

  sectionLabel: {
    ...Typography.footnote,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.s,
  },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GRID_GAP },
  vibeCard: {
    width: CARD_W,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    alignItems: 'center',
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    position: 'relative',
  },
  vibeIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  vibeLabel: { ...Typography.headline, fontWeight: '600' },
  vibeDesc: { ...Typography.caption1, textAlign: 'center', marginTop: Spacing.xs },
  vibeCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginTop: Spacing.l,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipText: { ...Typography.caption1, color: Colors.textTertiary, flex: 1 },

  previewOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewContent: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    width: SCREEN_WIDTH * 0.9,
    maxHeight: '80%',
    ...Shadow.xl,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.ml,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  previewTitle: { ...Typography.title3, fontWeight: '600' },
  previewBody: { padding: Spacing.ml, alignItems: 'center' },
  previewDesc: { ...Typography.body, textAlign: 'center', marginVertical: Spacing.l },
  previewPreview: { width: '100%', marginTop: Spacing.m },
  previewSampleCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewSampleText: { ...Typography.subhead, textAlign: 'center' },

  previewActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.s,
    padding: Spacing.ml,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surfaceSecondary + '40',
  },
});

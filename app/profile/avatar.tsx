import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../src/utils/navigation';
import { useApp } from '../../src/store/AppContext';
import { createAvatarCustomization } from '../../src/services/prdServices';
import Colors from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { Button } from '../../src/components/Button';

const AVATAR_TYPES = [
  { id: 'photo' as const, label: 'Photo Upload', icon: 'camera', desc: 'Upload a personal photo' },
  {
    id: 'builder' as const,
    label: 'Avatar Builder',
    icon: 'person-circle',
    desc: 'Build your own avatar',
  },
  { id: 'ai' as const, label: 'AI Generated', icon: 'sparkles', desc: 'Generate avatar with AI' },
  {
    id: 'nft' as const,
    label: 'NFT Avatar',
    icon: 'shield-checkmark',
    desc: 'Use your NFT as avatar',
  },
  { id: 'animated' as const, label: 'Animated', icon: 'play', desc: 'Animated avatar' },
  {
    id: 'mascot' as const,
    label: 'Tiendesei Mascot',
    icon: 'cafe',
    desc: 'Official Tiendesei mascot',
  },
];

const MASCOT_OPTIONS = [
  { id: 'tina', name: 'Tina the Tiger', color: '#FF6B6B' },
  { id: 'ziggy', name: 'Ziggy the Zebra', color: '#4ECDC4' },
  { id: 'kiki', name: 'Kiki the Koala', color: '#A8E6CF' },
  { id: 'benny', name: 'Benny the Buffalo', color: '#FFE66D' },
  { id: 'zuri', name: 'Zuri the Zebra', color: '#C7CEEA' },
];

export default function AvatarCustomizationScreen() {
  const safeBack = useSafeBack();
  const { user, avatarCustomization, setAvatar } = useApp();
  const [selectedType, setSelectedType] = useState(avatarCustomization?.type ?? 'photo');
  const [selectedMascot, setSelectedMascot] = useState('tina');
  const [builderConfig, setBuilderConfig] = useState<Record<string, string>>(
    avatarCustomization?.builderConfig ?? { skin: 'medium', hair: 'short_brown', outfit: 'casual' }
  );

  useEffect(() => {
    setAvatar(createAvatarCustomization(user.id, selectedType));
  }, [selectedType]);

  const SKIN_OPTIONS = ['light', 'medium', 'dark', 'olive'];
  const HAIR_OPTIONS = ['short_brown', 'short_black', 'long_brown', 'long_black', 'afro', 'braids'];
  const OUTFIT_OPTIONS = ['casual', 'formal', 'uniform', 'sports'];

  const renderBuilder = () => (
    <View style={s.builderSection}>
      <BuilderSelector
        label="Skin Tone"
        options={SKIN_OPTIONS}
        selected={builderConfig.skin ?? 'medium'}
        onSelect={(v) => setBuilderConfig({ ...builderConfig, skin: v })}
      />
      <BuilderSelector
        label="Hair Style"
        options={HAIR_OPTIONS}
        selected={builderConfig.hair ?? 'short_brown'}
        onSelect={(v) => setBuilderConfig({ ...builderConfig, hair: v })}
      />
      <BuilderSelector
        label="Outfit"
        options={OUTFIT_OPTIONS}
        selected={builderConfig.outfit ?? 'casual'}
        onSelect={(v) => setBuilderConfig({ ...builderConfig, outfit: v })}
      />
      <View style={s.previewBox}>
        <Icon name="person-circle" size={64} color={Colors.primary} />
        <Text style={s.previewText}>Avatar Preview</Text>
      </View>
      <Button
        title="Save Avatar"
        onPress={() => {
          setAvatar({ ...createAvatarCustomization(user.id, 'builder'), builderConfig });
          safeBack();
        }}
        style={{ width: '100%' }}
      />
    </View>
  );

  const renderMascot = () => (
    <View style={s.mascotSection}>
      <Text style={s.subsectionTitle}>Choose a Mascot</Text>
      <View style={s.mascotGrid}>
        {MASCOT_OPTIONS.map((m) => (
          <TouchableOpacity
            key={m.id}
            style={[
              s.mascotOption,
              selectedMascot === m.id && { borderColor: m.color, backgroundColor: m.color + '10' },
            ]}
            onPress={() => setSelectedMascot(m.id)}
            activeOpacity={0.7}
          >
            <View style={[s.mascotAvatar, { backgroundColor: m.color }]}>
              <Text style={s.mascotAvatarText}>{m.name.charAt(0)}</Text>
            </View>
            <Text
              style={[
                s.mascotName,
                { color: selectedMascot === m.id ? m.color : Colors.textSecondary },
              ]}
            >
              {m.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Button
        title="Set as Avatar"
        onPress={() =>
          setAvatar({ ...createAvatarCustomization(user.id, 'mascot'), mascotId: selectedMascot })
        }
        style={{ width: '100%', marginTop: Spacing.l }}
      />
    </View>
  );

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>Avatar Customization</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {avatarCustomization?.type === 'photo' && avatarCustomization.photoUrl && (
          <View style={s.photoPreview}>
            <View style={s.photoAvatar}>
              <Icon name="person" size={40} color={Colors.textInverse} />
            </View>
          </View>
        )}

        <Text style={s.sectionLabel}>Avatar Type</Text>
        <View style={s.typeGrid}>
          {AVATAR_TYPES.map((t) => (
            <TouchableOpacity
              key={t.id}
              style={[s.typeCard, selectedType === t.id && s.typeCardSelected]}
              onPress={() => setSelectedType(t.id)}
              activeOpacity={0.7}
            >
              <View style={s.typeIconWrap}>
                <Icon
                  name={t.icon}
                  size={22}
                  color={selectedType === t.id ? Colors.primary : Colors.textTertiary}
                />
              </View>
              <Text style={[s.typeLabel, selectedType === t.id && s.typeLabelSelected]}>
                {t.label}
              </Text>
              <Text style={s.typeDesc}>{t.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedType === 'builder' && renderBuilder()}
        {selectedType === 'mascot' && renderMascot()}
        {selectedType === 'photo' && (
          <View style={s.photoSection}>
            <TouchableOpacity style={s.uploadBtn} activeOpacity={0.7}>
              <Icon name="cloud-upload" size={24} color={Colors.primary} />
              <Text style={s.uploadText}>Upload Photo</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function BuilderSelector({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <View style={s.builderSelectorGroup}>
      <Text style={s.builderSelectorLabel}>{label}</Text>
      <View style={s.builderOptionsRow}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt}
            style={[s.builderOption, selected === opt && s.builderOptionSelected]}
            onPress={() => onSelect(opt)}
            activeOpacity={0.7}
          >
            <Text style={[s.builderOptionText, selected === opt && s.builderOptionTextSelected]}>
              {opt.charAt(0).toUpperCase() + opt.slice(1).replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { ...Typography.title3, color: Colors.textPrimary },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.m, paddingBottom: Spacing.xxl },

  photoPreview: { alignItems: 'center', marginBottom: Spacing.l },
  photoAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionLabel: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.s,
  },
  subsectionTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.m },

  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  typeCard: {
    flex: 1,
    minWidth: 120,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    alignItems: 'center',
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeCardSelected: {
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  typeIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.s,
  },
  typeLabel: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xxs,
  },
  typeLabelSelected: { color: Colors.primary, fontWeight: '600' },
  typeDesc: { ...Typography.caption2, color: Colors.textTertiary, textAlign: 'center' },

  builderSection: { marginTop: Spacing.l, gap: Spacing.s },
  builderSelectorGroup: { gap: Spacing.xs },
  builderSelectorLabel: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '600' },
  builderOptionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  builderOption: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  builderOptionSelected: { backgroundColor: Colors.primarySurface, borderColor: Colors.primary },
  builderOptionText: { ...Typography.caption1, color: Colors.textSecondary },
  builderOptionTextSelected: { color: Colors.primary, fontWeight: '600' },
  previewBox: {
    alignItems: 'center',
    padding: Spacing.l,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    marginTop: Spacing.s,
  },
  previewText: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.s },

  mascotSection: { marginTop: Spacing.l },
  mascotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  mascotOption: {
    alignItems: 'center',
    padding: Spacing.m,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surface,
    ...Shadow.xs,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    width: 100,
  },
  mascotAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotAvatarText: { fontSize: 22, fontWeight: '700', color: Colors.white },
  mascotName: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },

  photoSection: { marginTop: Spacing.l, alignItems: 'center' },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  uploadText: { ...Typography.subhead, color: Colors.primary, fontWeight: '600' },
});

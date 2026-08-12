import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import { SkeletonLoader, SkeletonCard } from '../../../src/components/SkeletonLoader';
import { useApp } from '../../../src/store/AppContext';
import { Toast } from '../../../src/components/Toast';
import { VerificationStatus } from '../../../src/types';

const DOC_ROWS: {
  id: string;
  label: string;
  icon: string;
  status: VerificationStatus;
  file?: string;
}[] = [
  {
    id: 'reg',
    label: 'Vehicle Registration',
    icon: 'file-document',
    status: 'approved',
    file: 'registration_2027.pdf',
  },
  {
    id: 'ins',
    label: 'Insurance Certificate',
    icon: 'shield-check',
    status: 'approved',
    file: 'insurance_2027.pdf',
  },
  {
    id: 'road',
    label: 'Roadworthy Certificate',
    icon: 'car-wrench',
    status: 'approved',
    file: 'roadworthy_2027.pdf',
  },
  {
    id: 'photos',
    label: 'Vehicle Photos (Front, Back, Sides)',
    icon: 'camera',
    status: 'approved',
    file: 'vehicle_photos_2026.zip',
  },
];

export default function VehicleDocumentsScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { driverVerification } = useApp();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  const uploadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastType(type);
    setToastMessage(message);
    setToastVisible(true);
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (uploadTimer.current) clearTimeout(uploadTimer.current);
    };
  }, []);

  const handleReupload = () => {
    setUploading('all');
    uploadTimer.current = setTimeout(() => {
      setUploading(null);
      showToast('Documents re-submitted for review', 'success');
    }, 1400);
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe} edges={['top']}>
        <View style={{ padding: Spacing.l }}>
          <SkeletonLoader height={30} width="50%" style={{ marginBottom: Spacing.l }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  const verificationDocs = driverVerification?.documents ?? [];

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onHide={() => setToastVisible(false)}
        type={toastType}
      />
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity
            onPress={() => safeBack('/provider/driver-dashboard')}
            style={s.backBtn}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={22} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={s.headerTitle}>Vehicle Documents</Text>
          <View style={s.headerSpacer} />
        </View>

        <ScrollView
          style={s.scrollView}
          contentContainerStyle={s.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.infoBanner}>
            <Icon name="car-outline" size={22} color={Colors.info} />
            <Text style={s.infoBannerText}>
              Your vehicle must be roadworthy and insured. Keep these documents up to date.
            </Text>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Required Documents</Text>
            <View style={s.card}>
              {DOC_ROWS.map((doc, index) => (
                <React.Fragment key={doc.id}>
                  <View style={s.docRow}>
                    <View style={s.docIconWrap}>
                      <Icon
                        name={doc.icon}
                        family="material-community"
                        size={20}
                        color={Colors.primary}
                      />
                    </View>
                    <View style={s.docInfo}>
                      <Text style={s.docLabel}>{doc.label}</Text>
                      <Text style={s.docMeta}>{doc.file ?? 'Not uploaded yet'}</Text>
                    </View>
                    <StatusBadge status={doc.status} />
                  </View>
                  {index < DOC_ROWS.length - 1 && <View style={s.divider} />}
                </React.Fragment>
              ))}
            </View>
          </View>

          <View style={s.section}>
            <Text style={s.sectionTitle}>Uploaded Files</Text>
            <View style={s.card}>
              {verificationDocs.length > 0 ? (
                verificationDocs.map((doc, index) => (
                  <React.Fragment key={doc.id}>
                    <View style={s.docRow}>
                      <Icon name="document-text" size={18} color={Colors.textSecondary} />
                      <View style={s.docInfo}>
                        <Text style={s.docLabel}>{doc.fileName}</Text>
                        <Text style={s.docMeta}>
                          {new Date(doc.uploadedAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </Text>
                      </View>
                      <StatusBadge status={doc.status} />
                    </View>
                    {index < verificationDocs.length - 1 && <View style={s.divider} />}
                  </React.Fragment>
                ))
              ) : (
                <Text style={s.emptyText}>No documents uploaded yet.</Text>
              )}
            </View>
          </View>

          <View style={s.section}>
            <Button
              title={uploading ? 'Uploading…' : 'Re-upload Documents'}
              variant="secondary"
              onPress={handleReupload}
              disabled={!!uploading}
              leftIcon={
                uploading ? (
                  <Icon
                    name="hourglass"
                    size={18}
                    color={Colors.primary}
                    family="material-community"
                  />
                ) : (
                  <Icon name="cloud-upload" size={18} color={Colors.primary} />
                )
              }
            />
            <Button
              title="Submit for Re-verification"
              variant="primary"
              onPress={() => router.push('/provider/driver-dashboard/verification')}
              style={{ marginTop: Spacing.s }}
              leftIcon={<Icon name="checkmark-circle" size={18} color={Colors.white} />}
            />
          </View>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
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
  headerTitle: {
    ...Typography.title3,
    color: Colors.textPrimary,
  },
  headerSpacer: {
    width: 44,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.infoLight,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  infoBannerText: {
    flex: 1,
    ...Typography.footnote,
    color: Colors.info,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: Spacing.l,
    marginTop: Spacing.l,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    minHeight: 56,
  },
  docIconWrap: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docInfo: {
    flex: 1,
  },
  docLabel: {
    ...Typography.subhead,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  docMeta: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxxs,
  },
  emptyText: {
    ...Typography.body,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingVertical: Spacing.m,
  },
});

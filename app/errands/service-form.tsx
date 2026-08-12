import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors, SemanticColors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { mockServiceCatalog, getPriceRange } from '../../src/data/serviceCatalog';
import { getWorkflowSteps } from '../../src/services/errandWorkflows';
import { useApp } from '../../src/store/AppContext';
import { ErrandTask } from '../../src/types';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';

type FieldValue = string | number | boolean | string[];

const FORM_STEPS = ['Service Info', 'Task Details', 'Review'];

export default function ServiceFormScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { serviceId } = useLocalSearchParams<{ serviceId: string }>();
  const service = mockServiceCatalog.find((s) => s.id === serviceId);
  const { addErrandsTask, addToCart } = useApp();

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const [formValues, setFormValues] = useState<Record<string, FieldValue>>({});
  const [schedulePickerVisible, setSchedulePickerVisible] = useState(false);
  const [scheduleField, setScheduleField] = useState('');
  const [scheduleDate, setScheduleDate] = useState('Tomorrow');
  const [scheduleTime, setScheduleTime] = useState('10:00 AM');
  const [submitting, setSubmitting] = useState(false);
  const [userBudget, setUserBudget] = useState('');

  if (!service) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.centered}>
          <View style={s.emptyIconWrap}>
            <Icon name="alert-circle" size={40} color={Colors.textTertiary} />
          </View>
          <Text style={s.emptyTitle}>Service Not Found</Text>
          <Text style={s.emptyText}>The service you're looking for doesn't exist.</Text>
          <TouchableOpacity style={s.backButton} onPress={() => safeBack()} activeOpacity={0.7}>
            <Text style={s.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const setField = (name: string, value: FieldValue) => {
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const toggleAddon = (fieldName: string, option: string) => {
    const current = (formValues[fieldName] as string[]) || [];
    if (current.includes(option)) {
      setField(
        fieldName,
        current.filter((o) => o !== option)
      );
    } else {
      setField(fieldName, [...current, option]);
    }
  };

  const sectionIcon = (label: string): string => {
    switch (label) {
      case 'When':
        return 'calendar';
      case 'Where':
        return 'location';
      case 'Safety':
        return 'shield-checkmark';
      case 'Recipient':
        return 'person';
      case 'Route':
        return 'navigate';
      case 'Package':
        return 'cube';
      case 'Delivery':
        return 'bicycle';
      case 'Groceries':
      case 'Shopping':
        return 'cart';
      case 'Job':
      case 'Scope':
        return 'hammer';
      case 'Cleaning':
        return 'sparkles';
      case 'Ironing':
        return 'shirt';
      case 'Laundry':
        return 'water';
      case 'Gardening':
        return 'leaf';
      case 'Landscaping':
        return 'flower';
      case 'Pets':
        return 'paw';
      case 'Care':
        return 'heart';
      case 'Health':
        return 'medkit';
      case 'Activities':
        return 'play';
      case 'Errand':
        return 'clipboard';
      case 'Childcare Details':
      case 'Care Recipient':
        return 'walk';
      default:
        return 'settings-outline';
    }
  };

  const sections: { label: string; fields: (typeof service.fields)[number][] }[] = [];
  const sectionIndex = new Map<string, (typeof sections)[number]>();
  service.fields.forEach((f) => {
    const label = f.section ?? 'Details';
    const existing = sectionIndex.get(label);
    if (existing) existing.fields.push(f);
    else {
      const group = { label, fields: [f] };
      sectionIndex.set(label, group);
      sections.push(group);
    }
  });

  const resolveHours = (): number => {
    const dur = formValues['duration'];
    if (typeof dur === 'number' && dur > 0) return dur;
    if (typeof dur === 'string') {
      const m = dur.match(/(\d+(?:\.\d+)?)/);
      if (m) return Math.max(1, parseFloat(m[1]));
    }
    return 1;
  };

  const calculateEstimate = () => {
    let addonsTotal = 0;
    service.fields.forEach((field) => {
      if (field.addons) {
        const selected = (formValues[field.name] as string[]) || [];
        field.addons.forEach((addon) => {
          if (selected.includes(addon.name)) addonsTotal += addon.price;
        });
      }
    });
    if (service.pricingModel === 'hourly') {
      return service.basePrice * resolveHours() + addonsTotal;
    }
    return service.basePrice + addonsTotal;
  };

  const buildTaskSummary = () => {
    const lines: string[] = [];
    service.fields.forEach((field) => {
      const val = formValues[field.name];
      if (val === undefined || val === null || val === '') return;
      if (field.type === 'checkboxes') {
        const arr = val as string[];
        if (arr.length > 0) lines.push(`${field.label}: ${arr.join(', ')}`);
      } else if (field.type === 'toggle') {
        lines.push(`${field.label}: ${val ? 'Yes' : 'No'}`);
      } else if (field.type === 'slider') {
        lines.push(`${field.label}: ${val} ${field.unit || ''}`);
      } else {
        lines.push(`${field.label}: ${val}`);
      }
    });
    return lines.join('\n');
  };

  const getMissingRequired = () => {
    const requiredFields = service.fields.filter((f) => f.required);
    return requiredFields.filter((f) => {
      const val = formValues[f.name];
      if (f.type === 'checkboxes') return !val || (Array.isArray(val) && val.length === 0);
      if (f.type === 'toggle') return val === undefined || val === null;
      return !val;
    });
  };

  const handleAddToCart = () => {
    const missing = getMissingRequired();
    if (missing.length > 0) {
      Alert.alert(
        'Missing Information',
        `Please fill in: ${missing.map((f) => f.label).join(', ')}`
      );
      return;
    }

    const estimate = calculateEstimate();
    const schedule = (formValues.schedule as string) || `${scheduleDate} at ${scheduleTime}`;
    addToCart({
      id: `errands_${service.id}`,
      name: service.name,
      variant: schedule,
      qty: 1,
      price: { usd: Math.round(estimate * 100) / 100, zig: 0 },
      mode: 'errands',
      vendor: 'Tasker',
    });
    router.push('/cart');
  };

  const handleSubmit = () => {
    const missing = getMissingRequired();
    if (missing.length > 0) {
      Alert.alert(
        'Missing Information',
        `Please fill in: ${missing.map((f) => f.label).join(', ')}`
      );
      return;
    }

    setSubmitting(true);
    const estimate = calculateEstimate();
    const budget = userBudget && parseFloat(userBudget) > 0 ? parseFloat(userBudget) : estimate;
    const summary = buildTaskSummary();
    const schedule = (formValues.schedule as string) || `${scheduleDate} at ${scheduleTime}`;
    const location = (formValues.location as string) || (formValues.address as string) || '';
    const taskId = `TASK-${Date.now().toString(36).toUpperCase()}`;

    const newTask: ErrandTask = {
      id: taskId,
      serviceId: service.id,
      serviceName: service.name,
      category: service.category,
      title: service.name,
      description: summary || service.description,
      formValues,
      addOns: [],
      workflow: service.workflow,
      schedule,
      time: scheduleTime,
      duration: resolveHours(),
      location,
      budget,
      estimate,
      status: 'posted',
      paymentMethod: 'ecocash',
      paidBySelf: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addErrandsTask(newTask);

    setTimeout(() => {
      setSubmitting(false);
      router.push({
        pathname: '/errands/checkout',
        params: {
          taskId,
          serviceName: service.name,
          serviceId: service.id,
          serviceColor: service.color,
          estimate: estimate.toFixed(2),
          budget: budget.toFixed(2),
          basePrice: service.basePrice.toFixed(2),
          pricingModel: service.pricingModel,
          schedule,
          location,
          summary,
        },
      });
    }, 500);
  };

  const openSchedule = (fieldName: string) => {
    setScheduleField(fieldName);
    setSchedulePickerVisible(true);
  };

  const confirmSchedule = () => {
    setField(scheduleField, `${scheduleDate} at ${scheduleTime}`);
    setSchedulePickerVisible(false);
  };

  const renderField = (field: (typeof service.fields)[0]) => {
    switch (field.type) {
      case 'text':
      case 'phone':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <TextInput
              style={s.textInput}
              placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
              placeholderTextColor={Colors.textTertiary}
              value={(formValues[field.name] as string) || ''}
              onChangeText={(v) => setField(field.name, v)}
              keyboardType={field.type === 'phone' ? 'phone-pad' : 'default'}
            />
          </View>
        );

      case 'number':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <View style={s.numberRow}>
              <TextInput
                style={[s.textInput, { flex: 1 }]}
                placeholder={field.placeholder || '0'}
                placeholderTextColor={Colors.textTertiary}
                value={String(formValues[field.name] || '')}
                onChangeText={(v) => setField(field.name, v)}
                keyboardType="numeric"
              />
              {field.unit && <Text style={s.unitLabel}>{field.unit}</Text>}
            </View>
          </View>
        );

      case 'textarea':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <TextInput
              style={[s.textInput, s.textArea]}
              placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
              placeholderTextColor={Colors.textTertiary}
              value={(formValues[field.name] as string) || ''}
              onChangeText={(v) => setField(field.name, v)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        );

      case 'slider':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <View style={s.sliderRow}>
              <TouchableOpacity
                style={s.sliderBtn}
                onPress={() => {
                  const curr = (formValues[field.name] as number) ?? field.min ?? 0;
                  if (curr > (field.min || 0)) setField(field.name, curr - 1);
                }}
                activeOpacity={0.7}
              >
                <Icon name="remove" size={18} color={SemanticColors.errands} />
              </TouchableOpacity>
              <Text style={s.sliderValue}>
                {(formValues[field.name] as number) ?? field.min ?? 0}
              </Text>
              <TouchableOpacity
                style={s.sliderBtn}
                onPress={() => {
                  const curr = (formValues[field.name] as number) ?? field.min ?? 0;
                  if (curr < (field.max || 10)) setField(field.name, curr + 1);
                }}
                activeOpacity={0.7}
              >
                <Icon name="add" size={18} color={SemanticColors.errands} />
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'dropdown':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <View style={s.optionsWrap}>
              {(field.options || []).map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[s.optionPill, formValues[field.name] === opt && s.optionPillActive]}
                  activeOpacity={0.7}
                  onPress={() => setField(field.name, opt)}
                >
                  <Text
                    style={[
                      s.optionPillText,
                      formValues[field.name] === opt && s.optionPillTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );

      case 'checkboxes':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            {(field.options || []).map((opt) => {
              const selected = ((formValues[field.name] as string[]) || []).includes(opt);
              const addon = field.addons?.find((a) => a.name === opt);
              return (
                <TouchableOpacity
                  key={opt}
                  style={[s.checkboxRow, selected && { backgroundColor: Colors.surfaceSecondary }]}
                  activeOpacity={0.7}
                  onPress={() => toggleAddon(field.name, opt)}
                >
                  <View
                    style={[
                      s.checkbox,
                      selected && {
                        backgroundColor: SemanticColors.errands,
                        borderColor: SemanticColors.errands,
                      },
                    ]}
                  >
                    {selected && <Icon name="checkmark" size={14} color={Colors.white} />}
                  </View>
                  <Text style={s.checkboxLabel}>{opt}</Text>
                  {addon && <Text style={s.addonPrice}>+${addon.price}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        );

      case 'toggle':
        return (
          <View key={field.name} style={s.toggleRow}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <Switch
              value={!!formValues[field.name]}
              onValueChange={(v) => setField(field.name, v)}
              trackColor={{ false: Colors.border, true: SemanticColors.errandsMuted }}
              thumbColor={formValues[field.name] ? SemanticColors.errands : Colors.textTertiary}
            />
          </View>
        );

      case 'schedule':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <TouchableOpacity
              style={s.scheduleBtn}
              activeOpacity={0.7}
              onPress={() => openSchedule(field.name)}
            >
              <Icon name="calendar" size={18} color={SemanticColors.errands} />
              <Text
                style={[
                  s.scheduleBtnText,
                  formValues[field.name] ? { color: Colors.textPrimary } : undefined,
                ]}
              >
                {(formValues[field.name] as string) || 'Select date & time'}
              </Text>
            </TouchableOpacity>
          </View>
        );

      case 'address':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <View style={s.addressRow}>
              <TextInput
                style={[s.textInput, { flex: 1 }]}
                placeholder="Enter address..."
                placeholderTextColor={Colors.textTertiary}
                value={(formValues[field.name] as string) || ''}
                onChangeText={(v) => setField(field.name, v)}
              />
              <TouchableOpacity style={s.locationBtn} activeOpacity={0.7}>
                <Icon name="location" size={18} color={SemanticColors.errands} />
              </TouchableOpacity>
            </View>
          </View>
        );

      case 'photo_upload':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>{field.label}</Text>
            <TouchableOpacity style={s.photoUploadBtn} activeOpacity={0.7}>
              <Icon name="camera" size={28} color={SemanticColors.errands} />
              <Text style={s.photoUploadText}>Add Photos</Text>
              <Text style={s.photoUploadHint}>Max {field.max || 3} photos</Text>
            </TouchableOpacity>
          </View>
        );

      case 'dimensions':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>{field.label}</Text>
            <View style={s.dimensionsRow}>
              <View style={s.dimensionInput}>
                <Text style={s.dimensionLabel}>Length</Text>
                <TextInput
                  style={s.textInput}
                  placeholder="0"
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="numeric"
                />
                <Text style={s.unitLabel}>m</Text>
              </View>
              <View style={s.dimensionInput}>
                <Text style={s.dimensionLabel}>Width</Text>
                <TextInput
                  style={s.textInput}
                  placeholder="0"
                  placeholderTextColor={Colors.textTertiary}
                  keyboardType="numeric"
                />
                <Text style={s.unitLabel}>m</Text>
              </View>
            </View>
          </View>
        );

      case 'multi_input':
        return (
          <View key={field.name} style={s.fieldGroup}>
            <Text style={s.fieldLabel}>
              {field.label}
              {field.required && <Text style={s.required}> *</Text>}
            </Text>
            <TextInput
              style={[s.textInput, s.textArea]}
              placeholder={field.placeholder || 'Type items, one per line...'}
              placeholderTextColor={Colors.textTertiary}
              value={(formValues[field.name] as string) || ''}
              onChangeText={(v) => setField(field.name, v)}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={s.container} edges={['top']}>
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
      </SafeAreaView>
    );
  }

  const estimate = calculateEstimate();

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => safeBack()} style={s.backBtn}>
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>{service.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={s.progressWrap}>
        {FORM_STEPS.map((label, i) => (
          <React.Fragment key={label}>
            <View style={s.progressStep}>
              <View style={[s.progressDot, { backgroundColor: SemanticColors.errands }]}>
                <Text style={s.progressDotText}>{i + 1}</Text>
              </View>
              <Text style={[s.progressLabel, i === 0 && s.progressLabelActive]}>{label}</Text>
            </View>
            {i < FORM_STEPS.length - 1 && <View style={s.progressLine} />}
          </React.Fragment>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>
        <View style={s.infoCard}>
          <View style={[s.infoIcon, { backgroundColor: service.lightBg }]}>
            <Icon name={service.iconName as any} size={28} color={service.color} />
          </View>
          <View style={s.infoTextWrap}>
            <Text style={s.infoTitle}>{service.name}</Text>
            <Text style={s.infoDesc}>{service.description}</Text>
            <View style={s.infoMetaRow}>
              <View style={s.infoMetaItem}>
                <Icon name="star" size={12} color={Colors.star} />
                <Text style={s.infoMetaText}>{service.rating.toFixed(1)}</Text>
                <Text style={s.infoMetaSub}>({service.reviewCount})</Text>
              </View>
              <View style={s.metaDot} />
              <View style={s.infoMetaItem}>
                <Icon name="time-outline" size={12} color={Colors.textTertiary} />
                <Text style={s.infoMetaText}>{service.durationLabel}</Text>
              </View>
              <View style={s.metaDot} />
              <View style={s.infoMetaItem}>
                <Icon name="calendar" size={12} color={Colors.textTertiary} />
                <Text style={s.infoMetaText}>{service.bookingWindow}</Text>
              </View>
            </View>
            <View style={s.reqRow}>
              {service.requirements.map((r) => (
                <View key={r} style={s.reqChip}>
                  <Icon name="checkmark-circle" size={11} color={service.color} />
                  <Text style={[s.reqChipText, { color: service.color }]}>{r}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={s.priceCard}>
          <View style={s.priceRow}>
            <View>
              <Text style={s.priceLabel}>Base Price</Text>
              <Text style={s.priceUnit}>{service.priceUnit}</Text>
            </View>
            <Text style={[s.priceValue, { color: SemanticColors.errands }]}>
              ${service.basePrice}
            </Text>
          </View>
        </View>

        <View style={s.workflowCard}>
          <Text style={s.sectionLabel}>How it works</Text>
          <View style={s.workflowRow}>
            {getWorkflowSteps(service.workflow).map((step, i) => (
              <React.Fragment key={step.key}>
                <View style={s.workflowStep}>
                  <View style={[s.workflowDot, { backgroundColor: SemanticColors.errands }]}>
                    <Icon name={step.icon} size={14} color={Colors.white} />
                  </View>
                  <Text style={s.workflowStepText}>{step.label}</Text>
                </View>
                {i < service.workflow.length - 1 && <View style={s.workflowLine} />}
              </React.Fragment>
            ))}
          </View>
        </View>

        <View style={s.fieldsCard}>
          <Text style={s.sectionLabel}>Task Details</Text>
          {sections.map((sec) => (
            <View key={sec.label} style={s.formSection}>
              <View style={s.formSectionHead}>
                <View style={s.formSectionIcon}>
                  <Icon name={sectionIcon(sec.label)} size={14} color={SemanticColors.errands} />
                </View>
                <Text style={s.formSectionTitle}>{sec.label}</Text>
              </View>
              {sec.fields.map(renderField)}
            </View>
          ))}
        </View>

        {!service.fields.some((f) => f.name === 'budget') && (
          <View style={s.budgetCard}>
            <View style={s.budgetHead}>
              <Icon name="cash" size={18} color={SemanticColors.errands} />
              <Text style={[s.sectionLabel, { marginBottom: 0 }]}>Your Budget</Text>
            </View>
            <Text style={s.budgetHint}>Recommended range: {getPriceRange(service)}</Text>
            <View style={s.budgetRow}>
              <Text style={s.budgetCurrency}>$</Text>
              <TextInput
                style={s.budgetInput}
                placeholder={String(estimate)}
                placeholderTextColor={Colors.textTertiary}
                value={userBudget}
                onChangeText={setUserBudget}
                keyboardType="numeric"
              />
              <Text style={s.budgetUnit}>USD</Text>
            </View>
          </View>
        )}

        <View style={s.optionsCard}>
          <View style={s.budgetHead}>
            <Icon name="options" size={18} color={SemanticColors.errands} />
            <Text style={[s.sectionLabel, { marginBottom: 0 }]}>Options</Text>
          </View>
          <View style={s.optionRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.optionLabel}>Urgent</Text>
              <Text style={s.optionDesc}>Prioritize matching for a faster start</Text>
            </View>
            <Switch
              value={!!formValues['urgent']}
              onValueChange={(v) => setField('urgent', v)}
              trackColor={{ false: Colors.border, true: SemanticColors.errandsMuted }}
              thumbColor={formValues['urgent'] ? SemanticColors.errands : Colors.textTertiary}
            />
          </View>
          <View style={[s.optionRow, { borderTopWidth: 1, borderTopColor: Colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.optionLabel}>Recurring</Text>
              <Text style={s.optionDesc}>Repeat this task daily, weekly or monthly</Text>
            </View>
            <Switch
              value={!!formValues['recurring']}
              onValueChange={(v) => setField('recurring', v)}
              trackColor={{ false: Colors.border, true: SemanticColors.errandsMuted }}
              thumbColor={formValues['recurring'] ? SemanticColors.errands : Colors.textTertiary}
            />
          </View>
        </View>

        <View style={s.estimateCard}>
          <View style={s.estimateHeader}>
            <Icon name="calculator" size={18} color={SemanticColors.errands} />
            <Text style={s.estimateLabel}>Estimated Total</Text>
          </View>
          <View style={s.estimateRow}>
            <Text style={[s.estimateValue, { color: SemanticColors.errands }]}>
              ${estimate.toFixed(2)}
            </Text>
            <Text style={[s.estimateRange, { color: service.color }]}>
              {getPriceRange(service)}
            </Text>
          </View>
          <Text style={s.estimateHint}>
            {service.pricingModel === 'hourly'
              ? `Based on ~${resolveHours()} hour(s) at ${getPriceRange(service)}. Final price confirmed after task review.`
              : 'Final price confirmed after task review.'}
          </Text>
        </View>

        <View style={{ height: Spacing.xxxl }} />
      </ScrollView>

      <View style={s.ctaWrap}>
        <TouchableOpacity style={s.ctaSecondaryBtn} activeOpacity={0.8} onPress={handleAddToCart}>
          <Icon name="cart" size={18} color={SemanticColors.errands} />
          <Text style={s.ctaSecondaryText}>Add to Cart · ${calculateEstimate().toFixed(2)}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.ctaBtn, { backgroundColor: SemanticColors.errands }]}
          activeOpacity={0.8}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <Text style={s.ctaBtnText}>Preparing...</Text>
          ) : (
            <>
              <Icon name="arrow-forward" size={18} color={Colors.white} />
              <Text style={s.ctaBtnText}>Continue to Checkout</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Modal visible={schedulePickerVisible} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={s.modalSheet}>
            <View style={s.modalHandle} />
            <Text style={s.modalTitle}>Select Date & Time</Text>

            <Text style={s.fieldLabel}>Date</Text>
            <View style={s.optionsWrap}>
              {['Today', 'Tomorrow', 'This Weekend', 'Next Week'].map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[s.optionPill, scheduleDate === d && s.optionPillActive]}
                  activeOpacity={0.7}
                  onPress={() => setScheduleDate(d)}
                >
                  <Text style={[s.optionPillText, scheduleDate === d && s.optionPillTextActive]}>
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[s.fieldLabel, { marginTop: Spacing.m }]}>Time</Text>
            <View style={s.optionsWrap}>
              {[
                '8:00 AM',
                '9:00 AM',
                '10:00 AM',
                '11:00 AM',
                '12:00 PM',
                '1:00 PM',
                '2:00 PM',
                '3:00 PM',
                '4:00 PM',
                '5:00 PM',
              ].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[s.optionPill, scheduleTime === t && s.optionPillActive]}
                  activeOpacity={0.7}
                  onPress={() => setScheduleTime(t)}
                >
                  <Text style={[s.optionPillText, scheduleTime === t && s.optionPillTextActive]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={s.modalActions}>
              <TouchableOpacity
                style={s.modalCancelBtn}
                activeOpacity={0.7}
                onPress={() => setSchedulePickerVisible(false)}
              >
                <Text style={s.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.modalConfirmBtn, { backgroundColor: SemanticColors.errands }]}
                activeOpacity={0.7}
                onPress={confirmSchedule}
              >
                <Text style={s.modalConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyIconWrap: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.m,
  },
  emptyTitle: { ...Typography.title3, color: Colors.textPrimary, marginTop: Spacing.m },
  emptyText: {
    ...Typography.body,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
  backButton: {
    marginTop: Spacing.l,
    backgroundColor: SemanticColors.errands,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
  },
  backButtonText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { flex: 1, ...Typography.headline, textAlign: 'center', color: Colors.textPrimary },
  progressWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.m,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  progressStep: { alignItems: 'center' },
  progressDot: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xxs,
  },
  progressDotText: { ...Typography.caption2, fontWeight: '700', color: Colors.white },
  progressLabel: { ...Typography.caption2, color: Colors.textTertiary },
  progressLabelActive: { color: SemanticColors.errands, fontWeight: '600' },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: SemanticColors.errandsMuted,
    marginBottom: Spacing.l,
    marginHorizontal: Spacing.xs,
  },
  scrollContent: {
    paddingHorizontal: Spacing.l,
    paddingTop: Spacing.l,
    paddingBottom: Spacing.xxl,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    gap: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  infoIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.l,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextWrap: { flex: 1 },
  infoTitle: { ...Typography.headline, color: Colors.textPrimary },
  infoDesc: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginTop: Spacing.xxs,
    lineHeight: 18,
  },
  infoMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.s,
    marginTop: Spacing.s,
  },
  infoMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  infoMetaText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  infoMetaSub: { ...Typography.caption2, color: Colors.textTertiary },
  metaDot: { width: 3, height: 3, borderRadius: 2, backgroundColor: Colors.border },
  reqRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginTop: Spacing.s },
  reqChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: Spacing.s,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  reqChipText: { ...Typography.caption2, fontSize: 10, fontWeight: '700' },
  priceCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  priceValue: { ...Typography.title2, fontWeight: '700' },
  priceUnit: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xxxs },
  workflowCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  sectionLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.m,
  },
  workflowRow: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap' },
  workflowStep: { alignItems: 'center', width: 56 },
  workflowDot: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workflowDotText: { ...Typography.caption2, fontWeight: '700', color: Colors.white },
  workflowStepText: {
    ...Typography.caption2,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  workflowLine: {
    width: 20,
    height: 2,
    borderRadius: 1,
    backgroundColor: SemanticColors.errandsMuted,
    marginBottom: 20,
  },
  fieldsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  formSection: { marginBottom: Spacing.l },
  formSectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.ms,
  },
  formSectionIcon: {
    width: 26,
    height: 26,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formSectionTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    fontSize: 12,
  },
  budgetCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  budgetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  budgetHint: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.s },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.m,
    height: 52,
  },
  budgetCurrency: {
    ...Typography.title2,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginRight: Spacing.s,
  },
  budgetInput: { flex: 1, ...Typography.title2, fontWeight: '700', color: Colors.textPrimary },
  budgetUnit: { ...Typography.caption1, color: Colors.textTertiary, fontWeight: '600' },
  optionsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.m,
    paddingVertical: Spacing.ms,
  },
  optionLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  optionDesc: { ...Typography.caption1, color: Colors.textTertiary, marginTop: 1 },
  estimateRow: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.s },
  estimateRange: { ...Typography.caption1, fontWeight: '700' },
  fieldGroup: { marginBottom: Spacing.l },
  fieldLabel: {
    ...Typography.subhead,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.s,
  },
  required: { color: Colors.error },
  textInput: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    ...Typography.subhead,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
  },
  textArea: { height: 120, paddingTop: Spacing.ms },
  numberRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.s },
  unitLabel: { ...Typography.subhead, color: Colors.textTertiary, fontWeight: '500' },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
    paddingVertical: Spacing.s,
  },
  sliderBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.full,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
  },
  sliderValue: {
    ...Typography.title1,
    fontWeight: '700',
    color: Colors.textPrimary,
    minWidth: 44,
    textAlign: 'center',
  },
  optionsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.s },
  optionPill: {
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionPillActive: {
    backgroundColor: SemanticColors.errands,
    borderColor: SemanticColors.errands,
  },
  optionPillText: { ...Typography.caption1, fontWeight: '500', color: Colors.textSecondary },
  optionPillTextActive: { color: Colors.white },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.ms,
    borderRadius: BorderRadius.s,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.xs,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxLabel: { flex: 1, ...Typography.subhead, color: Colors.textPrimary },
  addonPrice: { ...Typography.caption1, fontWeight: '600', color: Colors.success },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  scheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.ms,
    gap: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
  },
  scheduleBtnText: { ...Typography.subhead, color: Colors.textTertiary },
  addressRow: { flexDirection: 'row', gap: Spacing.s, alignItems: 'center' },
  locationBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.m,
    backgroundColor: SemanticColors.errandsLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: SemanticColors.errandsMuted,
  },
  photoUploadBtn: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.s,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  photoUploadText: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  photoUploadHint: { ...Typography.caption2, color: Colors.textTertiary },
  dimensionsRow: { flexDirection: 'row', gap: Spacing.m },
  dimensionInput: { flex: 1 },
  dimensionLabel: {
    ...Typography.caption1,
    fontWeight: '500',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  estimateCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    marginBottom: Spacing.m,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.xs,
  },
  estimateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    marginBottom: Spacing.s,
  },
  estimateLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  estimateValue: { ...Typography.title2, fontWeight: '700' },
  estimateHint: { ...Typography.caption1, color: Colors.textTertiary, marginTop: Spacing.xs },
  ctaWrap: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.m,
    backgroundColor: Colors.background,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: BorderRadius.m,
    gap: Spacing.s,
    ...Shadow.md,
  },
  ctaBtnText: { ...Typography.subhead, fontWeight: '700', color: Colors.white },
  ctaSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: BorderRadius.m,
    gap: Spacing.s,
    borderWidth: 1.5,
    borderColor: SemanticColors.errands,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.m,
  },
  ctaSecondaryText: {
    ...Typography.subhead,
    fontWeight: '700',
    color: SemanticColors.errands,
  },
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.m,
    maxHeight: '70%',
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.l,
  },
  modalTitle: { ...Typography.headline, color: Colors.textPrimary, marginBottom: Spacing.l },
  modalActions: { flexDirection: 'row', gap: Spacing.m, marginTop: Spacing.l },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
  },
  modalCancelText: { ...Typography.subhead, fontWeight: '600', color: Colors.textSecondary },
  modalConfirmBtn: {
    flex: 1,
    paddingVertical: Spacing.ms,
    borderRadius: BorderRadius.m,
    alignItems: 'center',
  },
  modalConfirmText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },
});

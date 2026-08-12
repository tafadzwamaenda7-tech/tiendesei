import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Typography } from '../../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { useApp } from '../../../src/store/AppContext';
import {
  SOBRIETY_REACTION_THRESHOLD_MS,
  formatBlockedUntil,
} from '../../../src/services/driverSafety';

type Phase = 'intro' | 'waiting' | 'ready' | 'result' | 'blocked';

export default function SobrietyCheckScreen() {
  const safeBack = useSafeBack();
  const router = useRouter();
  const { initiateSobrietyCheck, completeSobrietyCheck } = useApp();

  const [phase, setPhase] = useState<Phase>('intro');
  const [reactionTimeMs, setReactionTimeMs] = useState<number | null>(null);
  const [passed, setPassed] = useState<boolean | null>(null);
  const [blockedUntil, setBlockedUntil] = useState<string | undefined>(undefined);
  const [message, setMessage] = useState('');
  const [checkId, setCheckId] = useState<string | null>(null);

  const greenAtRef = useRef<number | null>(null);
  const timeoutRef = useRef<any>(null);
  const [tapDisabled, setTapDisabled] = useState(true);

  const startTest = () => {
    const check = initiateSobrietyCheck('random');
    setCheckId(check.id);
    setReactionTimeMs(null);
    setPassed(null);
    setBlockedUntil(undefined);
    setMessage('');
    setPhase('waiting');
    setTapDisabled(true);

    // Random delay between 1.5s and 4s before turning green
    const delay = 1500 + Math.random() * 2500;
    timeoutRef.current = setTimeout(() => {
      greenAtRef.current = Date.now();
      setPhase('ready');
      setTapDisabled(false);
    }, delay);
  };

  const handleTap = () => {
    if (phase === 'ready' && greenAtRef.current !== null) {
      const reactionMs = Date.now() - greenAtRef.current;
      setReactionTimeMs(reactionMs);
      const result = reactionMs <= SOBRIETY_REACTION_THRESHOLD_MS;
      setPassed(result);

      if (checkId) {
        completeSobrietyCheck(checkId, reactionMs);
      }

      if (result) {
        setPhase('result');
        setMessage('Reaction Time: ' + reactionMs + ' ms - You are cleared to drive.');
      } else {
        const until = new Date();
        until.setHours(until.getHours() + 4);
        setBlockedUntil(until.toISOString());
        setPhase('blocked');
        setMessage('You are not cleared to drive. You will be blocked from driving for 4 hours.');
      }
    }
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const thresholdLabel = '< ' + SOBRIETY_REACTION_THRESHOLD_MS + ' ms';

  const renderGreenScreen = () => {
    return (
      <TouchableOpacity
        style={[s.testArea, { backgroundColor: Colors.success }]}
        activeOpacity={1}
        onPress={handleTap}
        disabled={tapDisabled}
      >
        {phase === 'ready' && (
          <View style={s.testAreaInner}>
            <Icon name="hand-left" size={48} color={Colors.white} />
            <Text style={s.testAreaText}>TAP NOW!</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderRedScreen = () => {
    return (
      <View style={[s.testArea, { backgroundColor: Colors.error }]}>
        {phase === 'waiting' && (
          <View style={s.testAreaInner}>
            <ActivityIndicator size="large" color={Colors.white} />
            <Text style={s.testAreaText}>Wait for green...</Text>
          </View>
        )}
      </View>
    );
  };

  const renderResults = () => {
    return (
      <View style={s.centerContent}>
        <View
          style={[
            s.resultBadge,
            { backgroundColor: passed ? Colors.successLight : Colors.errorLight },
          ]}
        >
          <Icon
            name={passed ? 'checkmark-circle' : 'close-circle'}
            size={48}
            color={passed ? Colors.success : Colors.error}
          />
        </View>
        <Text style={[s.resultTitle, { color: passed ? Colors.success : Colors.error }]}>
          {passed ? 'PASSED' : 'FAILED'}
        </Text>
        <Text style={s.resultSubtitle}>Reaction Time: {reactionTimeMs} ms</Text>
        <Text style={s.resultHint}>
          {'Required: '}
          {thresholdLabel}
        </Text>
        <Text style={s.resultMessage}>{message}</Text>
      </View>
    );
  };

  const renderBlocked = () => {
    const until = blockedUntil ? formatBlockedUntil(blockedUntil) : '';
    return (
      <View style={s.centerContent}>
        <View style={[s.resultBadge, { backgroundColor: Colors.errorLight }]}>
          <Icon name="lock-closed" size={48} color={Colors.error} />
        </View>
        <Text style={[s.resultTitle, { color: Colors.error }]}>FAILED</Text>
        <Text style={s.resultSubtitle}>Reaction Time: {reactionTimeMs} ms</Text>
        <Text style={s.resultHint}>You are not cleared to drive.</Text>
        <Text style={[s.resultMessage, { color: Colors.textSecondary }]}>
          You will be blocked from driving for 4 hours.
        </Text>
        {until ? (
          <View style={s.blockInfo}>
            <Icon name="time-outline" size={18} color={Colors.error} />
            <Text style={s.blockInfoText}>Blocked until: {until}</Text>
          </View>
        ) : null}
        <Text style={s.restHint}>Please rest and try again later.</Text>
        <Button
          title="Contact Support"
          variant="outline"
          onPress={() => router.push('/support')}
          leftIcon={<Icon name="headset" size={18} color={Colors.primary} />}
          style={{ marginTop: Spacing.l }}
        />
      </View>
    );
  };

  const renderIntro = () => {
    return (
      <View style={s.centerContent}>
        <View style={s.introIconWrap}>
          <Icon name="shield-checkmark" size={40} color={Colors.primary} />
        </View>
        <Text style={s.introTitle}>Sobriety Check</Text>
        <Text style={s.introSubtitle}>Tap the button when the screen turns green.</Text>
        <View style={s.thresholdCard}>
          <View style={s.thresholdRow}>
            <Text style={s.thresholdLabel}>Reaction Time Required</Text>
            <Text style={s.thresholdValue}>{thresholdLabel}</Text>
          </View>
          <View style={s.thresholdRow}>
            <Text style={s.thresholdLabel}>Failure Block Duration</Text>
            <Text style={s.thresholdValue}>4 hours</Text>
          </View>
        </View>
        <Button
          title="START TEST"
          variant="primary"
          size="large"
          onPress={startTest}
          leftIcon={<Icon name="play" size={20} color={Colors.white} />}
          style={{ marginTop: Spacing.xl }}
        />
      </View>
    );
  };

  const isTestScreen = phase === 'ready' || phase === 'waiting';
  const bgColor =
    phase === 'ready' ? Colors.success : phase === 'waiting' ? Colors.error : Colors.background;

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: bgColor }]} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => safeBack('/provider/driver-dashboard')}
          style={s.backBtn}
          activeOpacity={0.7}
        >
          <Icon
            name="arrow-back"
            size={22}
            color={isTestScreen ? Colors.white : Colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={[s.headerTitle, { color: isTestScreen ? Colors.white : Colors.textPrimary }]}>
          Sobriety Check
        </Text>
        <View style={s.headerSpacer} />
      </View>

      {phase === 'intro' && renderIntro()}
      {phase === 'waiting' && renderRedScreen()}
      {phase === 'ready' && renderGreenScreen()}
      {phase === 'result' && renderResults()}
      {phase === 'blocked' && renderBlocked()}

      {phase === 'result' && (
        <View style={s.bottomActions}>
          <Button
            title="Done"
            variant={passed ? 'primary' : 'outline'}
            onPress={() => safeBack('/provider/driver-dashboard')}
          />
          {passed && (
            <Button
              title="Run Again"
              variant="secondary"
              onPress={startTest}
              style={{ marginTop: Spacing.s }}
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.ml,
    paddingVertical: Spacing.m,
    backgroundColor: 'transparent',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.title3,
  },
  headerSpacer: {
    width: 44,
  },
  testArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: Spacing.l,
    borderRadius: BorderRadius.xxl,
  },
  testAreaInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  testAreaText: {
    color: Colors.white,
    fontSize: 32,
    fontWeight: '800',
    marginTop: Spacing.m,
    letterSpacing: 1,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  resultBadge: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  resultTitle: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: Spacing.s,
  },
  resultSubtitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  resultHint: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
  },
  resultMessage: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.m,
    lineHeight: 22,
  },
  introIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  introTitle: {
    ...Typography.title1,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  introSubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  thresholdCard: {
    alignSelf: 'stretch',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.l,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
  },
  thresholdRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.s,
  },
  thresholdLabel: {
    ...Typography.subhead,
    color: Colors.textSecondary,
  },
  thresholdValue: {
    ...Typography.footnote,
    color: Colors.textPrimary,
    fontWeight: '700',
  },
  blockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    marginTop: Spacing.l,
  },
  blockInfoText: {
    ...Typography.footnote,
    color: Colors.error,
    fontWeight: '600',
  },
  restHint: {
    ...Typography.footnote,
    color: Colors.textTertiary,
    marginTop: Spacing.m,
  },
  bottomActions: {
    paddingHorizontal: Spacing.l,
    paddingBottom: Spacing.xxl,
  },
});

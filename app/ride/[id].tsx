import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  Animated,
  TextInput,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeBack } from '../../src/utils/navigation';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { Icon } from '../../src/components/Icon';
import { SkeletonLoader, SkeletonCard } from '../../src/components/SkeletonLoader';
import { useApp, CANCEL_REASONS, FEEDBACK_CATEGORIES } from '../../src/store/AppContext';
import { USE_NATIVE_DRIVER } from '../../src/utils/animations';
import { QRCode } from '../../src/components/QRCode';
import { issueRideQrToken, verifyRideQrToken, RideQrPayload } from '../../src/services/rideEngine';

const MOCK_CHAT = [
  { id: '1', fromDriver: true, text: "Hi, I'm on my way to you now.", time: '2:34 PM' },
  { id: '2', fromDriver: false, text: 'Great, thanks!', time: '2:35 PM' },
  {
    id: '3',
    fromDriver: true,
    text: "I'm in a silver Toyota Corolla. I'll be there in about 3 minutes.",
    time: '2:36 PM',
  },
];

const TIP_OPTIONS = [
  { label: '$0', value: 0 },
  { label: '$1.00', value: 1 },
  { label: '$2.00', value: 2 },
  { label: '$5.00', value: 5 },
];

const WAIT_LIMIT_SEC = 120;

const QR_TTL_SEC = 300;

export default function ActiveRideScreen() {
  const router = useRouter();
  const safeBack = useSafeBack();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    activeRide,
    updateRideStatus,
    clearActiveRide,
    deductFromWallet,
    addRideToHistory,
    addQuickRebook,
    rideHistory,
    releaseRideEscrow,
    geofence,
    syncQueue,
    lastSyncAt,
  } = useApp();
  const [loading, setLoading] = useState(true);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showSOS, setShowSOS] = useState(false);
  const [etaSeconds, setEtaSeconds] = useState(activeRide?.etaSeconds ?? 262);
  const [status, setStatus] = useState(activeRide?.status ?? 'en_route');
  const [driverPos, setDriverPos] = useState({ x: 55, y: 25 });
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [tipAmount, setTipAmount] = useState(0);
  const [showRouteDeviation, setShowRouteDeviation] = useState(false);
  const [waitTimer, setWaitTimer] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState(MOCK_CHAT);
  const [showCall, setShowCall] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelReasons, setShowCancelReasons] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState<string[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [qrPayload, setQrPayload] = useState<RideQrPayload | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [qrSecondsLeft, setQrSecondsLeft] = useState(QR_TTL_SEC);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const etaTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const driverTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deviationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const waitTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ride = activeRide;
  const pastRide = ride ? null : rideHistory.find((r) => r.id === id);
  const etaMin = Math.floor(Math.max(0, etaSeconds) / 60);
  const etaSec = Math.max(0, etaSeconds) % 60;

  useEffect(() => {
    if (!ride && !pastRide) router.replace('/');
  }, [ride, pastRide]);

  useEffect(() => {
    if (ride) setStatus(ride.status);
  }, [ride?.status]);

  useEffect(() => {
    if (status !== 'accepted' && status !== 'payment_escrow_held') return;
    const timer = setTimeout(() => {
      setStatus('en_route');
      updateRideStatus('en_route');
    }, 4000);
    return () => clearTimeout(timer);
  }, [status, updateRideStatus]);

  useEffect(() => {
    if (!ride) return;
    if (status !== 'en_route' && status !== 'in_progress') return;
    etaTimerRef.current = setInterval(() => {
      setEtaSeconds((prev) => {
        if (prev <= 1) {
          if (etaTimerRef.current) clearInterval(etaTimerRef.current);
          setStatus('arrived');
          updateRideStatus('arrived');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (etaTimerRef.current) clearInterval(etaTimerRef.current);
    };
  }, [status]);

  useEffect(() => {
    if (!ride) return;
    if (status === 'completed' || status === 'canceled') return;
    driverTimerRef.current = setInterval(() => {
      setDriverPos((prev) => ({
        x: Math.max(15, Math.min(80, prev.x + (Math.random() * 8 - 4))),
        y: Math.max(10, Math.min(60, prev.y + (Math.random() * 8 - 4))),
      }));
    }, 3000);
    return () => {
      if (driverTimerRef.current) clearInterval(driverTimerRef.current);
    };
  }, [status]);

  useEffect(() => {
    if (!ride) return;
    if (status !== 'en_route' && status !== 'in_progress') return;
    deviationTimerRef.current = setTimeout(
      () => {
        if (Math.random() < 0.2) {
          setShowRouteDeviation(true);
          setTimeout(() => setShowRouteDeviation(false), 5000);
        }
      },
      8000 + Math.random() * 15000
    );
    return () => {
      if (deviationTimerRef.current) clearTimeout(deviationTimerRef.current);
    };
  }, [status]);

  const handleQrTimeout = useCallback(() => {
    if (ride?.escrowStatus === 'held') releaseRideEscrow();
    addRideToHistory({
      id: ride?.id || `RIDE-${Date.now()}`,
      route: `${ride?.pickup || 'Pickup'} → ${ride?.dropoff || 'Dropoff'}`,
      pickup: ride?.pickup || '',
      dropoff: ride?.dropoff || '',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      amount: { usd: 2.0, zig: 72 },
      status: 'canceled',
      driver: ride?.driver?.name || null,
      driverVehicle: ride?.driver?.vehicle,
      driverPlate: ride?.driver?.plate,
      driverRating: ride?.driver?.rating,
      driverRides: ride?.driver?.rides,
      driverPhone: ride?.driver?.phone,
      duration: 0,
      distance: ride?.distanceKm || 0,
    });
    updateRideStatus('canceled');
    Alert.alert(
      'Ride Auto-Canceled',
      'The driver could not scan your QR within 5 minutes — the cancellation fee was retained in escrow.',
      [
        {
          text: 'OK',
          onPress: () => {
            clearActiveRide();
            router.replace('/');
          },
        },
      ]
    );
  }, [ride, releaseRideEscrow, addRideToHistory, updateRideStatus, clearActiveRide, router]);

  useEffect(() => {
    if (!ride) return;
    if (status !== 'arrived') {
      if (waitTimerRef.current) clearInterval(waitTimerRef.current);
      return;
    }
    setWaitTimer(0);
    if (!qrPayload) {
      setQrPayload(issueRideQrToken(ride.id, 'arrived_handshake'));
      setQrSecondsLeft(QR_TTL_SEC);
      setQrError(null);
    }
    waitTimerRef.current = setInterval(() => {
      setWaitTimer((prev) => {
        if (prev >= WAIT_LIMIT_SEC) {
          clearInterval(waitTimerRef.current!);
          Alert.alert(
            'Wait Time Exceeded',
            'Driver has been waiting for 2 minutes. You may be charged a wait fee.'
          );
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
    const qrTimer = setInterval(() => {
      setQrSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(qrTimer);
          handleQrTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (waitTimerRef.current) clearInterval(waitTimerRef.current);
      clearInterval(qrTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    if (!showCall) {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      setCallDuration(0);
      return;
    }
    callTimerRef.current = setInterval(() => setCallDuration((p) => p + 1), 1000);
    return () => {
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, [showCall]);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.4,
          duration: 1000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  useEffect(() => {
    return () => {
      if (etaTimerRef.current) clearInterval(etaTimerRef.current);
      if (driverTimerRef.current) clearInterval(driverTimerRef.current);
      if (deviationTimerRef.current) clearTimeout(deviationTimerRef.current);
      if (waitTimerRef.current) clearInterval(waitTimerRef.current);
      if (callTimerRef.current) clearInterval(callTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleStartRide = useCallback(() => {
    const res = qrPayload
      ? verifyRideQrToken(JSON.stringify(qrPayload), {
          rideId: ride?.id ?? '',
          purpose: 'arrived_handshake',
        })
      : null;
    if (!res?.valid) {
      setQrError(
        res?.reason === 'expired'
          ? 'QR expired — driver could not verify your location'
          : 'Driver must scan your QR to start'
      );
      return;
    }
    setQrError(null);
    setStatus('qr_handoff_verifying');
    updateRideStatus('qr_handoff_verifying');
    setTimeout(() => {
      setStatus('in_progress');
      updateRideStatus('in_progress');
      setQrPayload(issueRideQrToken(ride?.id ?? '', 'completed_handoff'));
      setQrSecondsLeft(QR_TTL_SEC);
      setEtaSeconds(120);
    }, 800);
  }, [qrPayload, ride, updateRideStatus]);

  const handleHandoffScanned = useCallback(() => {
    const res = qrPayload
      ? verifyRideQrToken(JSON.stringify(qrPayload), {
          rideId: ride?.id ?? '',
          purpose: 'completed_handoff',
        })
      : null;
    if (!res?.valid) {
      setQrError(
        res?.reason === 'expired'
          ? 'QR expired — handoff could not be verified'
          : 'Driver must scan your QR to complete'
      );
      return;
    }
    setQrError(null);
    if (etaTimerRef.current) clearInterval(etaTimerRef.current);
    if (driverTimerRef.current) clearInterval(driverTimerRef.current);
    if (waitTimerRef.current) clearInterval(waitTimerRef.current);
    const fare = ride?.fare ?? { usd: 5.0, zig: 180 };
    releaseRideEscrow();
    deductFromWallet(fare);
    const entry = {
      id: ride?.id || `RIDE-${Date.now()}`,
      route: `${ride?.pickup || 'Pickup'} → ${ride?.dropoff || 'Dropoff'}`,
      pickup: ride?.pickup || '',
      dropoff: ride?.dropoff || '',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      amount: fare,
      status: 'completed' as const,
      driver: ride?.driver?.name || null,
      driverVehicle: ride?.driver?.vehicle,
      driverPlate: ride?.driver?.plate,
      driverRating: ride?.driver?.rating,
      driverRides: ride?.driver?.rides,
      driverPhone: ride?.driver?.phone,
      duration: Math.round((ride?.etaSeconds || 180) / 60),
      distance: ride?.distanceKm || 0,
    };
    addRideToHistory(entry);
    addQuickRebook(entry);
    updateRideStatus('completed');
    setStatus('completed');
    setShowRating(true);
  }, [
    qrPayload,
    ride,
    releaseRideEscrow,
    deductFromWallet,
    addRideToHistory,
    addQuickRebook,
    updateRideStatus,
  ]);

  const handleComplete = useCallback(() => {
    setStatus('qr_handoff_verifying');
    updateRideStatus('qr_handoff_verifying');
  }, [updateRideStatus]);

  const handleSubmitRating = useCallback(() => {
    const tipText = tipAmount > 0 ? `\n$${tipAmount.toFixed(2)} tip added.` : '';
    const feedbackText =
      selectedFeedback.length > 0 ? `\nFeedback: ${selectedFeedback.join(', ')}` : '';
    Alert.alert(
      'Thank You',
      `${rating > 0 ? `You rated ${ride?.driver?.name || 'your driver'} ${rating}/5 stars.` : 'Thanks for your feedback.'}${tipText}${feedbackText}`,
      [
        {
          text: 'Done',
          onPress: () => {
            setShowRating(false);
            clearActiveRide();
            router.replace('/');
          },
        },
      ]
    );
  }, [rating, tipAmount, selectedFeedback, ride, clearActiveRide, router]);

  const handleCancel = useCallback(() => {
    setShowCancelConfirm(false);
    if (!cancelReason) {
      setShowCancelReasons(true);
      return;
    }
    if (etaTimerRef.current) clearInterval(etaTimerRef.current);
    if (driverTimerRef.current) clearInterval(driverTimerRef.current);
    const cancelFee = { usd: 2.0, zig: 72 };
    addRideToHistory({
      id: ride?.id || `RIDE-${Date.now()}`,
      route: `${ride?.pickup || 'Pickup'} → ${ride?.dropoff || 'Dropoff'}`,
      pickup: ride?.pickup || '',
      dropoff: ride?.dropoff || '',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      amount: cancelFee,
      status: 'canceled',
      driver: ride?.driver?.name || null,
      driverVehicle: ride?.driver?.vehicle,
      driverPlate: ride?.driver?.plate,
      driverRating: ride?.driver?.rating,
      driverRides: ride?.driver?.rides,
      driverPhone: ride?.driver?.phone,
      duration: 0,
      distance: 0,
    });
    if (ride?.escrowStatus === 'held') {
      releaseRideEscrow();
    } else {
      deductFromWallet(cancelFee);
    }
    Alert.alert(
      'Ride Canceled',
      ride?.escrowStatus === 'held'
        ? `Your fare was already held in escrow — the $${cancelFee.usd.toFixed(2)} cancellation fee is retained there.`
        : `A cancellation fee of $${cancelFee.usd.toFixed(2)} has been charged.`,
      [
        {
          text: 'OK',
          onPress: () => {
            clearActiveRide();
            router.replace('/');
          },
        },
      ]
    );
  }, [
    ride,
    releaseRideEscrow,
    deductFromWallet,
    addRideToHistory,
    clearActiveRide,
    router,
    cancelReason,
  ]);

  const handleSendChat = useCallback(() => {
    if (!chatInput.trim()) return;
    const msg = {
      id: String(Date.now()),
      fromDriver: false,
      text: chatInput.trim(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    setChatMessages((prev) => [...prev, msg]);
    setChatInput('');
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: String(Date.now()),
          fromDriver: true,
          text: ['Got it, thanks!', 'No problem.', 'On my way!', 'Sure thing.'][
            Math.floor(Math.random() * 4)
          ],
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 2000);
  }, [chatInput]);

  const formatCallTime = `${Math.floor(callDuration / 60)
    .toString()
    .padStart(2, '0')}:${(callDuration % 60).toString().padStart(2, '0')}`;
  const formatWaitTime = `${Math.floor(waitTimer / 60)}:${(waitTimer % 60).toString().padStart(2, '0')}`;

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={{ flex: 5, backgroundColor: Colors.surfaceSecondary, padding: Spacing.m }}>
            <SkeletonLoader
              height={40}
              width={40}
              borderRadius={20}
              style={{ marginBottom: Spacing.s }}
            />
            <SkeletonLoader height={200} borderRadius={12} />
          </View>
          <View style={s.sheet}>
            <View style={s.dragHandle} />
            <SkeletonLoader
              width="60%"
              height={20}
              style={{ alignSelf: 'center', marginBottom: Spacing.m }}
            />
            <SkeletonLoader width="80%" height={14} style={{ marginBottom: Spacing.s }} />
            <SkeletonLoader width="40%" height={14} style={{ marginBottom: Spacing.m }} />
            <SkeletonLoader height={60} borderRadius={8} style={{ marginBottom: Spacing.m }} />
            <SkeletonLoader height={80} borderRadius={8} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!ride && !pastRide) return null;

  if (!ride && pastRide) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.container}>
          <View style={[s.mapArea, { flex: 2 }]}>
            <View style={s.mapGrid}>
              <View style={[s.gridLine, { top: '33%' }]} />
              <View style={[s.gridLine, { top: '66%' }]} />
              <View style={[s.gridLineV, { left: '33%' }]} />
              <View style={[s.gridLineV, { left: '66%' }]} />
            </View>
            <View style={s.mapHeader}>
              <TouchableOpacity onPress={() => safeBack('/ride')} style={s.closeBtn}>
                <Icon name="close" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
              <View style={s.mapHeaderCenter}>
                <View style={s.liveIndicator}>
                  <Text style={[s.liveText, { color: Colors.textTertiary }]}>Past Ride</Text>
                </View>
              </View>
              <View style={{ width: 40 }} />
            </View>
            <View style={s.distancePill}>
              <Icon name="navigate" size={12} color={Colors.info} />
              <Text style={s.distanceText}>{pastRide.distance.toFixed(1)} km</Text>
            </View>
          </View>

          <View style={s.sheet}>
            <View style={s.dragHandle} />
            <View style={s.statusBanner}>
              <View style={[s.statusDot, { backgroundColor: Colors.textTertiary }]} />
              <Text style={s.statusLabel}>
                {pastRide.status === 'completed'
                  ? 'Completed'
                  : pastRide.status === 'canceled'
                    ? 'Canceled'
                    : 'Disputed'}
              </Text>
            </View>
            <Text style={s.historyDateText}>{pastRide.date}</Text>

            <View style={s.routeCard}>
              <View style={s.routeTimeline}>
                <View style={[s.routeTimelineDot, { backgroundColor: Colors.success }]} />
                <View style={s.routeTimelineLine} />
                <View style={[s.routeTimelineDot, { backgroundColor: Colors.error }]} />
              </View>
              <View style={s.routeTextCol}>
                <Text style={s.routeLabel}>Pickup</Text>
                <Text style={s.routePoint}>{pastRide.pickup}</Text>
                <View style={{ height: Spacing.m }} />
                <Text style={s.routeLabel}>Drop-off</Text>
                <Text style={s.routePoint}>{pastRide.dropoff}</Text>
              </View>
              <View style={s.fareBadge}>
                <Text style={s.fareBadgeText}>${pastRide.amount.usd.toFixed(2)}</Text>
                <Text style={s.fareBadgeZig}>ZWG {pastRide.amount.zig}</Text>
              </View>
            </View>

            <View style={s.routeCard}>
              <View style={s.routeTextCol}>
                <Text style={s.routeLabel}>Driver</Text>
                <Text style={s.routePoint}>{pastRide.driver || 'Unavailable'}</Text>
                <View style={{ height: Spacing.m }} />
                <Text style={s.routeLabel}>Duration</Text>
                <Text style={s.routePoint}>
                  {pastRide.duration > 0 ? `${pastRide.duration} min` : '—'}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={s.completeBtn}
              activeOpacity={0.8}
              onPress={() => safeBack('/ride')}
            >
              <Text style={s.completeText}>Back to Rides</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!ride) return null;

  const statusLabels: Record<string, string> =
    ride.vehicleId === 'kombi' || ride.vehicleId === 'bus'
      ? {
          searching: 'Finding your kombi...',
          bidding: 'Drivers are bidding on your fare',
          accepted: 'Seat reserved on your kombi',
          payment_escrow_held: 'Payment secured — fare held in escrow',
          en_route: 'Kombi is heading to your stop',
          arrived: 'Kombi has arrived!',
          qr_handoff_verifying: 'Verifying QR handoff…',
          in_progress: 'Ride in progress',
          completed: 'Ride completed',
          canceled: 'Ride canceled',
        }
      : {
          searching: 'Finding a driver...',
          bidding: 'Drivers are bidding on your fare',
          accepted: 'Driver accepted your ride',
          payment_escrow_held: 'Payment secured — fare held in escrow',
          en_route: 'Driver is heading to you',
          arrived: 'Driver has arrived!',
          qr_handoff_verifying: 'Verifying QR handoff…',
          in_progress: 'Ride in progress',
          completed: 'Ride completed',
          canceled: 'Ride canceled',
        };
  const isKombi = ride.vehicleId === 'kombi' || ride.vehicleId === 'bus';
  const formatEta = `${etaMin}:${etaSec.toString().padStart(2, '0')}`;

  if (showCall) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.callContainer}>
          <View style={s.callAvatar}>
            <Text style={s.callInitials}>{ride.driver?.initials || '?'}</Text>
          </View>
          <Text style={s.callName}>{ride.driver?.name || 'Driver'}</Text>
          <Text style={s.callStatus}>{formatCallTime}</Text>
          <View style={s.callActions}>
            <TouchableOpacity style={s.callMuteBtn}>
              <Icon name="mic-off" size={20} color={Colors.white} />
              <Text style={s.callActionLabel}>Mute</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.callSpeakerBtn}>
              <Icon name="volume-high" size={20} color={Colors.white} />
              <Text style={s.callActionLabel}>Speaker</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={s.callEndBtn} onPress={() => setShowCall(false)}>
            <Icon name="call" size={24} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (showChat) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.chatContainer}>
          <View style={s.chatHeader}>
            <TouchableOpacity onPress={() => setShowChat(false)}>
              <Icon name="chevron-back" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
            <View style={s.chatHeaderInfo}>
              <View style={s.chatAvatarSmall}>
                <Text style={s.chatAvatarText}>{ride.driver?.initials || '?'}</Text>
              </View>
              <Text style={s.chatHeaderName}>{ride.driver?.name || 'Driver'}</Text>
            </View>
            <View style={{ width: 22 }} />
          </View>
          <ScrollView style={s.chatBody} contentContainerStyle={s.chatBodyContent}>
            {chatMessages.map((msg) => (
              <View
                key={msg.id}
                style={[s.chatBubble, msg.fromDriver ? s.chatBubbleDriver : s.chatBubbleUser]}
              >
                <Text
                  style={[
                    s.chatBubbleText,
                    msg.fromDriver ? s.chatBubbleTextDriver : s.chatBubbleTextUser,
                  ]}
                >
                  {msg.text}
                </Text>
                <Text style={[s.chatTime, msg.fromDriver ? s.chatTimeDriver : s.chatTimeUser]}>
                  {msg.time}
                </Text>
              </View>
            ))}
          </ScrollView>
          <View style={s.chatInputRow}>
            <TextInput
              style={s.chatInput}
              placeholder="Type a message..."
              placeholderTextColor={Colors.textTertiary}
              value={chatInput}
              onChangeText={setChatInput}
              onSubmitEditing={handleSendChat}
              returnKeyType="send"
            />
            <TouchableOpacity style={s.chatSendBtn} onPress={handleSendChat}>
              <Icon name="send" size={18} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (showRating) {
    return (
      <SafeAreaView style={s.safe}>
        <ScrollView contentContainerStyle={s.ratingContainer}>
          <View style={s.ratingCard}>
            <View style={s.ratingAvatar}>
              <Text style={s.ratingInitials}>{ride.driver?.initials || '?'}</Text>
            </View>
            <Text style={s.ratingTitle}>Rate your ride</Text>
            <Text style={s.ratingSubtitle}>
              How was your trip with {ride.driver?.name || 'your driver'}?
            </Text>

            <View style={s.ratingStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)} activeOpacity={0.6}>
                  <Icon
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={40}
                    color={star <= rating ? Colors.star : Colors.border}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {rating > 0 && (
              <Text style={s.ratingLabel}>
                {rating === 1
                  ? 'Poor'
                  : rating === 2
                    ? 'Fair'
                    : rating === 3
                      ? 'Good'
                      : rating === 4
                        ? 'Very Good'
                        : 'Excellent'}
              </Text>
            )}

            <TextInput
              style={s.ratingCommentInput}
              placeholder="Add a comment (optional)"
              placeholderTextColor={Colors.textTertiary}
              value={ratingComment}
              onChangeText={setRatingComment}
              multiline
            />

            <View style={s.tipSection}>
              <Text style={s.tipTitle}>Add a tip for {ride.driver?.name || 'your driver'}</Text>
              <View style={s.tipRow}>
                {TIP_OPTIONS.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[s.tipBtn, tipAmount === opt.value && s.tipBtnActive]}
                    onPress={() => setTipAmount(opt.value)}
                  >
                    <Text style={[s.tipBtnText, tipAmount === opt.value && s.tipBtnTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={s.ratingFareRow}>
              <Text style={s.ratingFareLabel}>Amount paid</Text>
              <Text style={s.ratingFareAmount}>${ride.fare.usd.toFixed(2)}</Text>
            </View>

            <TouchableOpacity
              style={s.ratingSubmitBtn}
              onPress={handleSubmitRating}
              activeOpacity={0.8}
            >
              <Text style={s.ratingSubmitText}>Submit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.ratingSkipBtn}
              onPress={() => {
                setShowRating(false);
                clearActiveRide();
                router.replace('/');
              }}
              activeOpacity={0.7}
            >
              <Text style={s.ratingSkipText}>Skip</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const statusSteps = ['en_route', 'arrived', 'in_progress', 'completed'];
  const activeStepIndex =
    status === 'qr_handoff_verifying'
      ? statusSteps.indexOf('in_progress')
      : statusSteps.indexOf(status);

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.container}>
        <View style={s.mapArea}>
          <View style={s.mapGrid}>
            <View style={[s.gridLine, { top: '33%' }]} />
            <View style={[s.gridLine, { top: '66%' }]} />
            <View style={[s.gridLineV, { left: '33%' }]} />
            <View style={[s.gridLineV, { left: '66%' }]} />
          </View>

          <View style={s.routeLine}>
            <View style={[s.routeDot, { backgroundColor: Colors.success }]} />
            <View style={s.routeDash} />
            <View style={[s.routeDash, { backgroundColor: Colors.border }]} />
            <View style={[s.routeDash, { backgroundColor: Colors.border }]} />
            <View style={[s.routeDot, { backgroundColor: Colors.error }]} />
          </View>

          <Animated.View
            style={[
              s.driverMapPin,
              { left: `${driverPos.x}%`, top: `${driverPos.y}%`, opacity: pulseAnim },
            ]}
          >
            <Icon
              name={isKombi ? 'bus' : 'car'}
              size={16}
              color={Colors.info}
              family={isKombi ? 'material-community' : 'ionicons'}
            />
          </Animated.View>

          <View style={[s.userMapPin, { left: '48%', top: '42%' }]}>
            <View style={s.userMapDot} />
          </View>

          <View style={s.mapHeader}>
            <TouchableOpacity onPress={() => safeBack()} style={s.closeBtn}>
              <Icon name="close" size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
            <View style={s.mapHeaderCenter}>
              <View style={s.liveIndicator}>
                <View style={s.liveDot} />
                <Text style={s.liveText}>Live</Text>
              </View>
            </View>
            <TouchableOpacity style={s.sosBtn} onPress={() => setShowSOS(!showSOS)}>
              <Text style={s.sosText}>SOS</Text>
            </TouchableOpacity>
          </View>

          {showSOS && (
            <View style={s.sosPanel}>
              <Text style={s.sosPanelTitle}>Emergency SOS</Text>
              <Text style={s.sosPanelDesc}>
                This will alert your emergency contacts and our safety team.
              </Text>
              <TouchableOpacity
                style={s.sosConfirmBtn}
                onPress={() => {
                  setShowSOS(false);
                  Alert.alert(
                    'SOS Activated',
                    'Emergency contacts have been notified with your live location. Stay safe.'
                  );
                }}
              >
                <Text style={s.sosConfirmText}>Activate SOS</Text>
              </TouchableOpacity>
            </View>
          )}

          {showRouteDeviation && (
            <View style={s.deviationBanner}>
              <Icon name="alert-circle" size={16} color={Colors.warning} />
              <Text style={s.deviationText}>
                {isKombi
                  ? 'Kombi is taking a different route'
                  : 'Driver is taking a different route'}
              </Text>
            </View>
          )}

          <View style={s.distancePill}>
            <Icon name="navigate" size={12} color={Colors.info} />
            <Text style={s.distanceText}>{ride.distanceKm.toFixed(1)} km</Text>
          </View>

          {(status === 'en_route' || status === 'in_progress') && (
            <View style={s.trafficPill}>
              <Icon
                name="speedometer"
                size={12}
                color={
                  ride.trafficLevel === 'light'
                    ? Colors.success
                    : ride.trafficLevel === 'moderate'
                      ? Colors.warning
                      : Colors.error
                }
              />
              <Text
                style={[
                  s.trafficText,
                  {
                    color:
                      ride.trafficLevel === 'light'
                        ? Colors.success
                        : ride.trafficLevel === 'moderate'
                          ? Colors.warning
                          : Colors.error,
                  },
                ]}
              >
                {ride.trafficLevel.charAt(0).toUpperCase() + ride.trafficLevel.slice(1)} traffic
              </Text>
            </View>
          )}
        </View>

        <View style={s.sheet}>
          <View style={s.dragHandle} />

          <View style={s.statusTimeline}>
            {statusSteps.map((step, i) => {
              const isCompleted = i <= activeStepIndex && activeStepIndex >= 0;
              const isCurrent = i === activeStepIndex;
              const isLast = i === statusSteps.length - 1;
              return (
                <React.Fragment key={step}>
                  <View style={s.timelineStepRow}>
                    <View
                      style={[
                        s.timelineStepDot,
                        isCompleted && s.timelineStepDotActive,
                        isCurrent && s.timelineStepDotCurrent,
                      ]}
                    >
                      {isCompleted && !isCurrent && (
                        <Icon name="checkmark" size={10} color={Colors.white} />
                      )}
                    </View>
                    <Text
                      style={[
                        s.timelineStepLabel,
                        isCurrent && s.timelineStepLabelActive,
                        isCompleted && !isCurrent && s.timelineStepLabelCompleted,
                      ]}
                    >
                      {step === 'en_route'
                        ? 'En Route'
                        : step === 'arrived'
                          ? 'Arrived'
                          : step === 'in_progress'
                            ? 'In Progress'
                            : 'Completed'}
                    </Text>
                  </View>
                  {!isLast && (
                    <View style={s.timelineStepConnector}>
                      <View
                        style={[
                          s.timelineStepLine,
                          isCompleted && activeStepIndex > i && s.timelineStepLineActive,
                        ]}
                      />
                    </View>
                  )}
                </React.Fragment>
              );
            })}
          </View>

          <View style={s.statusBanner}>
            <View
              style={[
                s.statusDot,
                {
                  backgroundColor:
                    status === 'arrived'
                      ? Colors.success
                      : status === 'in_progress'
                        ? Colors.warning
                        : Colors.info,
                },
              ]}
            />
            <Text style={s.statusLabel}>{statusLabels[status]}</Text>
          </View>

          {geofence.nearPickup && (
            <View style={s.geofenceBanner}>
              <Icon name="location" size={14} color={Colors.success} />
              <Text style={s.geofenceText}>Driver is within 500 m of your pickup</Text>
            </View>
          )}

          <View style={s.liveSyncStrip}>
            <Icon name="sync" size={12} color={Colors.textTertiary} />
            <Text style={s.liveSyncText}>
              Live sync · {syncQueue.filter((e) => !e.synced).length} pending · critical{' '}
              {lastSyncAt.critical
                ? `${Math.max(0, Math.round((Date.now() - lastSyncAt.critical) / 1000))}s ago`
                : '—'}
            </Text>
          </View>

          {(status === 'en_route' || status === 'in_progress') && (
            <View style={s.etaSection}>
              <Text style={s.etaLabel}>
                {status === 'en_route'
                  ? isKombi
                    ? 'Kombi arriving in'
                    : 'Arriving in'
                  : 'Destination in'}
              </Text>
              <View style={s.etaTimeRow}>
                <Text style={s.etaTimeLarge}>{etaMin}</Text>
                <Text style={s.etaTimeColon}>:</Text>
                <Text style={s.etaTimeLarge}>{etaSec.toString().padStart(2, '0')}</Text>
              </View>
              <Text style={s.etaTimeUnit}>min</Text>
            </View>
          )}

          {status === 'arrived' && (
            <>
              <View style={s.handshakeCard}>
                <View style={s.handshakeHeader}>
                  <Icon name="qr-code" size={16} color={Colors.primary} />
                  <Text style={s.handshakeTitle}>Confirm you're here</Text>
                </View>
                <Text style={s.handshakeHint}>
                  Show this QR to your driver — they scan it to confirm pickup before the trip
                  starts.
                </Text>
                <View style={s.qrBox}>
                  <QRCode
                    value={qrPayload ? JSON.stringify(qrPayload) : ''}
                    size={168}
                    color={Colors.textPrimary}
                    bgColor={Colors.white}
                  />
                </View>
                <Text style={s.qrExpiry}>
                  Auto-cancel in {Math.floor(qrSecondsLeft / 60)}:
                  {String(qrSecondsLeft % 60).padStart(2, '0')} if not scanned
                </Text>
                <TouchableOpacity
                  style={s.simScanBtn}
                  activeOpacity={0.8}
                  onPress={handleStartRide}
                >
                  <Icon name="scan" size={16} color={Colors.white} />
                  <Text style={s.simScanText}>Simulate Driver Scan</Text>
                </TouchableOpacity>
                {qrError && (
                  <View style={s.qrErrorBox}>
                    <Text style={s.qrErrorText}>{qrError}</Text>
                  </View>
                )}
              </View>
              <View style={s.waitBanner}>
                <Icon name="time" size={14} color={Colors.warning} />
                <Text style={s.waitText}>Wait time: {formatWaitTime}</Text>
                {waitTimer >= 60 && (
                  <TouchableOpacity
                    onPress={() => {
                      setWaitTimer(0);
                      Alert.alert('Wait Extended', 'Wait time reset by 2 minutes.');
                    }}
                  >
                    <Text style={s.waitExtend}>+2 min</Text>
                  </TouchableOpacity>
                )}
              </View>
              <TouchableOpacity
                style={s.arrivedBanner}
                activeOpacity={0.8}
                onPress={handleStartRide}
              >
                <Icon name="checkmark-circle" size={20} color={Colors.white} />
                <Text style={s.arrivedText}>
                  {isKombi
                    ? 'Kombi has arrived — Tap to Board'
                    : 'Driver has arrived — Tap to Start Ride'}
                </Text>
              </TouchableOpacity>
            </>
          )}

          {status === 'qr_handoff_verifying' && (
            <View style={s.handshakeCard}>
              <View style={s.handshakeHeader}>
                <Icon name="sync" size={16} color={Colors.primary} />
                <Text style={s.handshakeTitle}>Verifying QR handoff</Text>
              </View>
              <Text style={s.handshakeHint}>
                Show this QR to your driver to verify the ride handoff.
              </Text>
              <View style={s.qrBox}>
                <QRCode
                  value={qrPayload ? JSON.stringify(qrPayload) : ''}
                  size={168}
                  color={Colors.textPrimary}
                  bgColor={Colors.white}
                />
              </View>
              <TouchableOpacity
                style={s.simScanBtn}
                activeOpacity={0.8}
                onPress={handleHandoffScanned}
              >
                <Icon name="scan" size={16} color={Colors.white} />
                <Text style={s.simScanText}>Simulate Driver Scan</Text>
              </TouchableOpacity>
              {qrError && (
                <View style={s.qrErrorBox}>
                  <Text style={s.qrErrorText}>{qrError}</Text>
                </View>
              )}
            </View>
          )}

          {ride.driver && (
            <View style={s.driverCard}>
              <View style={s.driverAvatarWrap}>
                <View style={s.driverAvatar}>
                  <Text style={s.driverInitials}>{ride.driver.initials}</Text>
                </View>
              </View>
              <View style={s.driverInfo}>
                <Text style={s.driverName}>{ride.driver.name}</Text>
                <Text style={s.driverVehicle}>{ride.driver.vehicle}</Text>
                <View style={s.driverPlateRow}>
                  <View style={s.plateBadge}>
                    <Text style={s.plateText}>{ride.driver.plate}</Text>
                  </View>
                </View>
              </View>
              <View style={s.driverMetaCol}>
                <View style={s.ratingBadge}>
                  <Icon name="star" size={12} color={Colors.star} />
                  <Text style={s.ratingBadgeText}>{ride.driver.rating}</Text>
                </View>
                <Text style={s.ratingRidesText}>{ride.driver.rides} rides</Text>
              </View>
            </View>
          )}

          {ride.stops && ride.stops.length > 0 && (
            <View style={s.stopsCard}>
              <Text style={s.stopsTitle}>Stops</Text>
              {ride.stops.map((stop, i) => (
                <View key={i} style={s.stopPreviewRow}>
                  <View style={[s.stopPreviewDot, { backgroundColor: Colors.warning }]} />
                  <Text style={s.stopPreviewText} numberOfLines={1}>
                    {stop}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={s.routeCard}>
            <View style={s.routeTimeline}>
              <View style={[s.routeTimelineDot, { backgroundColor: Colors.success }]} />
              <View style={s.routeTimelineLine} />
              <View style={[s.routeTimelineDot, { backgroundColor: Colors.error }]} />
            </View>
            <View style={s.routeTextCol}>
              <Text style={s.routeLabel}>Pickup</Text>
              <Text style={s.routePoint}>{ride.pickup}</Text>
              <View style={{ height: Spacing.m }} />
              <Text style={s.routeLabel}>Drop-off</Text>
              <Text style={s.routePoint}>{ride.dropoff}</Text>
            </View>
            <View style={s.fareBadge}>
              <Text style={s.fareBadgeText}>${ride.fare.usd.toFixed(2)}</Text>
              <Text style={s.fareBadgeZig}>ZWG {ride.fare.zig}</Text>
            </View>
          </View>

          {ride.altRoutes && ride.altRoutes.length > 0 && status === 'en_route' && (
            <View style={s.altRoutesSection}>
              <Text style={s.altRoutesTitle}>Alternative routes</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={s.altRoutesRow}
              >
                {ride.altRoutes.map((route, i) => (
                  <View key={i} style={[s.altRouteCard, i === 0 && s.altRouteActive]}>
                    <Text style={[s.altRouteLabel, i === 0 && s.altRouteLabelActive]}>
                      {route.label}
                    </Text>
                    <Text style={[s.altRouteInfo, i === 0 && s.altRouteInfoActive]}>
                      {route.distance} km · {route.duration} min
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={s.actionsRow}>
            <TouchableOpacity
              style={s.actionBtn}
              activeOpacity={0.7}
              onPress={() =>
                Alert.alert('Tracking', 'Following driver in real-time on the map above.')
              }
            >
              <View style={[s.actionIconCircle, { backgroundColor: Colors.infoLight }]}>
                <Icon name="navigate" size={18} color={Colors.info} />
              </View>
              <Text style={s.actionText}>Track</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.actionBtn}
              activeOpacity={0.7}
              onPress={() => setShowChat(true)}
            >
              <View style={[s.actionIconCircle, { backgroundColor: Colors.primarySurface }]}>
                <Icon name="chatbubble" size={18} color={Colors.primary} />
              </View>
              <Text style={s.actionText}>Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.actionBtn}
              activeOpacity={0.7}
              onPress={() => setShowCall(true)}
            >
              <View style={[s.actionIconCircle, { backgroundColor: Colors.successLight }]}>
                <Icon name="call" size={18} color={Colors.success} />
              </View>
              <Text style={s.actionText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.actionBtn}
              activeOpacity={0.7}
              onPress={() => router.push('/ride/share')}
            >
              <View style={[s.actionIconCircle, { backgroundColor: Colors.warningLight }]}>
                <Icon name="share-social" size={18} color={Colors.warning} />
              </View>
              <Text style={s.actionText}>Share</Text>
            </TouchableOpacity>
          </View>

          {status === 'completed' && (
            <View style={s.escrowReleasedBanner}>
              <Icon name="checkmark-done" size={16} color={Colors.success} />
              <Text style={s.escrowReleasedText}>
                Escrow released — ${ride.fare.usd.toFixed(2)} paid to driver
              </Text>
            </View>
          )}

          {status === 'completed' && (
            <TouchableOpacity
              style={s.completeBtn}
              activeOpacity={0.8}
              onPress={() => setShowRating(true)}
            >
              <Text style={s.completeText}>Rate & Pay</Text>
            </TouchableOpacity>
          )}

          {status === 'in_progress' && (
            <TouchableOpacity style={s.completeBtn} activeOpacity={0.8} onPress={handleComplete}>
              <Text style={s.completeText}>Complete Ride</Text>
            </TouchableOpacity>
          )}

          {(status === 'accepted' || status === 'en_route' || status === 'payment_escrow_held') && (
            <TouchableOpacity
              style={s.cancelBtn}
              activeOpacity={0.7}
              onPress={() => setShowCancelConfirm(true)}
            >
              <Text style={s.cancelText}>Cancel Ride</Text>
            </TouchableOpacity>
          )}

          {status === 'in_progress' && (
            <TouchableOpacity style={s.splitLinkBtn} onPress={() => router.push('/ride/split')}>
              <Icon name="people" size={16} color={Colors.info} />
              <Text style={s.splitLinkText}>Split fare with friends</Text>
              <Icon name="chevron-forward" size={14} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}

          {(status === 'completed' || status === 'in_progress') && (
            <TouchableOpacity style={s.splitLinkBtn} onPress={() => router.push('/ride/receipt')}>
              <Icon name="receipt" size={16} color={Colors.info} />
              <Text style={s.splitLinkText}>View receipt</Text>
              <Icon name="chevron-forward" size={14} color={Colors.textTertiary} />
            </TouchableOpacity>
          )}

          {status === 'in_progress' && (
            <TouchableOpacity style={s.splitLinkBtn} onPress={() => setShowFeedback(!showFeedback)}>
              <Icon name="chatbubble-ellipses" size={16} color={Colors.info} />
              <Text style={s.splitLinkText}>Driver feedback</Text>
              <Icon
                name={showFeedback ? 'chevron-up' : 'chevron-down'}
                size={14}
                color={Colors.textTertiary}
              />
            </TouchableOpacity>
          )}

          {showFeedback && status === 'in_progress' && (
            <View style={s.feedbackPanel}>
              <Text style={s.feedbackTitle}>Quick feedback for driver</Text>
              <View style={s.feedbackGrid}>
                {FEEDBACK_CATEGORIES.map((cat) => {
                  const isSelected = selectedFeedback.includes(cat);
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[s.feedbackChip, isSelected && s.feedbackChipActive]}
                      onPress={() => {
                        setSelectedFeedback((prev) =>
                          isSelected ? prev.filter((c) => c !== cat) : [...prev, cat]
                        );
                      }}
                    >
                      <Text style={[s.feedbackChipText, isSelected && s.feedbackChipTextActive]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </View>

        {showCancelConfirm && (
          <View style={s.modalOverlay}>
            <View style={s.modal}>
              <View style={s.modalIconWrap}>
                <Icon name="alert-circle" size={28} color={Colors.error} />
              </View>
              <Text style={s.modalTitle}>Cancel Ride?</Text>
              <Text style={s.modalDesc}>
                A cancellation fee of $2.00 may apply if the driver is already on the way.
              </Text>
              <View style={s.modalActions}>
                <TouchableOpacity
                  style={s.modalKeepBtn}
                  onPress={() => setShowCancelConfirm(false)}
                  activeOpacity={0.7}
                >
                  <Text style={s.modalKeepText}>Keep Ride</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.modalCancelBtn}
                  onPress={handleCancel}
                  activeOpacity={0.7}
                >
                  <Text style={s.modalCancelText}>Cancel Ride</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {showCancelReasons && (
          <View style={s.modalOverlay}>
            <View style={s.modal}>
              <Text style={s.modalTitle}>Why are you canceling?</Text>
              <Text style={s.modalDesc}>Select a reason to continue.</Text>
              <ScrollView style={{ maxHeight: 250 }}>
                {CANCEL_REASONS.map((reason) => (
                  <TouchableOpacity
                    key={reason}
                    style={[s.reasonOption, cancelReason === reason && s.reasonOptionActive]}
                    onPress={() => {
                      setCancelReason(reason);
                      setShowCancelReasons(false);
                      setShowCancelConfirm(true);
                    }}
                  >
                    <Text style={[s.reasonText, cancelReason === reason && s.reasonTextActive]}>
                      {reason}
                    </Text>
                    {cancelReason === reason && (
                      <Icon name="checkmark" size={16} color={Colors.info} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity
                style={[s.modalKeepBtn, { marginTop: Spacing.s }]}
                onPress={() => setShowCancelReasons(false)}
                activeOpacity={0.7}
              >
                <Text style={s.modalKeepText}>Go Back</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },

  mapArea: {
    flex: 5,
    backgroundColor: Colors.surfaceSecondary,
    position: 'relative',
    overflow: 'hidden',
  },
  mapGrid: { ...StyleSheet.absoluteFill },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  gridLineV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: Colors.borderLight,
  },
  routeLine: {
    position: 'absolute',
    top: '30%',
    left: '20%',
    right: '20%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeDot: { width: 10, height: 10, borderRadius: 5 },
  routeDash: {
    flex: 1,
    height: 3,
    backgroundColor: Colors.info,
    marginHorizontal: 2,
    borderRadius: 1.5,
  },
  driverMapPin: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.info,
    ...Shadow.sm,
  },
  userMapPin: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  userMapDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.info,
    borderWidth: 2.5,
    borderColor: Colors.white,
  },
  mapHeader: {
    position: 'absolute',
    top: Spacing.m,
    left: Spacing.m,
    right: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  mapHeaderCenter: { flex: 1, alignItems: 'center' },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5,
    ...Shadow.sm,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success },
  liveText: { ...Typography.caption1, color: Colors.success, fontWeight: '600' },
  sosBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  sosText: { ...Typography.caption1, fontWeight: '700', color: Colors.white },
  sosPanel: {
    position: 'absolute',
    top: 70,
    right: Spacing.m,
    width: 220,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.m,
    padding: Spacing.m,
    ...Shadow.lg,
  },
  sosPanelTitle: { ...Typography.headline, color: Colors.error, marginBottom: 4 },
  sosPanelDesc: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.s },
  sosConfirmBtn: {
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.s,
    paddingVertical: 10,
    alignItems: 'center',
  },
  sosConfirmText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  deviationBanner: {
    position: 'absolute',
    top: 70,
    left: Spacing.m,
    right: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.warningMuted,
    ...Shadow.sm,
  },
  deviationText: { ...Typography.subhead, color: Colors.warning, fontWeight: '500', flex: 1 },
  distanceText: { ...Typography.caption1, fontWeight: '600', color: Colors.info },
  distancePill: {
    position: 'absolute',
    bottom: Spacing.m,
    left: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
    gap: 4,
    ...Shadow.sm,
  },

  sheet: {
    flex: 5,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    paddingTop: Spacing.s,
    paddingBottom: Spacing.l,
    ...Shadow.lg,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.m,
  },

  statusTimeline: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginHorizontal: Spacing.xl,
    marginBottom: Spacing.m,
  },
  timelineStepRow: { alignItems: 'center', width: 64 },
  timelineStepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.border,
    borderWidth: 2,
    borderColor: Colors.surfaceSecondary,
  },
  timelineStepDotActive: { backgroundColor: Colors.info, borderColor: Colors.info },
  timelineStepDotCurrent: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.info,
    borderColor: Colors.surface,
    borderWidth: 3,
  },
  timelineStepLabel: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xs,
    textAlign: 'center',
    fontWeight: '500',
  },
  timelineStepLabelActive: { color: Colors.info, fontWeight: '600' },
  timelineStepLabelCompleted: { color: Colors.textSecondary },
  timelineStepConnector: { flex: 1, justifyContent: 'center', paddingTop: 4, paddingHorizontal: 2 },
  timelineStepLine: { height: 2, backgroundColor: Colors.border, width: '100%' },
  timelineStepLineActive: { backgroundColor: Colors.info },

  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: Spacing.s,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  geofenceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.successLight,
    marginBottom: Spacing.s,
  },
  geofenceText: { ...Typography.caption1, fontWeight: '600', color: Colors.success },
  liveSyncStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.m,
    backgroundColor: Colors.background,
    marginBottom: Spacing.s,
  },
  liveSyncText: { ...Typography.caption2, color: Colors.textTertiary },
  historyDateText: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.s,
  },

  etaSection: { alignItems: 'center', marginBottom: Spacing.m, marginTop: Spacing.xs },
  etaLabel: { ...Typography.caption1, color: Colors.textTertiary, marginBottom: Spacing.xs },
  etaTimeRow: { flexDirection: 'row', alignItems: 'baseline' },
  etaTimeLarge: { fontSize: 48, fontWeight: '700', color: Colors.info, letterSpacing: -2 },
  etaTimeColon: { fontSize: 40, fontWeight: '700', color: Colors.info, marginHorizontal: 2 },
  etaTimeUnit: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    marginTop: Spacing.xxs,
    fontWeight: '500',
  },

  waitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: Spacing.l,
    marginBottom: Spacing.s,
    backgroundColor: Colors.warningLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    paddingHorizontal: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.warningMuted,
  },
  waitText: { ...Typography.caption1, fontWeight: '600', color: Colors.warning },
  waitExtend: {
    ...Typography.caption1,
    fontWeight: '700',
    color: Colors.info,
    textDecorationLine: 'underline',
  },
  arrivedText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  arrivedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: Spacing.l,
    marginBottom: Spacing.m,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
  },

  handshakeCard: {
    marginHorizontal: Spacing.l,
    marginBottom: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.m,
    alignItems: 'center',
  },
  handshakeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.xs,
  },
  handshakeTitle: {
    ...Typography.subhead,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  handshakeHint: {
    ...Typography.caption1,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginBottom: Spacing.ms,
  },
  qrBox: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.m,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.s,
    marginBottom: Spacing.s,
  },
  qrExpiry: {
    ...Typography.caption1,
    fontWeight: '600',
    color: Colors.warning,
    marginBottom: Spacing.ms,
  },
  simScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    paddingHorizontal: Spacing.l,
  },
  simScanText: { ...Typography.subhead, color: Colors.white, fontWeight: '600' },
  qrErrorBox: {
    marginTop: Spacing.s,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    paddingHorizontal: Spacing.ms,
  },
  qrErrorText: { ...Typography.caption1, color: Colors.error, fontWeight: '600' },
  escrowReleasedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: Spacing.l,
    marginBottom: Spacing.s,
    backgroundColor: Colors.successLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.s,
    paddingHorizontal: Spacing.ms,
    borderWidth: 1,
    borderColor: Colors.successMuted,
  },
  escrowReleasedText: { ...Typography.caption1, fontWeight: '600', color: Colors.success },

  driverCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.l,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  driverAvatarWrap: { marginRight: Spacing.ms },
  driverAvatar: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverInitials: { ...Typography.title3, color: Colors.white },
  driverInfo: { flex: 1 },
  driverName: { ...Typography.headline, fontSize: 16 },
  driverVehicle: { ...Typography.caption1, color: Colors.textSecondary, marginTop: 2 },
  driverPlateRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs },
  plateBadge: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.s,
    paddingVertical: Spacing.xxs,
  },
  plateText: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary, fontSize: 11 },
  driverMetaCol: { alignItems: 'flex-end', marginLeft: Spacing.s },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 2 },
  ratingBadgeText: { ...Typography.headline, color: Colors.textPrimary, fontSize: 14 },
  ratingRidesText: { ...Typography.caption1, color: Colors.textTertiary },

  stopsCard: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.ms,
    ...Shadow.xs,
  },
  stopsTitle: { ...Typography.caption2, color: Colors.textTertiary, marginBottom: Spacing.xs },
  stopPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.s,
    paddingVertical: Spacing.xxs,
  },
  stopPreviewDot: { width: 8, height: 8, borderRadius: 4 },
  stopPreviewText: { ...Typography.caption1, color: Colors.textSecondary, flex: 1 },

  routeCard: {
    flexDirection: 'row',
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  routeTimeline: { alignItems: 'center', marginRight: Spacing.ms },
  routeTimelineDot: { width: 8, height: 8, borderRadius: 4 },
  routeTimelineLine: { width: 1.5, height: 24, backgroundColor: Colors.border, marginVertical: 3 },
  routeTextCol: { flex: 1 },
  routeLabel: { ...Typography.caption2, color: Colors.textTertiary },
  routePoint: { ...Typography.subhead, color: Colors.textPrimary, fontWeight: '500', marginTop: 2 },
  fareBadge: { justifyContent: 'center', alignItems: 'flex-end' },
  fareBadgeText: { ...Typography.headline, color: Colors.primary },
  fareBadgeZig: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },

  actionsRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    gap: Spacing.s,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    paddingVertical: Spacing.m,
    gap: Spacing.xs,
    ...Shadow.xs,
  },
  actionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { ...Typography.caption1, fontWeight: '500', color: Colors.textSecondary },

  completeBtn: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.m,
    backgroundColor: Colors.success,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
  },
  completeText: { ...Typography.buttonPrimary },
  cancelBtn: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.s,
    backgroundColor: Colors.errorLight,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
  },
  cancelText: { ...Typography.subhead, color: Colors.error, fontWeight: '600' },
  splitLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.l,
    marginTop: Spacing.ms,
    gap: Spacing.s,
  },
  splitLinkText: { ...Typography.subhead, color: Colors.info, fontWeight: '500', flex: 1 },

  modalOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  modal: {
    width: '80%',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadow.xl,
  },
  modalIconWrap: { alignItems: 'center', marginBottom: Spacing.s },
  modalTitle: { ...Typography.title3, textAlign: 'center', marginBottom: Spacing.s },
  modalDesc: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  modalActions: { flexDirection: 'row', gap: Spacing.s },
  modalKeepBtn: {
    flex: 1,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
  },
  modalKeepText: { ...Typography.subhead, fontWeight: '600', color: Colors.textPrimary },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
  },
  modalCancelText: { ...Typography.subhead, fontWeight: '600', color: Colors.white },

  ratingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.l,
    paddingVertical: Spacing.xl,
  },
  ratingCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    width: '100%',
    alignItems: 'center',
    ...Shadow.md,
  },
  ratingAvatar: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.l,
  },
  ratingInitials: { ...Typography.largeTitle, color: Colors.white, fontSize: 28 },
  ratingTitle: { ...Typography.title3, color: Colors.textPrimary, marginBottom: Spacing.xs },
  ratingSubtitle: {
    ...Typography.subhead,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  ratingStars: { flexDirection: 'row', gap: Spacing.m, marginBottom: Spacing.s },
  ratingLabel: {
    ...Typography.subhead,
    color: Colors.primary,
    fontWeight: '600',
    marginBottom: Spacing.m,
  },
  ratingCommentInput: {
    width: '100%',
    ...Typography.subhead,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.s,
    marginBottom: Spacing.m,
    minHeight: 60,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipSection: { width: '100%', marginBottom: Spacing.m },
  tipTitle: {
    ...Typography.caption1,
    color: Colors.textSecondary,
    marginBottom: Spacing.s,
    textAlign: 'center',
  },
  tipRow: { flexDirection: 'row', gap: Spacing.s, justifyContent: 'center' },
  tipBtn: {
    paddingHorizontal: 16,
    paddingVertical: Spacing.s,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tipBtnActive: { backgroundColor: Colors.info, borderColor: Colors.info },
  tipBtnText: { ...Typography.caption1, fontWeight: '600', color: Colors.textSecondary },
  tipBtnTextActive: { color: Colors.white },
  ratingFareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Spacing.xl,
    paddingVertical: Spacing.m,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  ratingFareLabel: { ...Typography.subhead, color: Colors.textSecondary },
  ratingFareAmount: { ...Typography.headline, color: Colors.textPrimary },
  ratingSubmitBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.m,
    paddingVertical: Spacing.m,
    alignItems: 'center',
    width: '100%',
    marginBottom: Spacing.m,
  },
  ratingSubmitText: { ...Typography.buttonPrimary },
  ratingSkipBtn: { paddingVertical: Spacing.s },
  ratingSkipText: { ...Typography.subhead, color: Colors.textTertiary },

  callContainer: {
    flex: 1,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.l,
  },
  callAvatar: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  callInitials: { ...Typography.largeTitle, color: Colors.white, fontSize: 36 },
  callName: { ...Typography.title2, color: Colors.white },
  callStatus: { ...Typography.headline, color: 'rgba(255,255,255,0.7)', marginTop: -Spacing.s },
  callActions: { flexDirection: 'row', gap: Spacing.xl, marginTop: Spacing.xl },
  callMuteBtn: { alignItems: 'center', gap: 4 },
  callSpeakerBtn: { alignItems: 'center', gap: 4 },
  callActionLabel: { ...Typography.caption1, color: 'rgba(255,255,255,0.8)' },
  callEndBtn: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
  },

  chatContainer: { flex: 1, backgroundColor: Colors.background },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  chatHeaderInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    justifyContent: 'center',
  },
  chatAvatarSmall: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatAvatarText: { ...Typography.caption1, color: Colors.white, fontWeight: '600' },
  chatHeaderName: { ...Typography.headline, fontSize: 15 },
  chatBody: { flex: 1 },
  chatBodyContent: { padding: Spacing.m, gap: 8 },
  chatBubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BorderRadius.l,
  },
  chatBubbleDriver: {
    backgroundColor: Colors.surfaceSecondary,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  chatBubbleUser: {
    backgroundColor: Colors.info,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  chatBubbleText: { ...Typography.subhead },
  chatBubbleTextDriver: { color: Colors.textPrimary },
  chatBubbleTextUser: { color: Colors.white },
  chatTime: { ...Typography.caption2, marginTop: 4 },
  chatTimeDriver: { color: Colors.textTertiary },
  chatTimeUser: { color: 'rgba(255,255,255,0.6)' },
  chatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.m,
    paddingVertical: Spacing.s,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 8,
  },
  chatInput: {
    flex: 1,
    ...Typography.subhead,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chatSendBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.info,
    alignItems: 'center',
    justifyContent: 'center',
  },

  trafficPill: {
    position: 'absolute',
    bottom: Spacing.m,
    right: Spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
    gap: 4,
    ...Shadow.sm,
  },
  trafficText: { ...Typography.caption1, fontWeight: '600' },
  altRoutesSection: { marginHorizontal: Spacing.l, marginTop: Spacing.s },
  altRoutesTitle: { ...Typography.caption2, color: Colors.textTertiary, marginBottom: 6 },
  altRoutesRow: { gap: Spacing.s },
  altRouteCard: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: BorderRadius.m,
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.s,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  altRouteActive: { backgroundColor: Colors.info, borderColor: Colors.info },
  altRouteLabel: { ...Typography.caption1, fontWeight: '600', color: Colors.textPrimary },
  altRouteLabelActive: { color: Colors.white },
  altRouteInfo: { ...Typography.caption2, color: Colors.textTertiary, marginTop: 2 },
  altRouteInfoActive: { color: 'rgba(255,255,255,0.7)' },

  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.ms,
    paddingHorizontal: Spacing.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  reasonOptionActive: { backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.xs },
  reasonText: { ...Typography.subhead, color: Colors.textPrimary, flex: 1 },
  reasonTextActive: { color: Colors.info, fontWeight: '600' },

  feedbackPanel: {
    marginHorizontal: Spacing.l,
    marginTop: Spacing.s,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.l,
    padding: Spacing.m,
    ...Shadow.xs,
  },
  feedbackTitle: { ...Typography.caption1, color: Colors.textSecondary, marginBottom: Spacing.s },
  feedbackGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  feedbackChip: {
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceSecondary,
  },
  feedbackChipActive: { backgroundColor: Colors.info, borderColor: Colors.info },
  feedbackChipText: { ...Typography.caption1, color: Colors.textSecondary },
  feedbackChipTextActive: { color: Colors.white, fontWeight: '600' },
});

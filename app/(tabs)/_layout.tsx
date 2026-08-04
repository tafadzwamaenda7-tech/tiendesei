import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Colors } from '../../src/theme/colors';
import { Typography } from '../../src/theme/typography';
import { Spacing, BorderRadius, Shadow } from '../../src/theme/spacing';
import { CartFab } from '../../src/components/CartFab';

const TABS = [
  { name: 'index', label: 'Home', icon: 'home-outline', iconActive: 'home' },
  { name: 'feed', label: 'Discover', icon: 'compass-outline', iconActive: 'compass' },
  { name: 'chats', label: 'Chat', icon: 'chatbubble-outline', iconActive: 'chatbubble' },
  { name: 'orders', label: 'Orders', icon: 'receipt-outline', iconActive: 'receipt' },
  { name: 'map', label: 'Map', icon: 'map-outline', iconActive: 'map' },
] as const;

function CustomTabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const getActiveTab = (): string => {
    if (pathname === '/') return 'index';
    const segments = pathname.split('/').filter(Boolean);
    return segments[0] || 'index';
  };

  const activeTab = getActiveTab();

  return (
    <View
      style={[
        s.tabBarContainer,
        { paddingBottom: insets.bottom > 0 ? insets.bottom - Spacing.xs : Spacing.s },
      ]}
    >
      <View style={s.tabBarBg}>
        <View style={s.tabBarTopBorder} />
        <View style={s.tabBarInner}>
          {TABS.map((tab) => {
            const isActive = activeTab === tab.name;
            return (
              <TouchableOpacity
                key={tab.name}
                style={s.tabItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (tab.name === 'index') {
                    router.push('/');
                  } else {
                    router.push(`/(tabs)/${tab.name}`);
                  }
                }}
              >
                <View style={s.iconContainer}>
                  {isActive ? (
                    <View style={s.activeIconBg}>
                      <Ionicons name={tab.iconActive} size={24} color={Colors.white} />
                    </View>
                  ) : (
                    <Ionicons name={tab.icon} size={24} color={Colors.textTertiary} />
                  )}
                </View>
                <Text style={[s.tabLabel, isActive ? s.tabLabelActive : s.tabLabelInactive]}>
                  {tab.label}
                </Text>
                {isActive && <View style={s.activeIndicator} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <View style={s.root}>
      <Tabs screenOptions={{ headerShown: false }} tabBar={() => <CustomTabBar />}>
        <Tabs.Screen name="index" />
        <Tabs.Screen name="feed" />
        <Tabs.Screen name="chats" />
        <Tabs.Screen name="orders" />
        <Tabs.Screen name="map" />
      </Tabs>
      <CartFab bottomOffset={112} />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  tabBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabBarBg: {
    backgroundColor: '#212121',
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadow.xl,
  },
  tabBarTopBorder: {
    position: 'absolute',
    top: 0,
    left: Spacing.xl,
    right: Spacing.xl,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  tabBarInner: {
    flexDirection: 'row',
    paddingTop: Spacing.s,
    paddingBottom: Spacing.xs,
    paddingHorizontal: Spacing.xs,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xxs,
    minHeight: 48,
    justifyContent: 'center',
  },
  iconContainer: {
    width: 48,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconBg: {
    width: 48,
    height: 32,
    borderRadius: BorderRadius.m,
    backgroundColor: 'rgba(0, 105, 92, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    ...Typography.tabBarLabel,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: Colors.white,
    fontWeight: '600',
  },
  tabLabelInactive: {
    color: Colors.textTertiary,
  },
  activeIndicator: {
    width: 20,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#00695C',
    marginTop: Spacing.xxxs,
  },
});

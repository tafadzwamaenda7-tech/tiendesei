import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Colors } from '../theme/colors';
import { Typography } from '../theme/typography';
import { Spacing, BorderRadius, Shadow } from '../theme/spacing';

export interface ProviderTabDef {
  name: string;
  label: string;
  icon: string;
  iconActive: string;
  family?: 'ionicons' | 'material-community';
}

interface ProviderTabBarProps {
  tabs: ProviderTabDef[];
  routePrefix: string;
}

export function ProviderTabBar({ tabs, routePrefix }: ProviderTabBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const segments = pathname.split('/').filter(Boolean);
  const activeTab = segments[segments.length - 1] || 'index';

  const allTabs = [
    ...tabs,
    { name: '_profile', label: 'Profile', icon: 'person-outline', iconActive: 'person' },
  ];

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: insets.bottom > 0 ? insets.bottom - Spacing.xs : Spacing.s },
      ]}
    >
      <View style={styles.bg}>
        <View style={styles.topBorder} />
        <View style={styles.inner}>
          {allTabs.map((tab) => {
            const isActive =
              tab.name === '_profile' ? pathname.startsWith('/profile') : activeTab === tab.name;
            const IconComp =
              tab.family === 'material-community' ? MaterialCommunityIcons : Ionicons;
            return (
              <TouchableOpacity
                key={tab.name}
                style={styles.tabItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (tab.name === '_profile') {
                    router.push('/profile' as any);
                  } else {
                    const route = tab.name === 'index' ? routePrefix : `${routePrefix}/${tab.name}`;
                    router.replace(route as any);
                  }
                }}
              >
                <View style={styles.iconContainer}>
                  {isActive ? (
                    <View style={styles.activeIconBg}>
                      <IconComp name={tab.iconActive as any} size={22} color={Colors.white} />
                    </View>
                  ) : (
                    <IconComp name={tab.icon as any} size={22} color={Colors.textTertiary} />
                  )}
                </View>
                <Text
                  style={[
                    styles.tabLabel,
                    isActive ? styles.tabLabelActive : styles.tabLabelInactive,
                  ]}
                >
                  {tab.label}
                </Text>
                {isActive && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  bg: {
    backgroundColor: '#212121',
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadow.xl,
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: Spacing.xl,
    right: Spacing.xl,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  inner: {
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

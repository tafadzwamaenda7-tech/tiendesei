import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Dashboard', icon: 'grid-outline', iconActive: 'grid' },
];

export default function BusinessProviderDashboardLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => (
        <ProviderTabBar tabs={TABS} routePrefix="/provider/business-provider-dashboard" />
      )}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

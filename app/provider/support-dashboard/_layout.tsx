import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Tickets', icon: 'chatbubbles-outline', iconActive: 'chatbubbles' },
  { name: 'agents', label: 'Agents', icon: 'people-outline', iconActive: 'people' },
  { name: 'insights', label: 'Insights', icon: 'analytics-outline', iconActive: 'analytics' },
];

export default function SupportDashboardLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <ProviderTabBar tabs={TABS} routePrefix="/provider/support-dashboard" />}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

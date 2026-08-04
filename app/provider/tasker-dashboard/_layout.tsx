import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Dashboard', icon: 'grid-outline', iconActive: 'grid' },
  {
    name: 'tasks',
    label: 'My Tasks',
    icon: 'clipboard-list-outline',
    iconActive: 'clipboard-list',
  },
  { name: 'available-tasks', label: 'Available', icon: 'search-outline', iconActive: 'search' },
  { name: 'settings', label: 'Settings', icon: 'settings-outline', iconActive: 'settings' },
];

export default function TaskerDashboardLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <ProviderTabBar tabs={TABS} routePrefix="/provider/tasker-dashboard" />}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

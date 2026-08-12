import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Overview', icon: 'grid-outline', iconActive: 'grid' },
  { name: 'payroll', label: 'Payroll', icon: 'cash-outline', iconActive: 'cash' },
  { name: 'dispatch', label: 'Dispatch', icon: 'navigate-outline', iconActive: 'navigate' },
  { name: 'inventory', label: 'Inventory', icon: 'cube-outline', iconActive: 'cube' },
];

export default function OwnerDashboardLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <ProviderTabBar tabs={TABS} routePrefix="/provider/owner-dashboard" />}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Overview', icon: 'grid-outline', iconActive: 'grid' },
  { name: 'merchants', label: 'Merchants', icon: 'storefront-outline', iconActive: 'storefront' },
  { name: 'products', label: 'Products', icon: 'cube-outline', iconActive: 'cube' },
  { name: 'sync', label: 'Sync', icon: 'sync-outline', iconActive: 'sync' },
];

export default function UCPDashboardLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <ProviderTabBar tabs={TABS} routePrefix="/provider/ucp-dashboard" />}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

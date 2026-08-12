import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';
import { VendorProvider } from './_shared';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Listings', icon: 'grid-outline', iconActive: 'grid' },
  { name: 'orders', label: 'Orders', icon: 'receipt-outline', iconActive: 'receipt' },
  { name: 'inbox', label: 'Inbox', icon: 'chatbubbles-outline', iconActive: 'chatbubbles' },
  { name: 'earnings', label: 'Earnings', icon: 'cash-outline', iconActive: 'cash' },
];

export default function VendorDashboardLayout() {
  return (
    <VendorProvider>
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={() => <ProviderTabBar tabs={TABS} routePrefix="/provider/vendor-dashboard" />}
      >
        {TABS.map((tab) => (
          <Tabs.Screen key={tab.name} name={tab.name} />
        ))}
      </Tabs>
    </VendorProvider>
  );
}

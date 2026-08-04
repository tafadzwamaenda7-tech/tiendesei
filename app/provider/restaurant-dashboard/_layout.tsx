import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Dashboard', icon: 'grid-outline', iconActive: 'grid' },
  { name: 'orders', label: 'Orders', icon: 'receipt-outline', iconActive: 'receipt' },
  { name: 'menu', label: 'Menu', icon: 'restaurant-outline', iconActive: 'restaurant' },
  { name: 'settings', label: 'Settings', icon: 'settings-outline', iconActive: 'settings' },
];

export default function RestaurantDashboardLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <ProviderTabBar tabs={TABS} routePrefix="/provider/restaurant-dashboard" />}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

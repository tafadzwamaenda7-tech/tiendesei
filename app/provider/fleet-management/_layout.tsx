import React from 'react';
import { Tabs } from 'expo-router';
import { ProviderTabBar, ProviderTabDef } from '../../../src/components/ProviderTabBar';

const TABS: ProviderTabDef[] = [
  { name: 'index', label: 'Workers', icon: 'people-outline', iconActive: 'people' },
  { name: 'vehicles', label: 'Vehicles', icon: 'car-outline', iconActive: 'car' },
  { name: 'attendance', label: 'Attendance', icon: 'calendar-outline', iconActive: 'calendar' },
  { name: 'create', label: 'Add', icon: 'person-add-outline', iconActive: 'person-add' },
];

export default function FleetManagementLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={() => <ProviderTabBar tabs={TABS} routePrefix="/provider/fleet-management" />}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} />
      ))}
    </Tabs>
  );
}

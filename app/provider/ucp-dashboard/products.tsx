import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../../src/store/AppContext';
import { UcpHeader, s } from './_shared';

export default function UcpProductsScreen() {
  const { ucpMerchants } = useApp();
  const totalProducts = ucpMerchants.reduce((sum, m) => sum + m.catalogItems, 0);

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <UcpHeader title="Products" />

      <ScrollView
        style={s.scroll}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.insightCard}>
          <Text style={s.insightTitle}>Catalog Overview</Text>
          {ucpMerchants.map((m) => (
            <View key={m.id} style={s.catalogRow}>
              <Text style={s.catalogMerchant}>{m.name}</Text>
              <View style={s.catalogBar}>
                <View
                  style={[
                    s.catalogFill,
                    { width: `${Math.min(100, (m.catalogItems / 3500) * 100)}%` },
                  ]}
                />
              </View>
              <Text style={s.catalogCount}>{m.catalogItems}</Text>
            </View>
          ))}
          <View style={s.catalogTotal}>
            <Text style={s.catalogTotalLabel}>Total Products</Text>
            <Text style={s.catalogTotalValue}>{totalProducts.toLocaleString()}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

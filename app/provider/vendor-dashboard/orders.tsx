import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSafeBack } from '../../../src/utils/navigation';
import { Colors } from '../../../src/theme/colors';
import { Spacing } from '../../../src/theme/spacing';
import { Icon } from '../../../src/components/Icon';
import { Button } from '../../../src/components/Button';
import { StatusBadge } from '../../../src/components/Badge';
import { RoleSwitcher } from '../../../src/components/RoleSwitcher';
import { useVendor, vendorColor, s } from './_shared';

export default function VendorOrdersScreen() {
  const safeBack = useSafeBack();
  const { orders, advanceOrderStatus } = useVendor();

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.simpleHeader}>
        <TouchableOpacity
          style={s.simpleBackBtn}
          onPress={() => safeBack('/provider/vendor-dashboard')}
        >
          <Icon name="chevron-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={s.simpleTitle}>Orders</Text>
        <RoleSwitcher />
      </View>

      <ScrollView
        style={s.container}
        contentContainerStyle={{ padding: Spacing.m, paddingBottom: Spacing.xxl }}
        showsVerticalScrollIndicator={false}
      >
        {orders.map((order) => (
          <View key={order.id} style={s.card}>
            <View style={[s.cardAccent, { backgroundColor: vendorColor }]} />
            <View style={s.orderTop}>
              <View>
                <Text style={s.orderId}>{order.id}</Text>
                <Text style={s.orderBuyer}>
                  {order.buyer} • {order.buyerPhone}
                </Text>
              </View>
              <StatusBadge status={order.status} />
            </View>
            <Text style={s.orderItem}>
              {order.item} x{order.qty}
            </Text>
            <Text style={s.orderAddress}>{order.address}</Text>
            {order.tracking && <Text style={s.orderTracking}>Tracking: {order.tracking}</Text>}
            <View style={s.orderBottom}>
              <Text style={s.orderTotal}>${order.total.toLocaleString()}</Text>
              {order.status !== 'completed' && order.status !== 'cancelled' && (
                <Button
                  title={
                    order.status === 'pending'
                      ? 'Confirm'
                      : order.status === 'confirmed'
                        ? 'Ship'
                        : 'Mark Complete'
                  }
                  variant="primary"
                  size="small"
                  fullWidth={false}
                  onPress={() => advanceOrderStatus(order.id)}
                />
              )}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

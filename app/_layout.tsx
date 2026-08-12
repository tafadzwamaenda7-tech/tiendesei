import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { View, ActivityIndicator } from 'react-native';
import { AppProvider } from '../src/store/AppContext';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { DemoProvider } from '../src/store/demoStore';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Ionicons: require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'),
    MaterialCommunityIcons: require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.ttf'),
    MaterialIcons: require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialIcons.ttf'),
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F5F5F5',
        }}
      >
        <ActivityIndicator size="large" color="#00695C" />
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <AppProvider>
        <DemoProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="ride/index" options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="ride/service-selection" options={{ presentation: 'card' }} />
            <Stack.Screen
              name="ride/people-transport"
              options={{ presentation: 'fullScreenModal' }}
            />
            <Stack.Screen name="ride/delivery-tracker" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/history" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/details/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/kombi" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/kombi-seats" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/kombi-ticket" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/parcel" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/schedule" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/share" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/split" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/saved-routes" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/airport" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/receipt" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/analytics" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/dispute" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/group" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/index" options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="shop/product/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/storefront/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/order-tracking/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/price-comparison/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/smart-list" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/ai-assistant" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/collections" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/price-alerts" options={{ presentation: 'card' }} />
            <Stack.Screen name="shop/cart-sharing" options={{ presentation: 'card' }} />
            <Stack.Screen name="eat/index" options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="eat/restaurant/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/index" options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="wallet/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="wallet/send/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="wallet/topup/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="wallet/cards/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="booking/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="social/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="social/profile/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="grocery/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="insurance/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="cart/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="life-vault/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="search/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="messages/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="notifications/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="safety/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="checkout/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="receipt/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="savings/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="diaspora/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="family-fund/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="admin/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="support/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="profile/index" options={{ presentation: 'card' }} />
            <Stack.Screen
              name="ucp/merchant-onboarding"
              options={{ presentation: 'fullScreenModal' }}
            />
            <Stack.Screen name="ucp/global-cart" options={{ presentation: 'card' }} />
            <Stack.Screen name="onboarding/index" options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="eat/cart" options={{ presentation: 'card' }} />
            <Stack.Screen name="eat/checkout" options={{ presentation: 'card' }} />
            <Stack.Screen name="eat/order-tracking/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="eat/social" options={{ presentation: 'card' }} />
            <Stack.Screen name="loyalty/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="offline-demo/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="dark-mode-demo/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="language-demo/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="analytics/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="b2b/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="widgets/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="wearable/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="push-notifications/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/service-form" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/post-task" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/tasker/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/task-details/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/tracking/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/checkout" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/chat/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/history" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/rate/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/favorites" options={{ presentation: 'card' }} />
            <Stack.Screen name="errands/tasker-search" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/safety" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/rate" options={{ presentation: 'card' }} />
            <Stack.Screen name="ride/bidding/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="digital-license/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="merchant/index" options={{ presentation: 'fullScreenModal' }} />
            <Stack.Screen name="merchant/order/[id]" options={{ presentation: 'card' }} />
            <Stack.Screen name="merchant/analytics" options={{ presentation: 'card' }} />
            <Stack.Screen name="creator/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="creator/upload" options={{ presentation: 'card' }} />
            <Stack.Screen name="creator/earnings" options={{ presentation: 'card' }} />
            <Stack.Screen name="creator/analytics" options={{ presentation: 'card' }} />
            <Stack.Screen name="admin/riders" options={{ presentation: 'card' }} />
            <Stack.Screen name="admin/orders" options={{ presentation: 'card' }} />
            <Stack.Screen name="eat/order-live" options={{ presentation: 'card' }} />
            <Stack.Screen name="kyc/index" options={{ presentation: 'card' }} />
            <Stack.Screen name="master-order/index" options={{ presentation: 'card' }} />
          </Stack>
        </DemoProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}

import * as Linking from 'expo-linking';

export type NotificationType =
  'order_update' | 'ride_update' | 'task_update' | 'payment' | 'promo' | 'chat' | 'system';

export interface NotificationData {
  type: NotificationType;
  id?: string;
  title?: string;
  body?: string;
  screen?: string;
  params?: Record<string, string>;
}

const NOTIFICATION_ROUTES: Record<NotificationType, string> = {
  order_update: '/eat/order-tracking/[id]',
  ride_update: '/ride/[id]',
  task_update: '/errands/task-details/[id]',
  payment: '/wallet',
  promo: '/(tabs)/feed',
  chat: '/(tabs)/chats',
  system: '/(tabs)',
};

export const NOTIFICATION_TITLES: Record<NotificationType, string> = {
  order_update: 'Order Update',
  ride_update: 'Ride Update',
  task_update: 'Task Update',
  payment: 'Payment',
  promo: 'Promotion',
  chat: 'New Message',
  system: 'System',
};

export const NOTIFICATION_ICONS: Record<NotificationType, string> = {
  order_update: 'receipt',
  ride_update: 'car',
  task_update: 'clipboard-list',
  payment: 'wallet',
  promo: 'pricetag',
  chat: 'chatbubbles',
  system: 'notifications',
};

export function getDeepLink(data: NotificationData): string {
  const baseRoute = NOTIFICATION_ROUTES[data.type] || '/(tabs)';
  if (data.id && baseRoute.includes('[id]')) {
    return baseRoute.replace('[id]', data.id);
  }
  if (
    data.id &&
    (data.type === 'order_update' || data.type === 'ride_update' || data.type === 'task_update')
  ) {
    return `${baseRoute}/${data.id}`;
  }
  if (data.screen) return data.screen;
  return baseRoute;
}

export function handleNotificationTap(data: NotificationData): void {
  const deepLink = getDeepLink(data);
  Linking.openURL(Linking.createURL(deepLink));
}

export function formatNotificationTime(timestamp: string | Date): string {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export function generateMockNotification(type: NotificationType): NotificationData {
  const templates: Record<NotificationType, NotificationData> = {
    order_update: {
      type: 'order_update',
      id: 'ORD-2001',
      title: 'Your order is on the way!',
      body: 'Chicken Inn order is out for delivery',
    },
    ride_update: {
      type: 'ride_update',
      id: 'ride-1',
      title: 'Driver arriving soon',
      body: 'Farai D. is 2 minutes away',
    },
    task_update: {
      type: 'task_update',
      id: 'task-1',
      title: 'Task accepted',
      body: 'Tinashe accepted your cleaning task',
    },
    payment: { type: 'payment', title: 'Payment processed', body: '$14.50 charged to your wallet' },
    promo: { type: 'promo', title: 'Flash Sale!', body: '50% off all orders for the next hour' },
    chat: {
      type: 'chat',
      id: 'chat-1',
      title: 'New message from Tinashe',
      body: "Hey, I'm on my way!",
    },
    system: { type: 'system', title: 'System Update', body: 'New features available in BiteSight' },
  };
  return templates[type];
}

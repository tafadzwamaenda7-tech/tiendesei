import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '../theme/colors';

type IconFamily = 'ionicons' | 'material' | 'material-community';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  family?: IconFamily;
  style?: ViewStyle;
}

export function Icon({
  name,
  size = 24,
  color = Colors.textPrimary,
  family = 'ionicons',
  style,
}: IconProps) {
  switch (family) {
    case 'material':
      return <MaterialIcons name={name as any} size={size} color={color} style={style} />;
    case 'material-community':
      return <MaterialCommunityIcons name={name as any} size={size} color={color} style={style} />;
    default:
      return <Ionicons name={name as any} size={size} color={color} style={style} />;
  }
}

interface IconCircleProps {
  iconName: string;
  iconFamily?: IconFamily;
  iconSize?: number;
  iconColor?: string;
  backgroundColor?: string;
  size?: number;
  style?: ViewStyle;
}

export function IconCircle({
  iconName,
  iconFamily = 'ionicons',
  iconSize = 20,
  iconColor = Colors.white,
  backgroundColor = Colors.primary,
  size = 44,
  style,
}: IconCircleProps) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <Icon name={iconName} size={iconSize} color={iconColor} family={iconFamily} />
    </View>
  );
}

export const ModeIcons = {
  ride: { name: 'car', family: 'ionicons' as const },
  shop: { name: 'bag-handle', family: 'ionicons' as const },
  eat: { name: 'restaurant', family: 'ionicons' as const },
  errands: { name: 'clipboard-list', family: 'material-community' as const },
  bills: { name: 'document-text', family: 'ionicons' as const },
  wallet: { name: 'wallet', family: 'ionicons' as const },
  lifeVault: { name: 'shield-checkmark', family: 'ionicons' as const },
  search: { name: 'search', family: 'ionicons' as const },
  messages: { name: 'chatbubbles', family: 'ionicons' as const },
  notifications: { name: 'notifications', family: 'ionicons' as const },
  safety: { name: 'shield', family: 'ionicons' as const },
  home: { name: 'home', family: 'ionicons' as const },
  feed: { name: 'play-circle', family: 'ionicons' as const },
  map: { name: 'map', family: 'ionicons' as const },
  orders: { name: 'receipt', family: 'ionicons' as const },
  back: { name: 'chevron-back', family: 'ionicons' as const },
  forward: { name: 'chevron-forward', family: 'ionicons' as const },
  close: { name: 'close', family: 'ionicons' as const },
  checkmarkCircle: { name: 'checkmark-circle', family: 'ionicons' as const },
  add: { name: 'add', family: 'ionicons' as const },
  remove: { name: 'remove', family: 'ionicons' as const },
  star: { name: 'star', family: 'ionicons' as const },
  starOutline: { name: 'star-outline', family: 'ionicons' as const },
  heart: { name: 'heart', family: 'ionicons' as const },
  heartOutline: { name: 'heart-outline', family: 'ionicons' as const },
  share: { name: 'share-social', family: 'ionicons' as const },
  location: { name: 'location', family: 'ionicons' as const },
  time: { name: 'time', family: 'ionicons' as const },
  call: { name: 'call', family: 'ionicons' as const },
  mail: { name: 'mail', family: 'ionicons' as const },
  lock: { name: 'lock-closed', family: 'ionicons' as const },
  unlock: { name: 'lock-open', family: 'ionicons' as const },
  camera: { name: 'camera', family: 'ionicons' as const },
  image: { name: 'image', family: 'ionicons' as const },
  microphone: { name: 'mic', family: 'ionicons' as const },
  send: { name: 'send', family: 'ionicons' as const },
  download: { name: 'download', family: 'ionicons' as const },
  trash: { name: 'trash', family: 'ionicons' as const },
  edit: { name: 'create', family: 'ionicons' as const },
  filter: { name: 'filter', family: 'ionicons' as const },
  sort: { name: 'swap-vertical', family: 'ionicons' as const },
  refresh: { name: 'refresh', family: 'ionicons' as const },
  settings: { name: 'settings', family: 'ionicons' as const },
  person: { name: 'person', family: 'ionicons' as const },
  people: { name: 'people', family: 'ionicons' as const },
  cart: { name: 'cart', family: 'ionicons' as const },
  card: { name: 'card', family: 'ionicons' as const },
  cash: { name: 'cash', family: 'ionicons' as const },
  trendingUp: { name: 'trending-up', family: 'ionicons' as const },
  trendingDown: { name: 'trending-down', family: 'ionicons' as const },
  menu: { name: 'menu', family: 'ionicons' as const },
  ellipsisVertical: { name: 'ellipsis-vertical', family: 'ionicons' as const },
  eye: { name: 'eye', family: 'ionicons' as const },
  eyeOff: { name: 'eye-off', family: 'ionicons' as const },
  flag: { name: 'flag', family: 'ionicons' as const },
  warning: { name: 'warning', family: 'ionicons' as const },
  informationCircle: { name: 'information-circle', family: 'ionicons' as const },
  alertCircle: { name: 'alert-circle', family: 'ionicons' as const },
  power: { name: 'power', family: 'ionicons' as const },
  wifi: { name: 'wifi', family: 'ionicons' as const },
  qrCode: { name: 'qr-code', family: 'ionicons' as const },
  globe: { name: 'globe', family: 'ionicons' as const },
  link: { name: 'link', family: 'ionicons' as const },
  repeat: { name: 'repeat', family: 'ionicons' as const },
  compass: { name: 'compass', family: 'ionicons' as const },
  navigate: { name: 'navigate', family: 'ionicons' as const },
  swap: { name: 'swap-horizontal', family: 'ionicons' as const },
  calendar: { name: 'calendar', family: 'ionicons' as const },
  thermometer: { name: 'thermometer', family: 'ionicons' as const },
  speedometer: { name: 'speedometer', family: 'ionicons' as const },
  book: { name: 'book', family: 'ionicons' as const },
  folder: { name: 'folder', family: 'ionicons' as const },
  cloudUpload: { name: 'cloud-upload', family: 'ionicons' as const },
  cloudDownload: { name: 'cloud-download', family: 'ionicons' as const },
  document: { name: 'document', family: 'ionicons' as const },
  pulse: { name: 'pulse', family: 'ionicons' as const },
  play: { name: 'play', family: 'ionicons' as const },
  pause: { name: 'pause', family: 'ionicons' as const },
  stop: { name: 'stop', family: 'ionicons' as const },
  checkmark: { name: 'checkmark', family: 'ionicons' as const },
  chevronDown: { name: 'chevron-down', family: 'ionicons' as const },
  chevronUp: { name: 'chevron-up', family: 'ionicons' as const },
  arrowBack: { name: 'arrow-back', family: 'ionicons' as const },
  arrowForward: { name: 'arrow-forward', family: 'ionicons' as const },
  shieldCheckmark: { name: 'shield-checkmark', family: 'ionicons' as const },
  flash: { name: 'flash', family: 'ionicons' as const },
  ribbon: { name: 'ribbon', family: 'ionicons' as const },
  airplane: { name: 'airplane', family: 'ionicons' as const },
  bike: { name: 'bicycle', family: 'material-community' as const },
  bus: { name: 'bus', family: 'material-community' as const },
  truck: { name: 'truck', family: 'material-community' as const },
  motorcycle: { name: 'motorbike', family: 'material-community' as const },
  pizza: { name: 'pizza', family: 'material-community' as const },
  coffee: { name: 'coffee', family: 'ionicons' as const },
  gift: { name: 'gift', family: 'ionicons' as const },
  medal: { name: 'medal', family: 'material-community' as const },
  accountGroup: { name: 'account-group', family: 'material-community' as const },
  bank: { name: 'bank', family: 'material-community' as const },
  receipt: { name: 'receipt', family: 'material-community' as const },
  mapMarker: { name: 'map-marker', family: 'material-community' as const },
  clockOutline: { name: 'clock-outline', family: 'material-community' as const },
  phone: { name: 'phone', family: 'material-community' as const },
  email: { name: 'email', family: 'material-community' as const },
  account: { name: 'account', family: 'material-community' as const },
  cartCheck: { name: 'cart-check', family: 'material-community' as const },
  creditCard: { name: 'credit-card', family: 'material-community' as const },
  cashRegister: { name: 'cash-register', family: 'material-community' as const },
  store: { name: 'store', family: 'material-community' as const },
  truckDelivery: { name: 'truck-delivery', family: 'material-community' as const },
  broom: { name: 'broom', family: 'material-community' as const },
  toolbox: { name: 'toolbox', family: 'material-community' as const },
  shopping: { name: 'shopping', family: 'material-community' as const },
  accountTie: { name: 'account-tie', family: 'material-community' as const },
  shieldKey: { name: 'shield-key', family: 'material-community' as const },
  fileDocument: { name: 'file-document', family: 'material-community' as const },
  cog: { name: 'cog', family: 'material-community' as const },
  dashboard: { name: 'view-dashboard', family: 'material-community' as const },
  chartLine: { name: 'chart-line', family: 'material-community' as const },
  chartBar: { name: 'chart-bar', family: 'material-community' as const },
  accountMultiple: { name: 'account-multiple', family: 'material-community' as const },
  fileAlert: { name: 'file-alert', family: 'material-community' as const },
  checkAll: { name: 'check-all', family: 'material-community' as const },
  alertRhombus: { name: 'alert-rhombus', family: 'material-community' as const },
  messageAlert: { name: 'message-alert', family: 'material-community' as const },
  accountSearch: { name: 'account-search', family: 'material-community' as const },
};

export default Icon;

let Haptics: any;
try {
  Haptics = require('expo-haptics');
} catch {
  Haptics = null;
}

export const haptics = {
  impact: (style: 'light' | 'medium' | 'heavy' = 'light') => {
    try {
      if (!Haptics) return;
      if (style === 'light') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      else if (style === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } catch {}
  },
  notification: (type: 'success' | 'warning' | 'error' = 'success') => {
    try {
      if (!Haptics) return;
      if (type === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else if (type === 'warning')
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch {}
  },
  selection: () => {
    try {
      if (!Haptics) return;
      Haptics.selectionAsync();
    } catch {}
  },
};

export const HapticFeedback = haptics;

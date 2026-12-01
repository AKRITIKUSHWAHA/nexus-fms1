import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import { staffApi } from '../api/staffApi';

// Lazy load expo-notifications only in standalone builds (not Expo Go)
const getNotifications = () => {
  if (isRunningInExpoGo()) return null;
  try {
    return require('expo-notifications');
  } catch {
    return null;
  }
};

// Configure how notifications appear when app is in the foreground (only in standalone builds)
const Notifications = getNotifications();
if (Notifications) {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } catch (err: any) {
    console.warn('[PushNotificationService] setNotificationHandler error:', err.message);
  }
}

/**
 * Request notification permissions and register Expo push token with Nexus backend
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  // Remote push notifications are not supported in Expo Go on Android since SDK 53
  if (isRunningInExpoGo()) {
    console.log('[PushNotificationService] Running in Expo Go: Remote push notifications skipped (available in standalone APK)');
    return null;
  }

  const Notifications = getNotifications();
  if (!Notifications) return null;

  let token: string | null = null;

  try {
    // 1. Configure Android Notification Channel for High Priority Heads-up Banners
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('nexus-alerts', {
        name: 'Nexus Job Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#00204a',
        sound: 'default',
        enableVibrate: true,
        showBadge: true,
      });
    }

    // 2. Push notifications require a physical device or Expo Client on device
    if (!Device.isDevice) {
      console.log('[PushNotificationService] Push notifications require a physical device');
      return null;
    }

    // 3. Check existing permissions or request new ones
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('[PushNotificationService] Push notification permission not granted');
      return null;
    }

    // 4. Retrieve Expo Push Token
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ||
      Constants?.easConfig?.projectId ||
      '5661d356-0bdd-40e8-9d19-756c6a7b49b1';

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });
    token = tokenData.data;

    // 5. Send push token to backend
    if (token) {
      await staffApi.savePushToken(token);
      console.log('[PushNotificationService] Successfully registered push token with backend:', token);
    }
  } catch (error: any) {
    console.warn('[PushNotificationService] Error registering push notifications:', error.message);
  }

  return token;
}

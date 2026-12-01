import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { isRunningInExpoGo } from 'expo';
import { notificationApi } from '../api/notificationApi';
import { useAuth } from './AuthContext';
import { registerForPushNotificationsAsync } from '../services/pushNotificationService';
import { navigate } from '../navigation/navigationRef';

// Lazy load expo-notifications only in standalone builds (never in Expo Go)
const getNotifications = () => {
  if (isRunningInExpoGo()) return null;
  try {
    return require('expo-notifications');
  } catch {
    return null;
  }
};

interface NotificationContextType {
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType>({
  unreadCount: 0,
  refreshUnreadCount: async () => {},
});

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const refreshUnreadCount = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await notificationApi.getNotifications();
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // Ignore background notification fetch errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshUnreadCount();
      // Polling refresh every 60 seconds (works everywhere including Expo Go)
      const interval = setInterval(refreshUnreadCount, 60000);

      let responseSubscription: any = null;

      // Remote push listeners and registration only run in standalone builds (not Expo Go)
      if (!isRunningInExpoGo()) {
        const Notifications = getNotifications();

        // Register device push token with Nexus backend
        registerForPushNotificationsAsync().catch(err => {
          console.warn('[NotificationContext] Push registration error:', err.message);
        });

        if (Notifications) {
          // Handle user tapping on a notification banner (Foreground / Background)
          try {
            responseSubscription = Notifications.addNotificationResponseReceivedListener((response: any) => {
              try {
                const data = response.notification.request.content.data;
                if (data && data.jobId) {
                  navigate('JobDetail', { jobId: Number(data.jobId) });
                }
              } catch (navErr) {
                console.warn('[NotificationContext] Notification tap navigation error:', navErr);
              }
            });
          } catch {}

          // Handle cold start: App opened from completely closed state by tapping a notification
          try {
            Notifications.getLastNotificationResponseAsync().then((response: any) => {
              if (response) {
                const data = response.notification.request.content.data;
                if (data && data.jobId) {
                  // Short delay to allow navigation container to mount
                  setTimeout(() => {
                    navigate('JobDetail', { jobId: Number(data.jobId) });
                  }, 500);
                }
              }
            }).catch(() => {});
          } catch {}
        }
      }

      return () => {
        clearInterval(interval);
        if (responseSubscription) {
          responseSubscription.remove();
        }
      };
    } else {
      setUnreadCount(0);
    }
  }, [isAuthenticated, refreshUnreadCount]);

  return (
    <NotificationContext.Provider value={{ unreadCount, refreshUnreadCount }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);

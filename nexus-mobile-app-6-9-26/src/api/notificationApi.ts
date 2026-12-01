import { apiClient } from './apiClient';
import { NotificationItem, ApiResponse } from '../types';

export const notificationApi = {
  /**
   * Get all user notifications
   */
  async getNotifications(): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
    try {
      const res = await apiClient.get<any>('/notifications');
      
      const rawList = res.data?.data || [];
      console.log('[notificationApi] getNotifications raw length:', rawList.length);
      if (rawList.length > 0) {
        console.log('[notificationApi] getNotifications first item raw:', JSON.stringify(rawList[0]));
      }

      // Normalize keys to support both camelCase (isRead, createdAt, type) and snake_case (is_read, created_at, notification_type)
      const list: NotificationItem[] = rawList.map((item: any) => ({
        id: item.id,
        user_id: item.userId || item.user_id,
        notification_type: item.type || item.notification_type,
        title: item.title,
        message: item.message,
        related_entity_type: item.relatedEntityType || item.related_entity_type,
        related_entity_id: item.relatedEntityId || item.related_entity_id,
        action_url: item.actionUrl || item.action_url,
        is_read: item.isRead !== undefined ? (item.isRead === true || item.isRead === 1 ? 1 : 0) : (item.is_read === true || item.is_read === 1 ? 1 : 0),
        created_at: item.createdAt || item.created_at,
        read_at: item.readAt || item.read_at,
      }));

      // Get count from backend or fallback to unread count in filtered list
      const backendUnreadCount = res.data?.unreadCount;
      const calculatedUnread = list.filter((n: NotificationItem) => !n.is_read).length;
      const unread = backendUnreadCount !== undefined ? backendUnreadCount : calculatedUnread;

      console.log('[notificationApi] normalized list length:', list.length, 'unreadCount:', unread);

      return {
        notifications: list,
        unreadCount: unread,
      };
    } catch (err: any) {
      console.error('[notificationApi] getNotifications error:', err.message);
      throw err;
    }
  },

  /**
   * Mark single notification as read
   */
  async markAsRead(id: number): Promise<void> {
    await apiClient.put(`/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(): Promise<void> {
    await apiClient.put('/notifications/read-all');
  },
};

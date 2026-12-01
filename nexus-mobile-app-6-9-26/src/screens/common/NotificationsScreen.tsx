import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Bell, Check, CheckCheck, Clock, Info } from 'lucide-react-native';
import { notificationApi } from '../../api/notificationApi';
import { NotificationItem } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, EmptyState, ErrorView } from '../../components/common';
import { formatDate } from '../../utils/formatters';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigation } from '@react-navigation/native';

export const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const canGoBack = navigation.canGoBack();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { refreshUnreadCount } = useNotifications();

  const loadNotifications = useCallback(async () => {
    setError(null);
    try {
      const res = await notificationApi.getNotifications();
      setNotifications(res.notifications || []);
      refreshUnreadCount();
    } catch (err: any) {
      setError(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [refreshUnreadCount]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const onRefresh = () => {
    setRefreshing(true);
    loadNotifications();
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
      refreshUnreadCount();
    } catch (e) {
      console.warn('Mark all read error:', e);
    }
  };

  const handleMarkItemRead = async (item: NotificationItem) => {
    if (item.is_read) return;
    try {
      await notificationApi.markAsRead(item.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === item.id ? { ...n, is_read: 1 } : n))
      );
      refreshUnreadCount();
    } catch (e) {
      console.warn('Mark item read error:', e);
    }
  };

  const handleItemPress = async (item: NotificationItem) => {
    if (!item.is_read) {
      handleMarkItemRead(item);
    }
    if (item.related_entity_id) {
      try {
        navigation.navigate('JobDetail', { jobId: Number(item.related_entity_id) });
      } catch (navErr) {
        console.warn('Navigation error from notification item:', navErr);
      }
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <View style={styles.container}>
      <Header
        title="Notifications"
        subtitle={`${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}`}
        showBack={canGoBack}
        onBack={() => navigation.goBack()}
        rightAction={
          unreadCount > 0 ? (
            <TouchableOpacity
              style={styles.markAllBtn}
              onPress={handleMarkAllRead}
              activeOpacity={0.7}
            >
              <CheckCheck size={14} color={colors.textInverted} />
              <Text style={styles.markAllBtnText}>Read All</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <View style={styles.content}>
        {error ? (
          <ErrorView message={error} onRetry={loadNotifications} />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => {
              const isUnread = !item.is_read;
              return (
                <TouchableOpacity
                  style={[styles.card, isUnread && styles.cardUnread]}
                  onPress={() => handleItemPress(item)}
                  activeOpacity={0.8}
                >
                  <View style={styles.iconCol}>
                    <View
                      style={[
                        styles.iconBadge,
                        isUnread ? styles.iconBadgeUnread : styles.iconBadgeRead,
                      ]}
                    >
                      <Bell
                        size={16}
                        color={isUnread ? colors.textInverted : colors.textMuted}
                      />
                    </View>
                  </View>

                  <View style={styles.textCol}>
                    <View style={styles.headerRow}>
                      <Text style={[styles.title, isUnread && styles.titleUnread]} numberOfLines={1}>
                        {item.title}
                      </Text>
                      {isUnread && <View style={styles.unreadDot} />}
                    </View>

                    <Text style={styles.message}>{item.message}</Text>

                    <View style={styles.dateRow}>
                      <Clock size={11} color={colors.textMuted} />
                      <Text style={styles.dateText}>{formatDate(item.created_at)}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              <EmptyState
                title="No Notifications"
                message="You have no notifications or alerts at this time."
                actionTitle="Refresh"
                onAction={loadNotifications}
              />
            }
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: spacing.borderRadius.sm,
    gap: 4,
  },
  markAllBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  content: {
    flex: 1,
    paddingTop: spacing.md,
  },
  listContainer: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xxl,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    ...spacing.shadows.sm,
  },
  cardUnread: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
  },
  iconCol: {
    marginRight: spacing.md,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: spacing.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeUnread: {
    backgroundColor: colors.primary,
  },
  iconBadgeRead: {
    backgroundColor: colors.surfaceHighlight,
  },
  textCol: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  title: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textPrimary,
    flex: 1,
  },
  titleUnread: {
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: spacing.borderRadius.full,
    backgroundColor: colors.accent,
    marginLeft: spacing.xs,
  },
  message: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: spacing.xs,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 10,
    color: colors.textMuted,
  },
});

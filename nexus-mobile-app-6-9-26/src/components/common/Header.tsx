import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowLeft, Bell, Menu, User as UserIcon } from 'lucide-react-native';
import { colors, typography, spacing } from '../../theme';
import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  showNotificationBell?: boolean;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  showMenuToggle?: boolean;
  onMenuTogglePress?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  rightAction,
  showNotificationBell = false,
  onNotificationPress,
  onProfilePress,
  showMenuToggle = false,
  onMenuTogglePress,
}) => {
  const insets = useSafeAreaInsets();
  const { unreadCount } = useNotifications();
  const { user } = useAuth();

  // Detail/Action screens are rendered with a compact single-row design
  const isCompact = showBack;

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
      {isCompact ? (
        // COMPACT LAYOUT (For detail pages)
        <View style={styles.row}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
          >
            <ArrowLeft size={22} color={colors.textInverted} />
          </TouchableOpacity>

          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle && (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>

          <View style={styles.rightContainer}>
            {rightAction}

            {showNotificationBell && (
              <TouchableOpacity
                style={styles.iconButton}
                onPress={onNotificationPress}
                activeOpacity={0.7}
              >
                <Bell size={20} color={colors.textInverted} />
                {unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            )}

            {onProfilePress && (
              <TouchableOpacity
                style={styles.profileButton}
                onPress={onProfilePress}
                activeOpacity={0.7}
              >
                <Text style={styles.profileAvatarText}>
                  {user?.full_name?.charAt(0) || user?.name?.charAt(0) || 'N'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : (
        // BRANDED TWO-ROW LAYOUT (For main landing pages)
        <View>
          {/* Top Brand Row */}
          <View style={styles.topRow}>
            <View style={styles.leftSection}>
              {showMenuToggle && (
                <TouchableOpacity
                  style={styles.menuButton}
                  onPress={onMenuTogglePress}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  activeOpacity={0.7}
                >
                  <Menu size={24} color={colors.textInverted} />
                </TouchableOpacity>
              )}

              {/* NEXUS Brand Logo (matching Web sidebar logo) */}
              <View style={styles.logoRow}>
                <View style={styles.logoBox}>
                  <Text style={styles.logoText}>NEXUS</Text>
                </View>
                <View style={styles.logoTextContainer}>
                  <Text style={styles.logoTitle}>Nexus FMS</Text>
                </View>
              </View>
            </View>

            {/* Top Right Actions */}
            <View style={styles.rightContainer}>
              {rightAction}

              {showNotificationBell && (
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={onNotificationPress}
                  activeOpacity={0.7}
                >
                  <Bell size={20} color={colors.textInverted} />
                  {unreadCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              )}

              {onProfilePress && (
                <TouchableOpacity
                  style={styles.profileButton}
                  onPress={onProfilePress}
                  activeOpacity={0.7}
                >
                  <Text style={styles.profileAvatarText}>
                    {user?.full_name?.charAt(0) || user?.name?.charAt(0) || 'N'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Bottom Screen Title Row */}
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {subtitle && (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.md,
    borderBottomLeftRadius: spacing.borderRadius.lg,
    borderBottomRightRadius: spacing.borderRadius.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  menuButton: {
    marginRight: 2,
    padding: 2,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoBox: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  logoText: {
    color: '#00204a',
    fontWeight: '900',
    fontSize: 7.5,
    letterSpacing: -0.4,
  },
  logoTextContainer: {
    justifyContent: 'center',
  },
  logoTitle: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: -0.2,
  },
  titleRow: {
    marginTop: spacing.sm,
    paddingLeft: 2,
  },
  backButton: {
    marginRight: spacing.md,
    padding: spacing.xs,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  subtitle: {
    fontSize: typography.sizes.xs,
    color: colors.accentLight,
    marginTop: 2,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconButton: {
    padding: spacing.sm,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: colors.danger,
    borderRadius: spacing.borderRadius.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  profileButton: {
    width: 32,
    height: 32,
    borderRadius: spacing.borderRadius.full,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  profileAvatarText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
});


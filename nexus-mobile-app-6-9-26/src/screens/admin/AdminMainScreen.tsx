import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Alert,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  LayoutDashboard,
  Kanban,
  Clock,
  Calendar,
  Link2,
  Camera,
  Boxes,
  Users,
  Building,
  User,
  LogOut,
  X,
} from 'lucide-react-native';
import { colors, typography, spacing } from '../../theme';
import { useAuth } from '../../context/AuthContext';

// Import Admin screens
import { AdminDashboardScreen } from './AdminDashboardScreen';
import { PipelineScreen } from './PipelineScreen';
import { OfficeBookingsScreen } from '../office/OfficeBookingsScreen';
import { DispatchCalendarScreen } from '../office/DispatchCalendarScreen';
import { BookingLinksScreen } from '../office/BookingLinksScreen';
import { QuoteRequestsScreen } from '../office/QuoteRequestsScreen';
import { WarehouseInventoryScreen } from './WarehouseInventoryScreen';
import { StaffDirectoryScreen } from './StaffDirectoryScreen';
import { TenantDirectoryScreen } from './TenantDirectoryScreen';
import { ProfileScreen } from '../common/ProfileScreen';

const DRAWER_WIDTH = 280;

type TabType =
  | 'Dashboard'
  | 'Pipeline'
  | 'Bookings'
  | 'Calendar'
  | 'BookingLinks'
  | 'QuoteRequests'
  | 'Inventory'
  | 'Staff'
  | 'Tenants'
  | 'Profile';

export const AdminMainScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('Dashboard');
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);

  // Animated values for slide-in drawer
  const animTranslateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const animOpacity = useRef(new Animated.Value(0)).current;

  const openDrawer = () => {
    setIsDrawerVisible(true);
    Animated.parallel([
      Animated.timing(animTranslateX, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(animOpacity, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeDrawer = (callback?: () => void) => {
    Animated.parallel([
      Animated.timing(animTranslateX, {
        toValue: -DRAWER_WIDTH,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(animOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsDrawerVisible(false);
      if (callback) callback();
    });
  };

  const handleSelectTab = (tab: TabType) => {
    closeDrawer(() => {
      setActiveTab(tab);
    });
  };

  const handleSignOut = () => {
    closeDrawer(() => {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]);
    });
  };

  const handleNotificationPress = () => {
    navigation.navigate('Notifications');
  };

  const renderScreen = () => {
    const props = {
      onMenuPress: openDrawer,
      onNotificationPress: handleNotificationPress,
      onProfilePress: () => setActiveTab('Profile'),
    };

    switch (activeTab) {
      case 'Dashboard':
        return <AdminDashboardScreen {...props} />;
      case 'Pipeline':
        return <PipelineScreen {...props} />;
      case 'Bookings':
        return <OfficeBookingsScreen {...props} />;
      case 'Calendar':
        return <DispatchCalendarScreen {...props} />;
      case 'BookingLinks':
        return <BookingLinksScreen {...props} />;
      case 'QuoteRequests':
        return <QuoteRequestsScreen {...props} />;
      case 'Inventory':
        return <WarehouseInventoryScreen {...props} />;
      case 'Staff':
        return <StaffDirectoryScreen {...props} />;
      case 'Tenants':
        return <TenantDirectoryScreen {...props} />;
      case 'Profile':
        return <ProfileScreen {...props} />;
      default:
        return <AdminDashboardScreen {...props} />;
    }
  };

  const menuItems = [
    { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'Pipeline', label: 'Workflow Pipeline', icon: Kanban },
    { id: 'Bookings', label: 'Bookings', icon: Clock },
    { id: 'Calendar', label: 'Dispatch Calendar', icon: Calendar },
    { id: 'BookingLinks', label: 'Booking Links', icon: Link2 },
    { id: 'QuoteRequests', label: 'Quote Photo Requests', icon: Camera },
    { id: 'Inventory', label: 'Warehouse Inventory', icon: Boxes },
    { id: 'Staff', label: 'Staff Directory', icon: Users },
    { id: 'Tenants', label: 'Resident Directory', icon: Building },
    { id: 'Profile', label: 'My Profile', icon: User },
  ] as const;

  return (
    <View style={styles.container}>
      {/* Active Screen Content */}
      <View style={styles.screenContainer}>{renderScreen()}</View>

      {/* Drawer Overlay */}
      {isDrawerVisible && (
        <View style={StyleSheet.absoluteFill}>
          {/* Backdrop */}
          <TouchableWithoutFeedback onPress={() => closeDrawer()}>
            <Animated.View
              style={[
                styles.backdrop,
                {
                  opacity: animOpacity.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 0.5],
                  }),
                },
              ]}
            />
          </TouchableWithoutFeedback>

          {/* Drawer Body */}
          <Animated.View
            style={[
              styles.drawerBody,
              {
                paddingTop: insets.top + spacing.md,
                paddingBottom: insets.bottom + spacing.md,
                transform: [{ translateX: animTranslateX }],
              },
            ]}
          >
            {/* Drawer Brand Header */}
            <View style={styles.drawerHeader}>
              <View style={styles.logoRow}>
                <View style={styles.logoBox}>
                  <Text style={styles.logoText}>NEXUS</Text>
                </View>
                <View style={styles.logoTextContainer}>
                  <Text style={styles.logoTitle}>Nexus FMS</Text>
                  <Text style={styles.logoSubtitle}>Facility Management System</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => closeDrawer()}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color="rgba(255, 255, 255, 0.6)" />
              </TouchableOpacity>
            </View>

            {/* Drawer Navigation Links */}
            <ScrollView
              style={styles.drawerNavScrollView}
              contentContainerStyle={styles.drawerNav}
              showsVerticalScrollIndicator={false}
            >
              {menuItems.map((item) => {
                const isActive = activeTab === item.id;
                const IconComponent = item.icon;

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.navItem, isActive && styles.navItemActive]}
                    onPress={() => handleSelectTab(item.id)}
                    activeOpacity={0.8}
                  >
                    <IconComponent
                      size={20}
                      color={isActive ? colors.primary : 'rgba(224, 242, 254, 0.7)'}
                      style={styles.navIcon}
                    />
                    <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Drawer Footer User Profile & Logout */}
            <View style={styles.drawerFooter}>
              <View style={styles.userInfoRow}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>
                    {user?.full_name?.charAt(0) || user?.name?.charAt(0) || 'A'}
                  </Text>
                </View>
                <View style={styles.userInfoText}>
                  <Text style={styles.userFullName} numberOfLines={1}>
                    {user?.full_name || user?.name || 'Administrator'}
                  </Text>
                  <Text style={styles.userRole} numberOfLines={1}>
                    System Admin
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.logoutBtn}
                onPress={handleSignOut}
                activeOpacity={0.8}
              >
                <LogOut size={18} color="#ef4444" style={{ marginRight: 10 }} />
                <Text style={styles.logoutBtnText}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  screenContainer: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
  },
  drawerBody: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#00204a',
    borderRightWidth: 1,
    borderRightColor: '#001533',
    justifyContent: 'space-between',
    ...spacing.shadows.lg,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  logoBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  logoText: {
    color: '#00204a',
    fontWeight: '900',
    fontSize: 9,
    letterSpacing: -0.5,
  },
  logoTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  logoTitle: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: -0.2,
  },
  logoSubtitle: {
    color: 'rgba(224, 242, 254, 0.5)',
    fontSize: 8,
    fontWeight: '600',
    marginTop: 1,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  drawerNavScrollView: {
    flex: 1,
  },
  drawerNav: {
    paddingTop: spacing.base,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.base,
    gap: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: 12,
    borderRadius: 12,
  },
  navItemActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  navIcon: {
    marginRight: 12,
  },
  navLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(241, 245, 249, 0.9)',
  },
  navLabelActive: {
    color: '#00204a',
    fontWeight: '900',
  },
  drawerFooter: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  userAvatarText: {
    color: '#ffffff',
    fontWeight: '900',
    fontSize: 14,
  },
  userInfoText: {
    flex: 1,
  },
  userFullName: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13,
  },
  userRole: {
    color: 'rgba(224, 242, 254, 0.5)',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: spacing.base,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  logoutBtnText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '800',
  },
});

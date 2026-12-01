import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  Switch,
  ActivityIndicator,
  Image,
} from 'react-native';
import { 
  User, 
  Mail, 
  Shield, 
  LogOut, 
  Clock, 
  PhoneCall, 
  Award, 
  Bell, 
  Phone,
  ShieldCheck,
  Building2,
  Sliders,
  CheckCircle2,
  ExternalLink,
  Layers,
  Sparkles,
} from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, typography, spacing } from '../../theme';
import { Header, Button } from '../../components/common';
import { staffApi } from '../../api/staffApi';
import { settingsApi, SystemSettings } from '../../api/settingsApi';
import { API_BASE_URL } from '../../api/apiClient';
import { StaffProfile } from '../../types';

const getMediaUrl = (path?: string | null) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const baseUrl = API_BASE_URL.replace('/api/v1', '');
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

interface ProfileScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const { user, logout } = useAuth();
  const [staffProfile, setStaffProfile] = useState<StaffProfile | null>(null);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [smsAlertsEnabled, setSmsAlertsEnabled] = useState(true);

  const roleUpper = (user?.role || '').toUpperCase();
  const isOfficeAdmin = roleUpper.includes('ADMIN');
  const isOfficeTeam = roleUpper.includes('TEAM') || roleUpper.includes('OFFICE_TEAM');
  const isTechnician = roleUpper.includes('STAFF') || roleUpper.includes('TECHNICIAN') || roleUpper.includes('MAINTENANCE');

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        setLoading(true);
        const [staffList, sysSettings] = await Promise.all([
          staffApi.getStaff().catch(() => []),
          settingsApi.getSettings().catch(() => null),
        ]);

        setSettings(sysSettings);

        // Find current logged in staff if technician or fallback
        const found = staffList.find(
          (s) =>
            s.email.toLowerCase() === (user?.email || '').toLowerCase() ||
            s.name.toLowerCase() === (user?.full_name || user?.name || '').toLowerCase()
        ) || (isTechnician ? staffList[0] : null);

        setStaffProfile(found || null);
      } catch (err) {
        console.warn('Failed to load profile details:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [user]);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of Nexus FMS?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`).catch(() => {
      Alert.alert('Call Error', 'Phone call dialer could not be launched.');
    });
  };

  // Safe working days parsing
  let workingDaysArray = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  if (staffProfile?.workingDays) {
    try {
      const parsed = typeof staffProfile.workingDays === 'string'
        ? JSON.parse(staffProfile.workingDays)
        : staffProfile.workingDays;
      if (Array.isArray(parsed)) workingDaysArray = parsed;
    } catch {
      workingDaysArray = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    }
  }

  const displayName = isOfficeTeam
    ? (user?.full_name || user?.name || 'Office Team')
    : isOfficeAdmin
    ? (user?.full_name || user?.name || 'Office Admin')
    : (staffProfile?.name || user?.full_name || user?.name || 'Mstaff');

  const displayEmail = isOfficeTeam
    ? (user?.email || 'office@nexusfms.com')
    : isOfficeAdmin
    ? (user?.email || 'admin@nexusfms.com')
    : (staffProfile?.email || user?.email || 'mstaff@gmail.com');

  const displayPhone = isOfficeTeam
    ? (settings?.supportPhone || '0121 769 1767')
    : isOfficeAdmin
    ? (settings?.supportPhone || '0121 769 1767')
    : (staffProfile?.phone || user?.phone || '9632580741');

  const avatarUrl = staffProfile?.avatarUrl || (user as any)?.avatar_url;

  return (
    <View style={styles.container}>
      <Header
        title="My Profile"
        subtitle="Account Settings & Session"
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* User Profile Header Card */}
        <View style={styles.card}>
          <View style={styles.avatarRow}>
            <View style={[styles.avatar, { overflow: 'hidden' }]}>
              {avatarUrl ? (
                <Image source={{ uri: getMediaUrl(avatarUrl) }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.avatarText}>
                  {displayName.charAt(0) || 'U'}
                </Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{displayName}</Text>
              <Text style={styles.userEmail}>{displayEmail}</Text>
              {isTechnician && (
                <Text style={styles.technicianSubtitle}>
                  {staffProfile?.role || 'Maintenance Technician'} • Technician Profile
                </Text>
              )}
            </View>
          </View>

          <View style={styles.roleRow}>
            <Shield size={14} color={colors.primary} />
            <Text style={styles.roleText}>
              {isOfficeAdmin
                ? 'Role: OFFICE_ADMIN'
                : isOfficeTeam
                ? 'Role: OFFICE_TEAM'
                : 'Role: MAINTENANCE_STAFF'}
            </Text>
            {isTechnician && (
              <View style={styles.activeShiftBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.activeShiftText}>Active Shift Roster</Text>
              </View>
            )}
          </View>
        </View>

        {loading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.loaderText}>Loading account details...</Text>
          </View>
        ) : isOfficeAdmin ? (
          /* =========================================================================
             1. OFFICE ADMIN VIEW (Matching 1st SS Web System Settings & Preferences)
             ========================================================================= */
          <View>
            {/* Company Profile & Branding Card */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <Building2 size={16} color="#0284c7" style={styles.cardHeaderIcon} /> Company Profile & Branding
              </Text>
              <Text style={styles.cardSubheading}>
                Identity shown on resident SMS and Email portal invitations
              </Text>

              <View style={styles.settingsGrid}>
                <View style={styles.settingField}>
                  <Text style={styles.settingLabel}>Company Name</Text>
                  <View style={styles.settingInputBox}>
                    <Text style={styles.settingInputValue}>{settings?.companyName || 'Nexus FMS Ltd.'}</Text>
                  </View>
                </View>

                <View style={styles.settingField}>
                  <Text style={styles.settingLabel}>System Tagline</Text>
                  <View style={styles.settingInputBox}>
                    <Text style={styles.settingInputValue}>{settings?.tagline || 'Facility Management System • nexusfms.com'}</Text>
                  </View>
                </View>

                <View style={styles.settingField}>
                  <Text style={styles.settingLabel}>Support Helpline Phone</Text>
                  <View style={styles.settingInputBox}>
                    <Phone size={13} color={colors.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.settingInputValue}>{settings?.supportPhone || '0121 769 1767'}</Text>
                  </View>
                </View>

                <View style={styles.settingField}>
                  <Text style={styles.settingLabel}>Support Contact Email</Text>
                  <View style={styles.settingInputBox}>
                    <Mail size={13} color={colors.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.settingInputValue}>{settings?.supportEmail || 'info@nexusfms.com'}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Resident Booking Rules & Shift Defaults Card */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <Clock size={16} color="#eab308" style={styles.cardHeaderIcon} /> Resident Booking Rules & Shift Defaults
              </Text>
              <Text style={styles.cardSubheading}>Slot calculation defaults and link expiration policies</Text>

              <View style={styles.rowTwoCol}>
                <View style={[styles.settingField, { flex: 1 }]}>
                  <Text style={styles.settingLabel}>Default Job Duration</Text>
                  <View style={styles.settingInputBox}>
                    <Text style={styles.settingInputValue}>{settings?.defaultDuration || '1.5'} Hours (Recommended)</Text>
                  </View>
                </View>

                <View style={[styles.settingField, { flex: 1 }]}>
                  <Text style={styles.settingLabel}>Booking Link Expiry</Text>
                  <View style={styles.settingInputBox}>
                    <Text style={styles.settingInputValue}>{settings?.autoExpiryDays || '7'} Days (Default Standard)</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Nexus FMS System Status Card */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <ShieldCheck size={16} color="#059669" style={styles.cardHeaderIcon} /> Nexus FMS System Status
              </Text>

              <View style={styles.statusRowItem}>
                <Text style={styles.statusLabel}>Technicians Active</Text>
                <View style={styles.statusBadgeGreen}>
                  <Text style={styles.statusBadgeGreenText}>2 Staff Members</Text>
                </View>
              </View>

              <View style={styles.statusRowItem}>
                <Text style={styles.statusLabel}>Daily Job Target</Text>
                <Text style={styles.statusValueBold}>~6 Jobs / Day</Text>
              </View>

              <View style={styles.statusRowItem}>
                <Text style={styles.statusLabel}>Asana Pipeline Sync</Text>
                <View style={styles.statusBadgeOrange}>
                  <Text style={styles.statusBadgeOrangeText}>1 Active Columns</Text>
                </View>
              </View>

              <View style={styles.statusRowItem}>
                <Text style={styles.statusLabel}>Token Security</Text>
                <Text style={styles.statusValueBold}>Crypto UUID Active</Text>
              </View>
            </View>

            {/* Live Resident Card Preview */}
            <View style={[styles.card, { backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }]}>
              <View style={styles.previewHeader}>
                <Sparkles size={14} color="#0284c7" />
                <Text style={styles.previewTitle}>Live Resident Card Preview</Text>
              </View>
              <View style={styles.previewBox}>
                <View style={styles.previewLogo}>
                  <Text style={styles.previewLogoText}>N</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.previewCompanyName}>{settings?.companyName || 'Nexus FMS Ltd.'}</Text>
                  <Text style={styles.previewTagline}>{settings?.tagline || 'Facility Management System • nexusfms.com'}</Text>
                  <Text style={styles.previewContact}>📞 Support: {settings?.supportPhone || '0121 769 1767'}</Text>
                  <Text style={styles.previewContact}>✉️ Email: {settings?.supportEmail || 'info@nexusfms.com'}</Text>
                </View>
              </View>
            </View>
          </View>
        ) : isOfficeTeam ? (
          /* =========================================================================
             2. OFFICE TEAM VIEW (Matching 2nd SS Web / 4th SS Mobile App)
             ========================================================================= */
          <View>
            {/* Property Office Directory & Helpline */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <PhoneCall size={16} color="#10b981" style={styles.cardHeaderIcon} /> Property Office Directory
              </Text>

              <View style={styles.directoryItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.directoryItemTitle}>Emergency Dispatch Desk</Text>
                  <Text style={styles.directoryItemDesc}>24/7 Urgent Repair Helpline</Text>
                </View>
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCall(settings?.supportPhone || '01217691767')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.callButtonText}>Call Office</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.directoryItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.directoryItemTitle}>Property Manager Desk</Text>
                  <Text style={styles.directoryItemDesc}>Office Admin Desk</Text>
                </View>
                <TouchableOpacity
                  style={[styles.callButton, { backgroundColor: '#475569' }]}
                  onPress={() => handleCall(settings?.supportPhone || '01217691767')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.callButtonText}>Call Admin</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.contactDetailsWrapper}>
                <View style={styles.contactRow}>
                  <Phone size={13} color={colors.textSecondary} />
                  <Text style={styles.contactText}>
                    Direct Phone Number: {settings?.supportPhone || '0121 769 1767'}
                  </Text>
                </View>

                <View style={styles.contactRow}>
                  <Mail size={13} color={colors.textSecondary} />
                  <Text style={styles.contactText}>
                    Email Address: {user?.email || 'office@nexusfms.com'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Office Operations Overview */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <Clock size={16} color="#0284c7" style={styles.cardHeaderIcon} /> Office Operations & Shifts
              </Text>

              <View style={styles.listItem}>
                <Text style={styles.listItemLabel}>Daily Dispatch Hours:</Text>
                <Text style={styles.listItemValue}>08:00 AM - 18:00 PM</Text>
              </View>

              <View style={styles.listItem}>
                <Text style={styles.listItemLabel}>Active Staff On Duty:</Text>
                <Text style={[styles.listItemValue, { color: '#059669', fontWeight: 'bold' }]}>2 Technicians Available</Text>
              </View>

              <View style={styles.workingDaysWrapper}>
                <Text style={styles.workingDaysTitle}>Dispatch Days:</Text>
                <View style={styles.daysRow}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                    const isWorking = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day);
                    return (
                      <View
                        key={day}
                        style={[
                          styles.dayChip,
                          isWorking ? styles.dayChipActive : styles.dayChipInactive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayChipText,
                            isWorking ? styles.dayChipTextActive : styles.dayChipTextInactive,
                          ]}
                        >
                          {day}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          </View>
        ) : (
          /* =========================================================================
             3. MAINTENANCE STAFF / TECHNICIAN VIEW (Matching 5th SS text exactly)
             ========================================================================= */
          <View>
            {/* Shift Hours & Schedule Card */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <Clock size={16} color="#0284c7" style={styles.cardHeaderIcon} /> Shift Hours & Schedule
              </Text>

              <View style={styles.listItem}>
                <Text style={styles.listItemLabel}>Daily Shift Hours:</Text>
                <Text style={styles.listItemValue}>
                  {staffProfile?.workingHours?.start || '08:00'} AM - {staffProfile?.workingHours?.end || '17:00'} PM
                </Text>
              </View>

              <View style={styles.listItem}>
                <Text style={styles.listItemLabel}>Lunch & Daily Break:</Text>
                <Text style={styles.listItemValue}>
                  {staffProfile?.breakTime?.start || '12:00'} - {staffProfile?.breakTime?.end || '13:00'}
                </Text>
              </View>

              <View style={styles.workingDaysWrapper}>
                <Text style={styles.workingDaysTitle}>Working Days:</Text>
                <View style={styles.daysRow}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                    const isWorking = workingDaysArray.includes(day);
                    return (
                      <View
                        key={day}
                        style={[
                          styles.dayChip,
                          isWorking ? styles.dayChipActive : styles.dayChipInactive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.dayChipText,
                            isWorking ? styles.dayChipTextActive : styles.dayChipTextInactive,
                          ]}
                        >
                          {day}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>

            {/* Property Office Directory Card */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <PhoneCall size={16} color="#10b981" style={styles.cardHeaderIcon} /> Property Office Directory
              </Text>

              <View style={styles.directoryItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.directoryItemTitle}>Emergency Dispatch Desk</Text>
                  <Text style={styles.directoryItemDesc}>24/7 Urgent Repair Helpline</Text>
                </View>
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCall(settings?.supportPhone || '01217691767')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.callButtonText}>Call Office</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.directoryItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.directoryItemTitle}>Property Manager Desk</Text>
                  <Text style={styles.directoryItemDesc}>Office Admin Desk</Text>
                </View>
                <TouchableOpacity
                  style={[styles.callButton, { backgroundColor: '#475569' }]}
                  onPress={() => handleCall(settings?.supportPhone || '01217691767')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.callButtonText}>Call Admin</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.contactDetailsWrapper}>
                <View style={styles.contactRow}>
                  <Phone size={13} color={colors.textSecondary} />
                  <Text style={styles.contactText}>
                    Direct Phone Number: {displayPhone}
                  </Text>
                </View>

                <View style={styles.contactRow}>
                  <Mail size={13} color={colors.textSecondary} />
                  <Text style={styles.contactText}>
                    Email Address: {displayEmail}
                  </Text>
                </View>
              </View>
            </View>

            {/* Personal Performance & KPIs Card */}
            <View style={styles.card}>
              <Text style={styles.cardHeading}>
                <Award size={16} color="#eab308" style={styles.cardHeaderIcon} /> Personal Performance & KPIs
              </Text>

              <View style={styles.kpiGrid}>
                <View style={styles.kpiBox}>
                  <Text style={styles.kpiLabel}>TOTAL POINTS</Text>
                  <Text style={[styles.kpiValue, { color: '#0369a1' }]}>
                    {staffProfile?.kpiScore ?? 100}
                  </Text>
                </View>

                <View style={styles.kpiBox}>
                  <Text style={styles.kpiLabel}>JOBS COMPLETED</Text>
                  <Text style={[styles.kpiValue, { color: '#047857' }]}>
                    {staffProfile?.jobsCompleted ?? 1}
                  </Text>
                </View>

                <View style={styles.kpiBox}>
                  <Text style={styles.kpiLabel}>REVISITS</Text>
                  <Text style={[styles.kpiValue, { color: '#b91c1c' }]}>
                    {staffProfile?.revisits ?? 0}
                  </Text>
                </View>

                <View style={styles.kpiBox}>
                  <Text style={styles.kpiLabel}>CURRENT RANK</Text>
                  <Text style={[styles.kpiValue, { color: '#6d28d9' }]}>
                    #-
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Notifications & Preferences Card (Common) */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>
            <Bell size={16} color="#8b5cf6" style={styles.cardHeaderIcon} /> Notifications & Preferences
          </Text>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: spacing.sm }}>
              <Text style={styles.switchTitle}>SMS Appointment Alerts</Text>
              <Text style={styles.switchDesc}>
                Receive SMS notifications when a resident books an appointment slot
              </Text>
            </View>
            <Switch
              value={smsAlertsEnabled}
              onValueChange={setSmsAlertsEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <LogOut size={16} color="#ffffff" style={{ marginRight: 8 }} />
          <Text style={styles.logoutButtonText}>Sign Out of Application</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...spacing.shadows.sm,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarText: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.black,
    color: colors.textInverted,
  },
  userName: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  userEmail: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
  },
  technicianSubtitle: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.accent,
    marginTop: 2,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceHighlight,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: spacing.borderRadius.md,
  },
  roleText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  activeShiftBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: spacing.borderRadius.full,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
    marginRight: 4,
  },
  activeShiftText: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: '#065f46',
  },
  cardHeading: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardSubheading: {
    fontSize: 10,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  cardHeaderIcon: {
    marginRight: 6,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  listItemLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  listItemValue: {
    fontSize: typography.sizes.xs,
    color: colors.textPrimary,
    fontWeight: typography.weights.bold,
  },
  workingDaysWrapper: {
    paddingTop: spacing.sm,
  },
  workingDaysTitle: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.xs,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
  },
  dayChip: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: spacing.borderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 36,
  },
  dayChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayChipInactive: {
    backgroundColor: colors.surfaceHighlight,
    borderColor: colors.border,
  },
  dayChipText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  dayChipTextActive: {
    color: colors.textInverted,
  },
  dayChipTextInactive: {
    color: colors.textMuted,
  },
  directoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  directoryItemTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  directoryItemDesc: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  callButton: {
    backgroundColor: '#059669',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: spacing.borderRadius.sm,
  },
  callButtonText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  contactDetailsWrapper: {
    paddingTop: spacing.sm,
    gap: 6,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contactText: {
    fontSize: typography.sizes.xs,
    color: colors.textPrimary,
    fontWeight: typography.weights.medium,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: colors.surfaceHighlight,
    borderRadius: spacing.borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpiLabel: {
    fontSize: 8,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    marginBottom: 2,
    textAlign: 'center',
  },
  kpiValue: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.black,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.xs,
  },
  switchTitle: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  switchDesc: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  settingsGrid: {
    gap: spacing.sm,
  },
  settingField: {
    marginBottom: spacing.xs,
  },
  settingLabel: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  settingInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceHighlight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  settingInputValue: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  rowTwoCol: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  statusLabel: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  statusValueBold: {
    fontSize: typography.sizes.xs,
    color: colors.textPrimary,
    fontWeight: typography.weights.bold,
  },
  statusBadgeGreen: {
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.sm,
    borderWidth: 0.5,
    borderColor: '#a7f3d0',
  },
  statusBadgeGreenText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: '#047857',
  },
  statusBadgeOrange: {
    backgroundColor: '#fff7ed',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.sm,
    borderWidth: 0.5,
    borderColor: '#fed7aa',
  },
  statusBadgeOrangeText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: '#c2410c',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.xs,
  },
  previewTitle: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: '#0284c7',
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: '#ffffff',
    padding: spacing.md,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  previewLogo: {
    width: 38,
    height: 38,
    borderRadius: spacing.borderRadius.sm,
    backgroundColor: '#00204a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewLogoText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.black,
    color: '#ffffff',
  },
  previewCompanyName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#0f172a',
  },
  previewTagline: {
    fontSize: 9,
    color: '#64748b',
    marginTop: 1,
  },
  previewContact: {
    fontSize: 9,
    color: '#334155',
    fontWeight: typography.weights.medium,
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    borderRadius: spacing.borderRadius.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
    ...spacing.shadows.sm,
  },
  logoutButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#ffffff',
  },
  loaderContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  loaderText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
});

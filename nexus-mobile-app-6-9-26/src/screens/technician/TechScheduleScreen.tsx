import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, Clock, Coffee } from 'lucide-react-native';
import { calendarApi } from '../../api/calendarApi';
import { Job, TechStackParamList, CalendarStaffMember } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, EmptyState, ErrorView } from '../../components/common';
import { TimelineCard } from '../../components/calendar/TimelineCard';

interface TechScheduleScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const TechScheduleScreen: React.FC<TechScheduleScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<TechStackParamList>>();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [staffInfo, setStaffInfo] = useState<CalendarStaffMember | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Generate 7-day range for date picker chips
  const dateChips = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    const dayLabel = i === 0 ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short' });
    const dayNumber = d.getDate();
    return { iso, dayLabel, dayNumber };
  });

  const loadSchedule = useCallback(async () => {
    setError(null);
    try {
      const res = await calendarApi.getCalendar({ start: selectedDate, end: selectedDate });
      setJobs(res.data || []);
      if (res.staff && res.staff.length > 0) {
        setStaffInfo(res.staff[0]);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load technician schedule.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadSchedule();
  }, [loadSchedule]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSchedule();
  };

  return (
    <View style={styles.container}>
      <Header
        title="My Shift Schedule"
        subtitle="Daily timeline and assigned appointments"
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
      />

      {/* Date Selector Horizontal Strip */}
      <View style={styles.dateStripWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateStrip}>
          {dateChips.map((item) => {
            const isSelected = selectedDate === item.iso;
            return (
              <TouchableOpacity
                key={item.iso}
                style={[styles.dateChip, isSelected && styles.dateChipActive]}
                onPress={() => setSelectedDate(item.iso)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayLabel, isSelected && styles.dayLabelActive]}>
                  {item.dayLabel}
                </Text>
                <Text style={[styles.dayNumber, isSelected && styles.dayNumberActive]}>
                  {item.dayNumber}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {loading ? (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loaderText}>Loading shift schedule...</Text>
          </View>
        ) : (
          <>
            {/* Working Hours & Shift Banner */}
            {staffInfo && (
          <View style={styles.shiftCard}>
            <View style={styles.shiftItem}>
              <Clock size={16} color={colors.primary} />
              <Text style={styles.shiftText}>
                Shift: {staffInfo.workingHours?.start || '08:00'} -{' '}
                {staffInfo.workingHours?.end || '17:00'}
              </Text>
            </View>
            <View style={styles.shiftItem}>
              <Coffee size={16} color={colors.warningDark} />
              <Text style={styles.shiftText}>
                Break: {staffInfo.breakTime?.start || '12:00'} -{' '}
                {staffInfo.breakTime?.end || '13:00'}
              </Text>
            </View>
          </View>
        )}

        {/* Timeline Appointments */}
        <Text style={styles.timelineHeading}>
          Scheduled Appointments ({jobs.length})
        </Text>

        {error ? (
          <ErrorView message={error} onRetry={loadSchedule} />
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No Appointments Scheduled"
            message={`You have no booked work orders for ${selectedDate}. Enjoy your free time or check back later.`}
            actionTitle="Refresh Schedule"
            onAction={loadSchedule}
          />
        ) : (
          jobs.map((job) => (
            <TimelineCard
              key={job.id}
              job={job}
              onPress={() => navigation.navigate('JobDetail', { jobId: job.id })}
            />
          ))
        )}
      </>
    )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  dateStripWrapper: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.sm,
  },
  dateStrip: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  dateChip: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: spacing.borderRadius.md,
    backgroundColor: colors.surfaceSubtle,
    minWidth: 54,
  },
  dateChipActive: {
    backgroundColor: colors.primary,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  dayLabelActive: {
    color: colors.accentLight,
  },
  dayNumber: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.black,
    color: colors.textPrimary,
    marginTop: 2,
  },
  dayNumberActive: {
    color: colors.textInverted,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  shiftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...spacing.shadows.sm,
  },
  shiftItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  shiftText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  timelineHeading: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  loaderWrapper: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
});

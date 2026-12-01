import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { staffApi } from '../../api/staffApi';
import { Job, TechStackParamList } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, JobCardSkeleton, EmptyState, ErrorView } from '../../components/common';
import { JobCard } from '../../components/jobs/JobCard';

interface MyJobsScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const MyJobsScreen: React.FC<MyJobsScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<TechStackParamList>>();
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [dutyStatus, setDutyStatus] = useState<string>('AVAILABLE');
  const [statusUpdating, setStatusUpdating] = useState(false);

  const loadJobs = useCallback(async () => {
    setError(null);
    try {
      const data = await staffApi.getMyJobs();
      // Only show active assigned jobs that require action (exclude completed and invoiced jobs)
      const activeJobs = (data || []).filter((j) => {
        const stage = (j.section || '').trim().toLowerCase();
        return (
          stage !== 'completed jobs' &&
          stage !== 'completed quotes' &&
          stage !== 'invoiced' &&
          stage !== 'invoice'
        );
      });
      setJobs(activeJobs);

      // Fetch live dutyStatus
      if (user?.id) {
        const profile = await staffApi.getStaffById(user.id);
        if (profile?.dutyStatus) {
          setDutyStatus(profile.dutyStatus);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load assigned jobs.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id]);

  const updateStatus = async (status: string) => {
    if (!user?.id) return;
    setStatusUpdating(true);
    const prevStatus = dutyStatus;
    setDutyStatus(status);
    try {
      await staffApi.updateStaff(user.id, { dutyStatus: status });
    } catch (err: any) {
      console.warn('Failed to update duty status:', err);
      setDutyStatus(prevStatus);
    } finally {
      setStatusUpdating(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const onRefresh = () => {
    setRefreshing(true);
    loadJobs();
  };

  // Filter jobs based on search query
  const filteredJobs = jobs.filter((j) => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        j.jobNumber.toLowerCase().includes(q) ||
        j.title.toLowerCase().includes(q) ||
        (j.tenantName && j.tenantName.toLowerCase().includes(q)) ||
        (j.address && j.address.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <View style={styles.container}>
      <Header
        title="My Work Orders"
        subtitle={`${jobs.length} assigned task${jobs.length === 1 ? '' : 's'}`}
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
      />

      <View style={styles.content}>
        {/* Duty Status Selector Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusInfoRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>
                {user?.name?.charAt(0) || 'T'}
              </Text>
            </View>
            <View style={styles.statusNameCol}>
              <Text style={styles.userNameText}>{user?.name || 'Technician'}</Text>
              <View style={styles.statusBadgeRow}>
                {dutyStatus === 'AVAILABLE' && (
                  <View style={[styles.statusBadge, styles.statusBadgeAvailable]}>
                    <View style={[styles.statusIndicatorDot, { backgroundColor: '#10b981' }]} />
                    <Text style={styles.statusBadgeTextAvailable}>Available</Text>
                  </View>
                )}
                {dutyStatus === 'BUSY' && (
                  <View style={[styles.statusBadge, styles.statusBadgeBusy]}>
                    <View style={[styles.statusIndicatorDot, { backgroundColor: '#f59e0b' }]} />
                    <Text style={styles.statusBadgeTextBusy}>Busy on Repair</Text>
                  </View>
                )}
                {dutyStatus === 'BREAK' && (
                  <View style={[styles.statusBadge, styles.statusBadgeBreak]}>
                    <View style={[styles.statusIndicatorDot, { backgroundColor: '#0ea5e9' }]} />
                    <Text style={styles.statusBadgeTextBreak}>On Break</Text>
                  </View>
                )}
                {statusUpdating && (
                  <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 8 }} />
                )}
              </View>
            </View>
          </View>

          {/* Selector Tabs */}
          <View style={styles.statusActionsRow}>
            <TouchableOpacity
              style={[styles.statusBtn, dutyStatus === 'AVAILABLE' && styles.statusBtnActiveAvailable]}
              onPress={() => updateStatus('AVAILABLE')}
              disabled={statusUpdating}
              activeOpacity={0.7}
            >
              <View style={styles.statusBtnContent}>
                <View style={[styles.statusDot, { backgroundColor: '#10b981' }]} />
                <Text style={[styles.statusBtnText, dutyStatus === 'AVAILABLE' && styles.statusBtnTextActiveAvailable]}>
                  Available
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.statusBtn, dutyStatus === 'BUSY' && styles.statusBtnActiveBusy]}
              onPress={() => updateStatus('BUSY')}
              disabled={statusUpdating}
              activeOpacity={0.7}
            >
              <View style={styles.statusBtnContent}>
                <View style={[styles.statusDot, { backgroundColor: '#f59e0b' }]} />
                <Text style={[styles.statusBtnText, dutyStatus === 'BUSY' && styles.statusBtnTextActiveBusy]}>
                  Busy on Repair
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.statusBtn, dutyStatus === 'BREAK' && styles.statusBtnActiveBreak]}
              onPress={() => updateStatus('BREAK')}
              disabled={statusUpdating}
              activeOpacity={0.7}
            >
              <View style={styles.statusBtnContent}>
                <Text style={styles.breakEmoji}>☕</Text>
                <Text style={[styles.statusBtnText, dutyStatus === 'BREAK' && styles.statusBtnTextActiveBreak]}>
                  Break
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        <Input
          placeholder="Search by job #, resident, or address..."
          value={search}
          onChangeText={setSearch}
          isSearch
          containerStyle={styles.searchContainer}
        />

        {/* Main List / Skeletons / Error */}
        {loading ? (
          <View style={styles.listContainer}>
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadJobs} />
        ) : (
          <FlatList
            data={filteredJobs}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <JobCard
                job={item}
                onPress={() => navigation.navigate('JobDetail', { jobId: item.id })}
              />
            )}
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
                title="No Active Work Orders"
                message={
                  search
                    ? 'No jobs match your search filters.'
                    : 'You currently have no active assigned work orders.'
                }
                actionTitle="Refresh"
                onAction={loadJobs}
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
  content: {
    flex: 1,
    paddingTop: spacing.md,
  },
  searchContainer: {
    paddingHorizontal: spacing.base,
    marginBottom: spacing.xs,
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  tabChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: spacing.borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tabText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.textInverted,
  },
  listContainer: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xxl,
  },
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: spacing.base,
    marginBottom: spacing.md,
    ...spacing.shadows.sm,
  },
  statusInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    ...spacing.shadows.sm,
  },
  avatarText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  statusNameCol: {
    flex: 1,
  },
  userNameText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: spacing.borderRadius.full,
    borderWidth: 1,
  },
  statusBadgeAvailable: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
  },
  statusBadgeBusy: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
  },
  statusBadgeBreak: {
    backgroundColor: '#f0f9ff',
    borderColor: '#bae6fd',
  },
  statusIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusBadgeTextAvailable: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: '#065f46',
  },
  statusBadgeTextBusy: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: '#92400e',
  },
  statusBadgeTextBreak: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: '#075985',
  },
  statusActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  statusBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  statusBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  breakEmoji: {
    fontSize: 11,
    lineHeight: 14,
  },
  statusBtnActiveAvailable: {
    backgroundColor: '#ecfdf5',
    borderColor: '#10b981',
  },
  statusBtnActiveBusy: {
    backgroundColor: '#fffbeb',
    borderColor: '#f59e0b',
  },
  statusBtnActiveBreak: {
    backgroundColor: '#f0f9ff',
    borderColor: '#0ea5e9',
  },
  statusBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  statusBtnTextActiveAvailable: {
    color: '#065f46',
    fontWeight: '800',
  },
  statusBtnTextActiveBusy: {
    color: '#92400e',
    fontWeight: '800',
  },
  statusBtnTextActiveBreak: {
    color: '#075985',
    fontWeight: '800',
  },
});

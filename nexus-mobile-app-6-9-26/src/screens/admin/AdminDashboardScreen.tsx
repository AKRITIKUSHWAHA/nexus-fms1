import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  Sparkles,
  Wrench,
  Clock,
  CheckCircle2,
  FileQuestion,
  Users,
  TrendingUp,
  Receipt,
  Camera,
} from 'lucide-react-native';
import { dashboardApi } from '../../api/dashboardApi';
import { DashboardStats } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, ErrorView } from '../../components/common';
import { StatCard } from '../../components/dashboard/StatCard';
import { useAuth } from '../../context/AuthContext';

interface AdminDashboardScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setError(null);
    try {
      const data = await dashboardApi.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  const stageCounts = stats?.stageCounts || {};

  return (
    <View style={styles.container}>
      <Header
        title={user?.role === 'OFFICE_TEAM' ? 'Office Overview' : 'Admin Overview'}
        subtitle="Nexus FMS Central Operations"
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
      />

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
            <Text style={styles.loaderText}>Loading operational stats...</Text>
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadStats} />
        ) : (
          <>
            {/* Top Operational Metrics Grid */}
            <Text style={styles.sectionHeading}>Pipeline Stages</Text>
            <View style={styles.statsGrid}>
              <StatCard
                title="Quotes"
                value={stageCounts['Quotes'] || 0}
                icon={<FileQuestion size={18} color="#0891b2" />}
                color="#0891b2"
                subtitle="Awaiting photos"
              />
              <StatCard
                title="Ready to Quote"
                value={(stageCounts['READY_TO_QUOTE'] || 0) + (stageCounts['Ready to Quote'] || 0)}
                icon={<Camera size={18} color="#7c3aed" />}
                color="#7c3aed"
                subtitle="Photos received"
              />
            </View>

            <View style={styles.statsGrid}>
              <StatCard
                title="Completed Quotes"
                value={stageCounts['Completed Quotes'] || 0}
                icon={<Sparkles size={18} color={colors.successDark} />}
                color={colors.success}
                subtitle="Ready to book"
              />
              <StatCard
                title="Waiting Booking"
                value={stageCounts['Jobs Waiting Booking'] || 0}
                icon={<Clock size={18} color={colors.warningDark} />}
                color={colors.warning}
                subtitle="Slot required"
              />
            </View>

            <View style={styles.statsGrid}>
              <StatCard
                title="Active Jobs"
                value={stageCounts['Jobs'] || 0}
                icon={<Wrench size={18} color={colors.accentDark} />}
                color={colors.accent}
                subtitle="Dispatched & booked"
              />
              <StatCard
                title="Completed Jobs"
                value={stageCounts['Completed Jobs'] || 0}
                icon={<CheckCircle2 size={18} color={colors.purpleDark} />}
                color={colors.purple}
                subtitle="Reports verified"
              />
            </View>

            <View style={styles.statsGrid}>
              <StatCard
                title="Invoiced"
                value={(stageCounts['Invoiced'] || 0) + (stageCounts['Invoice'] || 0)}
                icon={<Receipt size={18} color="#be123c" />}
                color="#e11d48"
                subtitle="Billed & closed"
              />
              <StatCard
                title="Total Orders"
                value={stats?.totalJobs || 0}
                icon={<TrendingUp size={18} color={colors.primary} />}
                color={colors.primary}
                subtitle="Lifetime orders"
              />
            </View>

            {/* Technician Workload Overview */}
            {stats?.staffWorkload && stats.staffWorkload.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeading}>Technicians Active</Text>
                <View style={styles.card}>
                  {stats.staffWorkload.map((tech) => (
                    <View key={tech.userId} style={styles.techRow}>
                      <View style={[styles.techAvatar, { backgroundColor: tech.color || colors.accent }]}>
                        <Text style={styles.techAvatarText}>{tech.name.charAt(0)}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.techName}>{tech.name}</Text>
                        <Text style={styles.techRole}>{tech.role}</Text>
                      </View>
                      <View style={styles.activeJobPill}>
                        <Text style={styles.activeJobCount}>{tech.activeJobs} Active</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Recent Work Orders List */}
            {stats?.recentJobs && stats.recentJobs.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionHeading}>Recent Work Orders</Text>
                {stats.recentJobs.map((j) => (
                  <View key={j.id} style={styles.recentJobCard}>
                    <View style={styles.recentHeader}>
                      <Text style={styles.recentJobNumber}>{j.jobNumber}</Text>
                      <Text style={styles.recentSection}>{j.section}</Text>
                    </View>
                    <Text style={styles.recentTitle} numberOfLines={1}>
                      {j.title}
                    </Text>
                    <Text style={styles.recentMeta} numberOfLines={1}>
                      {j.tenantName} • {j.address}
                    </Text>
                  </View>
                ))}
              </View>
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
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  sectionHeading: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  sectionContainer: {
    marginTop: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    ...spacing.shadows.sm,
  },
  techRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  techAvatar: {
    width: 34,
    height: 34,
    borderRadius: spacing.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  techAvatarText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  techName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  techRole: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  activeJobPill: {
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: spacing.borderRadius.xs,
  },
  activeJobCount: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  recentJobCard: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xs,
    ...spacing.shadows.sm,
  },
  recentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  recentJobNumber: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  recentSection: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: spacing.borderRadius.full,
  },
  recentTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  recentMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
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

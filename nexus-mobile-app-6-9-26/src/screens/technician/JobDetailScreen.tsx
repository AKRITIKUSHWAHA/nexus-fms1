import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Phone,
  MapPin,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  XCircle,
  FileText,
  Navigation,
} from 'lucide-react-native';
import { staffApi } from '../../api/staffApi';
import { Job, TechStackParamList } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Button, ErrorView } from '../../components/common';
import { PriorityBadge, StageBadge } from '../../components/jobs/PriorityBadge';
import { formatDate } from '../../utils/formatters';
import { makePhoneCall, openMapsNavigation } from '../../utils/nativeActions';

type JobDetailRouteProp = RouteProp<TechStackParamList, 'JobDetail'>;

export const JobDetailScreen: React.FC = () => {
  const route = useRoute<JobDetailRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<TechStackParamList>>();
  const { jobId } = route.params;

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadJobDetail = useCallback(async () => {
    setError(null);
    try {
      const data = await staffApi.getMyJobById(jobId);
      setJob(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load work order details.');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJobDetail();
  }, [loadJobDetail]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Header title="Work Order Details" showBack onBack={() => navigation.goBack()} />
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      </View>
    );
  }

  if (error || !job) {
    return (
      <View style={styles.centerContainer}>
        <Header title="Work Order Details" showBack onBack={() => navigation.goBack()} />
        <ErrorView message={error || 'Job not found'} onRetry={loadJobDetail} />
      </View>
    );
  }

  const isCompleted = (() => {
    const stage = (job.section || '').trim().toLowerCase();
    return (
      stage === 'completed jobs' ||
      stage === 'completed quotes' ||
      stage === 'invoiced' ||
      stage === 'invoice'
    );
  })();

  return (
    <View style={styles.container}>
      <Header
        title={job.jobNumber}
        subtitle={job.section}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Badges Row */}
        <View style={styles.badgeRow}>
          {job.priority ? <PriorityBadge priority={job.priority} /> : null}
          <StageBadge stage={job.section} />
          <View style={styles.durationPill}>
            <Text style={styles.durationPillText}>{job.durationHours || 1.5} Hours Est.</Text>
          </View>
        </View>

        {/* Job Title & Scope */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Job Description</Text>
          <Text style={styles.jobTitle}>{job.title}</Text>
          {job.description ? (
            <Text style={styles.jobDescription}>{job.description}</Text>
          ) : null}
        </View>

        {/* Property Address & Map Navigation */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Location & Property</Text>
          <View style={styles.addressRow}>
            <MapPin size={20} color={colors.accent} style={styles.cardIcon} />
            <Text style={styles.addressText}>{job.address || 'Address pending'}</Text>
          </View>

          {job.address ? (
            <Button
              title="Open Maps Navigation"
              onPress={() => openMapsNavigation(job.address)}
              variant="secondary"
              size="sm"
              icon={<Navigation size={16} color={colors.textInverted} />}
              style={styles.actionRowButton}
            />
          ) : null}
        </View>

        {/* Resident / Tenant Contact & Calling */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Customer / Contact</Text>
          <View style={styles.contactRow}>
            <User size={20} color={colors.textSecondary} style={styles.cardIcon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.contactName}>{job.tenantName || 'Resident'}</Text>
              <Text style={styles.contactPhone}>{job.contactPhone || 'No phone provided'}</Text>
            </View>
          </View>

          {job.contactPhone ? (
            <Button
              title={`Call Customer (${job.contactPhone})`}
              onPress={() => makePhoneCall(job.contactPhone)}
              variant="outline"
              size="sm"
              icon={<Phone size={16} color={colors.primary} />}
              style={styles.actionRowButton}
            />
          ) : null}
        </View>

        {/* Appointment Schedule */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Schedule Details</Text>
          <View style={styles.scheduleRow}>
            <Calendar size={18} color={colors.primary} style={styles.cardIcon} />
            <Text style={styles.scheduleText}>
              {job.scheduledDate ? formatDate(job.scheduledDate) : 'Date Not Assigned'}
            </Text>
          </View>
          {job.scheduledTimeSlot ? (
            <View style={styles.scheduleRow}>
              <Clock size={18} color={colors.primary} style={styles.cardIcon} />
              <Text style={styles.scheduleText}>{job.scheduledTimeSlot}</Text>
            </View>
          ) : null}
        </View>

        {/* Action Buttons: Complete Job / Cancel Job */}
        {!isCompleted ? (
          <View style={styles.bottomActionsContainer}>
            <Button
              title="✓ Complete Job & Submit Proofs"
              onPress={() => navigation.navigate('CompleteJob', { job })}
              variant="success"
              size="lg"
              icon={<CheckCircle2 size={20} color={colors.textInverted} />}
              style={styles.completeButton}
            />

            <Button
              title="Cancel / Reschedule Job"
              onPress={() => navigation.navigate('CancelJob', { job })}
              variant="outline"
              size="md"
              icon={<XCircle size={18} color={colors.danger} />}
              textStyle={{ color: colors.danger }}
            />
          </View>
        ) : (
          <View style={styles.completedNoticeBox}>
            <CheckCircle2 size={24} color={colors.success} />
            <Text style={styles.completedNoticeText}>
              This work order was successfully completed.
            </Text>
          </View>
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
  centerContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
    flexWrap: 'wrap',
  },
  durationPill: {
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.full,
  },
  durationPillText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...spacing.shadows.sm,
  },
  sectionHeading: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  jobTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  jobDescription: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: spacing.xs,
  },
  cardIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  addressText: {
    fontSize: typography.sizes.base,
    color: colors.textPrimary,
    fontWeight: typography.weights.medium,
    flex: 1,
    lineHeight: 22,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xs,
  },
  contactName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  contactPhone: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: 1,
  },
  actionRowButton: {
    marginTop: spacing.md,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  scheduleText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
  },
  bottomActionsContainer: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  completeButton: {
    backgroundColor: colors.success,
  },
  completedNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successLight,
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    gap: spacing.md,
    marginTop: spacing.md,
  },
  completedNoticeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.successDark,
    flex: 1,
  },
});

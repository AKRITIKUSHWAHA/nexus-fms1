import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, Calendar, Clock, User, ChevronRight } from 'lucide-react-native';
import { Job } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { PriorityBadge, StageBadge } from './PriorityBadge';
import { formatDate } from '../../utils/formatters';

interface JobCardProps {
  job: Job;
  onPress: () => void;
  showStage?: boolean;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onPress, showStage = true }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Top Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.badgeRow}>
          <Text style={styles.jobNumber}>{job.jobNumber}</Text>
          <PriorityBadge priority={job.priority} size="sm" />
          {showStage && <StageBadge stage={job.section} size="sm" />}
        </View>
        <ChevronRight size={18} color={colors.textMuted} />
      </View>

      {/* Job Title */}
      <Text style={styles.title} numberOfLines={2}>
        {job.title}
      </Text>

      {/* Resident & Address Details */}
      <View style={styles.detailsContainer}>
        {job.tenantName ? (
          <View style={styles.metaRow}>
            <User size={13} color={colors.textSecondary} style={styles.metaIcon} />
            <Text style={styles.metaText} numberOfLines={1}>
              {job.tenantName}
            </Text>
          </View>
        ) : null}

        {job.address ? (
          <View style={styles.metaRow}>
            <MapPin size={13} color={colors.accent} style={styles.metaIcon} />
            <Text style={styles.metaText} numberOfLines={1}>
              {job.address}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Footer: Appointment Date & Time Slot */}
      <View style={styles.footerRow}>
        <View style={styles.footerItem}>
          <Calendar size={13} color={colors.textMuted} style={styles.metaIcon} />
          <Text style={styles.footerText}>
            {job.scheduledDate ? formatDate(job.scheduledDate) : 'Date Pending'}
          </Text>
        </View>

        {job.scheduledTimeSlot && (
          <View style={styles.footerItem}>
            <Clock size={13} color={colors.textMuted} style={styles.metaIcon} />
            <Text style={styles.footerText}>{job.scheduledTimeSlot}</Text>
          </View>
        )}

        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{job.durationHours || 1.5}h</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...spacing.shadows.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  jobNumber: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.xs,
  },
  title: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginVertical: spacing.xs,
    lineHeight: 20,
  },
  detailsContainer: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    gap: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    marginRight: 6,
  },
  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.medium,
  },
  durationBadge: {
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.xs,
  },
  durationText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
});

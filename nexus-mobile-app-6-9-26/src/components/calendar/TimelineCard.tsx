import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Clock, MapPin, User, ChevronRight } from 'lucide-react-native';
import { Job } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { PriorityBadge } from '../jobs/PriorityBadge';

interface TimelineCardProps {
  job: Job;
  onPress: () => void;
}

export const TimelineCard: React.FC<TimelineCardProps> = ({ job, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Time Slot Header */}
      <View style={styles.timeRow}>
        <View style={styles.timePill}>
          <Clock size={12} color={colors.primary} />
          <Text style={styles.timeText}>{job.scheduledTimeSlot || 'Unscheduled Time'}</Text>
        </View>
        <PriorityBadge priority={job.priority} size="sm" />
      </View>

      {/* Title */}
      <Text style={styles.title} numberOfLines={1}>
        {job.title}
      </Text>

      {/* Resident & Address */}
      <View style={styles.metaContainer}>
        {job.tenantName ? (
          <View style={styles.metaRow}>
            <User size={12} color={colors.textSecondary} />
            <Text style={styles.metaText} numberOfLines={1}>
              {job.tenantName}
            </Text>
          </View>
        ) : null}

        {job.address ? (
          <View style={styles.metaRow}>
            <MapPin size={12} color={colors.accent} />
            <Text style={styles.metaText} numberOfLines={1}>
              {job.address}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Staff assigned badge if multi-tech view */}
      {job.assignedStaffName && (
        <View style={styles.staffRow}>
          <View
            style={[
              styles.staffDot,
              { backgroundColor: job.assignedStaffColor || colors.accent },
            ]}
          />
          <Text style={styles.staffNameText}>{job.assignedStaffName}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...spacing.shadows.sm,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  timePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: spacing.borderRadius.xs,
    gap: 4,
  },
  timeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  title: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  metaContainer: {
    gap: 2,
    marginBottom: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    flex: 1,
  },
  staffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
    gap: 6,
  },
  staffDot: {
    width: 8,
    height: 8,
    borderRadius: spacing.borderRadius.full,
  },
  staffNameText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
});

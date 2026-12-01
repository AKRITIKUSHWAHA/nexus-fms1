import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { Calendar, Clock, User, Wrench, Edit3, X } from 'lucide-react-native';
import { jobsApi } from '../../api/jobsApi';
import { staffApi } from '../../api/staffApi';
import { Job, StaffProfile } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, Button, JobCardSkeleton, EmptyState, ErrorView } from '../../components/common';
import { PriorityBadge } from '../../components/jobs/PriorityBadge';
import { formatDate } from '../../utils/formatters';

const TIME_SLOTS = [
  '08:00 - 09:30',
  '09:30 - 11:00',
  '11:00 - 12:30',
  '13:00 - 14:30',
  '14:30 - 16:00',
  '16:00 - 17:30',
];

interface OfficeBookingsScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const OfficeBookingsScreen: React.FC<OfficeBookingsScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Reschedule Modal State
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [targetJob, setTargetJob] = useState<Job | null>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState(TIME_SLOTS[0]);
  const [selectedStaffId, setSelectedStaffId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [jobsData, staffData] = await Promise.all([
        jobsApi.getJobs(),
        staffApi.getStaff().catch(() => []),
      ]);
      // Office Team only deals with booking-relevant jobs
      const bookingOnly = jobsData.filter(
        (j) => j.section === 'Jobs Waiting Booking' || j.section === 'Jobs'
      );
      setJobs(bookingOnly);
      setStaffList(staffData);
    } catch (err: any) {
      setError(err.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const openReschedule = (job: Job) => {
    setTargetJob(job);
    setNewDate(job.scheduledDate || new Date().toISOString().split('T')[0]);
    setNewSlot(job.scheduledTimeSlot || TIME_SLOTS[0]);
    setSelectedStaffId(job.assignedStaffId || null);
    setRescheduleModalVisible(true);
  };

  const handleSaveReschedule = async () => {
    if (!targetJob) return;
    if (!newDate.trim()) {
      Alert.alert('Date Required', 'Please enter a target scheduled date (YYYY-MM-DD).');
      return;
    }

    setSaving(true);
    try {
      await jobsApi.updateJobStatus(targetJob.id, {
        scheduled_date: newDate.trim(),
        scheduled_time_slot: newSlot,
        assignedStaffId: selectedStaffId,
        assignedStaffIds: selectedStaffId ? [selectedStaffId] : [],
      });

      Alert.alert('Success', `Appointment updated for ${targetJob.jobNumber}.`);
      setRescheduleModalVisible(false);
      loadData();
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not update booking.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = jobs.filter((j) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      j.jobNumber.toLowerCase().includes(q) ||
      j.title.toLowerCase().includes(q) ||
      (j.tenantName && j.tenantName.toLowerCase().includes(q)) ||
      (j.address && j.address.toLowerCase().includes(q))
    );
  });

  return (
    <View style={styles.container}>
      <Header
        title="Office Bookings"
        subtitle={`${jobs.length} booking work order${jobs.length === 1 ? '' : 's'}`}
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
      />

      <View style={styles.content}>
        <Input
          placeholder="Search bookings..."
          value={search}
          onChangeText={setSearch}
          isSearch
          containerStyle={styles.searchContainer}
        />

        {loading ? (
          <View style={styles.listContainer}>
            <JobCardSkeleton />
            <JobCardSkeleton />
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadData} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.badgeRow}>
                    <Text style={styles.jobNumber}>{item.jobNumber}</Text>
                    <PriorityBadge priority={item.priority} size="sm" />
                  </View>
                  <Text
                    style={[
                      styles.stagePill,
                      item.section === 'Jobs'
                        ? styles.stagePillBooked
                        : styles.stagePillWaiting,
                    ]}
                  >
                    {item.section}
                  </Text>
                </View>

                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.metaText}>Resident: {item.tenantName}</Text>
                <Text style={styles.metaText}>Address: {item.address}</Text>

                <View style={styles.cardFooter}>
                  <View>
                    <View style={styles.iconRow}>
                      <Calendar size={13} color={colors.textMuted} />
                      <Text style={styles.footerText}>
                        {item.scheduledDate ? formatDate(item.scheduledDate) : 'Date Pending'}
                      </Text>
                    </View>
                    {item.scheduledTimeSlot && (
                      <View style={styles.iconRow}>
                        <Clock size={13} color={colors.textMuted} />
                        <Text style={styles.footerText}>{item.scheduledTimeSlot}</Text>
                      </View>
                    )}
                  </View>

                  <TouchableOpacity
                    style={styles.rescheduleBtn}
                    onPress={() => openReschedule(item)}
                    activeOpacity={0.7}
                  >
                    <Edit3 size={14} color={colors.primary} />
                    <Text style={styles.rescheduleBtnText}>Schedule Slot</Text>
                  </TouchableOpacity>
                </View>
              </View>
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
                title="No Bookings Pending"
                message="All work orders in the system are currently allocated or scheduled."
                actionTitle="Refresh"
                onAction={loadData}
              />
            }
          />
        )}
      </View>

      {/* Reschedule Modal */}
      <Modal visible={rescheduleModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Dispatch / Reschedule Slot</Text>
              <TouchableOpacity onPress={() => setRescheduleModalVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Input
              label="Scheduled Date (YYYY-MM-DD)"
              placeholder="2026-08-20"
              value={newDate}
              onChangeText={setNewDate}
            />

            <Text style={styles.fieldLabel}>Select Time Slot:</Text>
            <View style={styles.slotGrid}>
              {TIME_SLOTS.map((slot) => {
                const isSelected = newSlot === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    style={[styles.slotChip, isSelected && styles.slotChipActive]}
                    onPress={() => setNewSlot(slot)}
                  >
                    <Text style={[styles.slotChipText, isSelected && styles.slotChipTextActive]}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.fieldLabel, { marginTop: spacing.md }]}>
              Assign Technician:
            </Text>
            <View style={styles.staffPickerRow}>
              {staffList.map((stf) => {
                const isSelected = selectedStaffId === Number(stf.id);
                return (
                  <TouchableOpacity
                    key={stf.id}
                    style={[styles.staffChip, isSelected && styles.staffChipActive]}
                    onPress={() => setSelectedStaffId(Number(stf.id))}
                  >
                    <Text style={[styles.staffChipText, isSelected && styles.staffChipTextActive]}>
                      {stf.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Button
              title="Save Appointment Slot"
              onPress={handleSaveReschedule}
              loading={saving}
              variant="primary"
              style={{ marginTop: spacing.lg }}
            />
          </View>
        </View>
      </Modal>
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
  listContainer: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xxl,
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
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  stagePill: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.full,
  },
  stagePillBooked: {
    backgroundColor: colors.accentLight,
    color: colors.accentDark,
  },
  stagePillWaiting: {
    backgroundColor: colors.warningLight,
    color: colors.warningDark,
  },
  title: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginVertical: spacing.xs,
  },
  metaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
    marginTop: spacing.xs,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  footerText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  rescheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: spacing.borderRadius.sm,
  },
  rescheduleBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: spacing.borderRadius.xl,
    borderTopRightRadius: spacing.borderRadius.xl,
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  fieldLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  slotChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: spacing.borderRadius.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  slotChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  slotChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
  },
  slotChipTextActive: {
    color: colors.textInverted,
  },
  staffPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  staffChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: spacing.borderRadius.full,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  staffChipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  staffChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  staffChipTextActive: {
    color: colors.textInverted,
  },
});

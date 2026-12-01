import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
  Linking,
} from 'react-native';
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  X,
  Navigation,
  Sparkles,
} from 'lucide-react-native';
import { calendarApi } from '../../api/calendarApi';
import { jobsApi } from '../../api/jobsApi';
import { staffApi } from '../../api/staffApi';
import { Job, CalendarStaffMember } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, EmptyState, ErrorView } from '../../components/common';
import { TimelineCard } from '../../components/calendar/TimelineCard';
import { PriorityBadge, StageBadge } from '../../components/jobs/PriorityBadge';
import { formatDate } from '../../utils/formatters';
import { makePhoneCall, openMapsNavigation } from '../../utils/nativeActions';

interface DispatchCalendarScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const getTodayDateStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const normalizeDateStr = (d?: string | null): string | null => {
  if (!d) return null;
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  const dateObj = new Date(d);
  if (isNaN(dateObj.getTime())) {
    const match = String(d).match(/(\d{4})-(\d{2})-(\d{2})/);
    return match ? match[0] : null;
  }
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

type ViewMode = 'timeline' | 'weekly' | 'monthly';

export const DispatchCalendarScreen: React.FC<DispatchCalendarScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [staffList, setStaffList] = useState<CalendarStaffMember[]>([]);
  const [selectedStaffFilter, setSelectedStaffFilter] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateStr());
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Job Details Inspection Modal
  const [inspectJob, setInspectJob] = useState<Job | null>(null);

  // Month navigation state
  const [currentYear, setCurrentYear] = useState<number>(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(new Date().getMonth());

  // Sync year/month with selectedDate
  useEffect(() => {
    if (selectedDate) {
      const parts = selectedDate.split('-').map(Number);
      if (parts.length >= 2) {
        setCurrentYear(parts[0]);
        setCurrentMonth(parts[1] - 1);
      }
    }
  }, [selectedDate]);

  // Load calendar & merge jobs and staff (Matching Web MaintenanceCalendarPage)
  const loadCalendar = useCallback(async () => {
    setError(null);
    try {
      const numericStaffId =
        selectedStaffFilter && selectedStaffFilter !== 'ALL'
          ? String(selectedStaffFilter).replace(/^(stf-|usr-)/, '')
          : undefined;

      const [calRes, jobsRes, staffRes] = await Promise.all([
        calendarApi
          .getCalendar({
            staffId: numericStaffId,
          })
          .catch(() => null),
        jobsApi.getJobs().catch(() => []),
        staffApi.getStaff().catch(() => []),
      ]);

      // 1. Merge & Normalize Scheduled Jobs
      const rawApiJobs: Job[] = Array.isArray(jobsRes) ? jobsRes : [];
      const rawCalJobs: Job[] = calRes?.data || [];

      const jobMap = new Map<number, Job>();

      rawApiJobs.forEach((j) => {
        const sDate = normalizeDateStr(j.scheduledDate);
        if (sDate) {
          jobMap.set(j.id, {
            ...j,
            scheduledDate: sDate,
            scheduledTimeSlot: j.scheduledTimeSlot || '09:00 - 10:30',
          });
        }
      });

      rawCalJobs.forEach((j) => {
        const sDate = normalizeDateStr(j.scheduledDate);
        if (sDate) {
          const existing = jobMap.get(j.id);
          jobMap.set(j.id, {
            ...(existing || {}),
            ...j,
            scheduledDate: sDate,
            scheduledTimeSlot: j.scheduledTimeSlot || existing?.scheduledTimeSlot || '09:00 - 10:30',
          } as Job);
        }
      });

      const mergedJobs = Array.from(jobMap.values());
      setAllJobs(mergedJobs);

      // 2. Merge Staff Profiles
      const calStaff: CalendarStaffMember[] = calRes?.staff || [];
      const apiStaff: any[] = Array.isArray(staffRes) ? staffRes : [];

      const staffMap = new Map<string, CalendarStaffMember>();

      calStaff.forEach((s) => {
        if (s.id) staffMap.set(String(s.id), s);
      });

      apiStaff.forEach((s) => {
        const id = String(s.profileId || s.id || s.userId);
        if (id && !staffMap.has(id)) {
          staffMap.set(id, {
            id: Number(s.profileId || s.id),
            staffCode: s.staffCode || `STF-${100 + Number(s.userId || 1)}`,
            name: s.name,
            email: s.email,
            role: s.role || 'Maintenance Technician',
            color: s.color || '#009bf2',
            workingDays: s.workingDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            workingHours: s.workingHours || { start: '08:00', end: '17:00' },
          });
        }
      });

      setStaffList(Array.from(staffMap.values()));

      // 3. Auto-focus on first scheduled day of the month if today has no bookings
      const today = getTodayDateStr();
      if (mergedJobs.length > 0 && selectedDate === today) {
        const hasToday = mergedJobs.some((j) => j.scheduledDate === today);
        if (!hasToday) {
          const prefix = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}`;
          const monthJob = mergedJobs.find((j) => j.scheduledDate?.startsWith(prefix));
          if (monthJob && monthJob.scheduledDate) {
            setSelectedDate(monthJob.scheduledDate);
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dispatch calendar.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedStaffFilter, currentYear, currentMonth]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  const onRefresh = () => {
    setRefreshing(true);
    loadCalendar();
  };

  // Filter jobs by selected staff filter & search
  const filteredScheduledJobs = useMemo(() => {
    if (selectedStaffFilter === 'ALL') return allJobs;
    const cleanId = Number(String(selectedStaffFilter).replace(/^(stf-|usr-)/, ''));
    return allJobs.filter((j) => {
      const pId = Number(String(j.assignedStaffId || '').replace(/^(stf-|usr-)/, ''));
      if (pId === cleanId) return true;
      if (Array.isArray(j.assignedStaffIds)) {
        return j.assignedStaffIds
          .map((id) => Number(String(id).replace(/^(stf-|usr-)/, '')))
          .includes(cleanId);
      }
      return false;
    });
  }, [allJobs, selectedStaffFilter]);

  // Jobs for the currently selected single date
  const selectedDateJobs = useMemo(() => {
    return filteredScheduledJobs.filter((j) => j.scheduledDate === selectedDate);
  }, [filteredScheduledJobs, selectedDate]);

  // Search technician filter chips
  const filteredStaffList = useMemo(() => {
    if (!staffSearchQuery.trim()) return staffList;
    const q = staffSearchQuery.toLowerCase();
    return staffList.filter((s) => s.name.toLowerCase().includes(q));
  }, [staffList, staffSearchQuery]);

  // Monthly Calendar Cells
  const calendarCells = useMemo(() => {
    const cells: { dayNumber: number; dateString: string; isCurrentMonth: boolean }[] = [];

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevTotalDays = new Date(currentYear, currentMonth, 0).getDate();

    // Previous month filler days
    for (let i = firstDay - 1; i >= 0; i--) {
      const day = prevTotalDays - i;
      const m = currentMonth === 0 ? 11 : currentMonth - 1;
      const y = currentMonth === 0 ? currentYear - 1 : currentYear;
      const dateString = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ dayNumber: day, dateString, isCurrentMonth: false });
    }

    // Current month days
    for (let day = 1; day <= totalDays; day++) {
      const dateString = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ dayNumber: day, dateString, isCurrentMonth: true });
    }

    // Next month filler days
    const remainingCells = 42 - cells.length;
    for (let day = 1; day <= remainingCells; day++) {
      const m = currentMonth === 11 ? 0 : currentMonth + 1;
      const y = currentMonth === 11 ? currentYear + 1 : currentYear;
      const dateString = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({ dayNumber: day, dateString, isCurrentMonth: false });
    }

    return cells;
  }, [currentYear, currentMonth]);

  // Weekly View 7-Day Range
  const currentWeekDays = useMemo(() => {
    const curr = new Date(selectedDate + 'T00:00:00');
    // Calculate Monday of the current week (Sunday = 0, Monday = 1)
    const dayOfWeek = curr.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(curr);
    monday.setDate(curr.getDate() + diffToMonday);

    const days: { dateString: string; dayLabel: string; dayNumber: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const next = new Date(monday);
      next.setDate(monday.getDate() + i);
      const iso = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
      days.push({
        dateString: iso,
        dayLabel: WEEKDAYS[next.getDay()],
        dayNumber: next.getDate(),
      });
    }
    return days;
  }, [selectedDate]);

  // Navigation Handlers
  const handlePrev = () => {
    if (viewMode === 'monthly') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else if (viewMode === 'weekly') {
      const curr = new Date(selectedDate + 'T00:00:00');
      curr.setDate(curr.getDate() - 7);
      setSelectedDate(normalizeDateStr(curr.toISOString()) || selectedDate);
    } else {
      const curr = new Date(selectedDate + 'T00:00:00');
      curr.setDate(curr.getDate() - 1);
      setSelectedDate(normalizeDateStr(curr.toISOString()) || selectedDate);
    }
  };

  const handleNext = () => {
    if (viewMode === 'monthly') {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    } else if (viewMode === 'weekly') {
      const curr = new Date(selectedDate + 'T00:00:00');
      curr.setDate(curr.getDate() + 7);
      setSelectedDate(normalizeDateStr(curr.toISOString()) || selectedDate);
    } else {
      const curr = new Date(selectedDate + 'T00:00:00');
      curr.setDate(curr.getDate() + 1);
      setSelectedDate(normalizeDateStr(curr.toISOString()) || selectedDate);
    }
  };

  const handleToday = () => {
    const today = getTodayDateStr();
    setSelectedDate(today);
  };

  if (loading && allJobs.length === 0) {
    return (
      <View style={styles.container}>
        <Header
          title="Dispatch Calendar"
          subtitle="Manage technician dispatches & schedules"
          showNotificationBell
          showMenuToggle={!!onMenuPress}
          onMenuTogglePress={onMenuPress}
          onNotificationPress={onNotificationPress}
          onProfilePress={onProfilePress}
        />
        <View style={styles.fullLoaderWrapper}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.fullLoaderText}>Loading dispatch calendar...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title="Dispatch Calendar"
        subtitle={`Scheduling dashboard for ${staffList.length} technicians • ${allJobs.length} bookings`}
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
      />

      {/* View Switcher Bar (Matching Web: Daily Timeline / Weekly / Monthly) */}
      <View style={styles.viewSwitcherContainer}>
        <View style={styles.modeSwitcherRow}>
          <TouchableOpacity
            style={[styles.modeBtn, viewMode === 'timeline' && styles.modeBtnActive]}
            onPress={() => setViewMode('timeline')}
            activeOpacity={0.7}
          >
            <Clock size={12} color={viewMode === 'timeline' ? '#ffffff' : colors.textSecondary} />
            <Text style={[styles.modeBtnText, viewMode === 'timeline' && styles.modeBtnTextActive]}>
              Timeline
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeBtn, viewMode === 'weekly' && styles.modeBtnActive]}
            onPress={() => setViewMode('weekly')}
            activeOpacity={0.7}
          >
            <CalendarIcon size={12} color={viewMode === 'weekly' ? '#ffffff' : colors.textSecondary} />
            <Text style={[styles.modeBtnText, viewMode === 'weekly' && styles.modeBtnTextActive]}>
              Weekly
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeBtn, viewMode === 'monthly' && styles.modeBtnActive]}
            onPress={() => setViewMode('monthly')}
            activeOpacity={0.7}
          >
            <CalendarIcon size={12} color={viewMode === 'monthly' ? '#ffffff' : colors.textSecondary} />
            <Text style={[styles.modeBtnText, viewMode === 'monthly' && styles.modeBtnTextActive]}>
              Monthly
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Date Navigation Strip */}
      <View style={styles.dateNavRow}>
        <TouchableOpacity onPress={handlePrev} style={styles.navArrowBtn} activeOpacity={0.7}>
          <ChevronLeft size={18} color={colors.primary} />
        </TouchableOpacity>

        <Text style={styles.dateNavTitle}>
          {viewMode === 'monthly'
            ? `${MONTH_NAMES[currentMonth]} ${currentYear}`
            : viewMode === 'weekly'
            ? `${formatDate(currentWeekDays[0]?.dateString)} - ${formatDate(currentWeekDays[6]?.dateString)}`
            : formatDate(selectedDate)}
        </Text>

        <TouchableOpacity onPress={handleNext} style={styles.navArrowBtn} activeOpacity={0.7}>
          <ChevronRight size={18} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleToday} style={styles.todayPill} activeOpacity={0.7}>
          <Text style={styles.todayPillText}>Today</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content ScrollView */}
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
        {/* 1. Monthly Calendar Grid */}
        {viewMode === 'monthly' && (
          <View style={styles.calendarContainer}>
            <View style={styles.weekHeaderRow}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <Text key={d} style={styles.weekDayLabel}>
                  {d}
                </Text>
              ))}
            </View>

            <View style={styles.gridContainer}>
              {calendarCells.map((cell, idx) => {
                const isSelected = selectedDate === cell.dateString;
                const cellJobs = filteredScheduledJobs.filter((j) => j.scheduledDate === cell.dateString);
                const hasJobs = cellJobs.length > 0;
                const hasUrgent = cellJobs.some((j) => j.priority === 'URGENT' || j.priority === 'HIGH');

                const isToday = getTodayDateStr() === cell.dateString;

                return (
                  <TouchableOpacity
                    key={`${cell.dateString}-${idx}`}
                    style={[
                      styles.gridCell,
                      !cell.isCurrentMonth && styles.gridCellOutside,
                      isSelected && styles.gridCellSelected,
                      isToday && !isSelected && styles.gridCellToday,
                    ]}
                    onPress={() => setSelectedDate(cell.dateString)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.gridCellText,
                        !cell.isCurrentMonth && styles.gridCellTextOutside,
                        isSelected && styles.gridCellTextSelected,
                        isToday && !isSelected && styles.gridCellTextToday,
                      ]}
                    >
                      {cell.dayNumber}
                    </Text>

                    {hasJobs && (
                      <View
                        style={[
                          styles.cellIndicatorDot,
                          hasUrgent && { backgroundColor: '#ef4444' },
                          isSelected && styles.cellIndicatorDotSelected,
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* 2. Weekly 7-Day Strip */}
        {viewMode === 'weekly' && (
          <View style={styles.weeklyStripWrapper}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weeklyStrip}>
              {currentWeekDays.map((item) => {
                const isSelected = selectedDate === item.dateString;
                const dayJobs = filteredScheduledJobs.filter((j) => j.scheduledDate === item.dateString);
                const isToday = getTodayDateStr() === item.dateString;

                return (
                  <TouchableOpacity
                    key={item.dateString}
                    style={[
                      styles.weekCard,
                      isSelected && styles.weekCardActive,
                      isToday && !isSelected && styles.weekCardToday,
                    ]}
                    onPress={() => setSelectedDate(item.dateString)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.weekCardDay, isSelected && styles.weekCardDayActive]}>
                      {item.dayLabel}
                    </Text>
                    <Text style={[styles.weekCardNum, isSelected && styles.weekCardNumActive]}>
                      {item.dayNumber}
                    </Text>
                    <View style={[styles.weekBadge, isSelected && styles.weekBadgeActive]}>
                      <Text style={[styles.weekBadgeText, isSelected && styles.weekBadgeTextActive]}>
                        {dayJobs.length} {dayJobs.length === 1 ? 'job' : 'jobs'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Technician Search & Filter Strip */}
        <View style={styles.staffFilterSection}>
          <Input
            placeholder="Search technician by name..."
            value={staffSearchQuery}
            onChangeText={setStaffSearchQuery}
            isSearch
            containerStyle={styles.searchContainer}
            autoCorrect={false}
            autoCapitalize="none"
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.staffFilterStrip}
          >
            <TouchableOpacity
              style={[
                styles.staffFilterChip,
                selectedStaffFilter === 'ALL' && styles.staffFilterChipActive,
              ]}
              onPress={() => setSelectedStaffFilter('ALL')}
            >
              <Text
                style={[
                  styles.staffFilterText,
                  selectedStaffFilter === 'ALL' && styles.staffFilterTextActive,
                ]}
              >
                All Techs
              </Text>
            </TouchableOpacity>

            {filteredStaffList.map((stf) => {
              const isSelected = selectedStaffFilter === String(stf.id);
              return (
                <TouchableOpacity
                  key={stf.id}
                  style={[styles.staffFilterChip, isSelected && styles.staffFilterChipActive]}
                  onPress={() => setSelectedStaffFilter(String(stf.id))}
                >
                  <View style={[styles.dot, { backgroundColor: stf.color || colors.accent }]} />
                  <Text style={[styles.staffFilterText, isSelected && styles.staffFilterTextActive]}>
                    {stf.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Scheduled Appointments for Selected Date */}
        <View style={styles.scheduleSection}>
          <View style={styles.scheduleHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>
                Schedule for {formatDate(selectedDate)}
              </Text>
              <Text style={styles.sectionSubtitle}>
                {selectedDateJobs.length} active scheduled booking
                {selectedDateJobs.length === 1 ? '' : 's'}
              </Text>
            </View>
          </View>

          {selectedDateJobs.length === 0 ? (
            <EmptyState
              title="No Jobs Dispatched"
              message={`No scheduled work orders found for ${selectedDate}.`}
            />
          ) : (
            selectedDateJobs.map((job) => (
              <TimelineCard key={job.id} job={job} onPress={() => setInspectJob(job)} />
            ))
          )}
        </View>

        {/* Directory Section (Matching Web) */}
        <View style={styles.directoryContainer}>
          <View style={styles.directoryHeaderRow}>
            <CalendarIcon size={18} color={colors.primary} />
            <Text style={styles.directoryTitle}>Tasks & Work Orders Directory</Text>
          </View>
          <Text style={styles.directorySubtitle}>
            Complete breakdown of all active scheduled appointments
          </Text>

          {filteredScheduledJobs.length === 0 ? (
            <Text style={styles.noDirectoryText}>No scheduled bookings found.</Text>
          ) : (
            filteredScheduledJobs.map((item) => {
              const assignedStaff = staffList.find((s) => s.id === item.assignedStaffId);

              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.directoryCard}
                  onPress={() => setInspectJob(item)}
                  activeOpacity={0.8}
                >
                  <View style={styles.directoryCardHeader}>
                    <View style={styles.directoryBadgeRow}>
                      <Text style={styles.directoryJobNumber}>{item.jobNumber}</Text>
                      <StageBadge stage={item.section} size="sm" />
                      <PriorityBadge priority={item.priority} size="sm" />
                    </View>
                    <Text style={styles.directoryDateText}>
                      {formatDate(item.scheduledDate)}{' '}
                      {item.scheduledTimeSlot ? `• ${item.scheduledTimeSlot}` : ''}
                    </Text>
                  </View>

                  <Text style={styles.directoryJobTitle}>{item.title}</Text>
                  <Text style={styles.directoryResidentText}>
                    Resident: {item.tenantName} ({item.address})
                  </Text>

                  {assignedStaff && (
                    <View style={styles.directoryStaffRow}>
                      <View
                        style={[
                          styles.directoryStaffDot,
                          { backgroundColor: assignedStaff.color || colors.accent },
                        ]}
                      />
                      <Text style={styles.directoryStaffText}>
                        Technician: {assignedStaff.name} ({assignedStaff.staffCode})
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Interactive Job Details Inspection Modal */}
      <Modal visible={!!inspectJob} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalJobNumber}>{inspectJob?.jobNumber}</Text>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {inspectJob?.title}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setInspectJob(null)}
                style={styles.modalCloseBtn}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              {/* Badges */}
              <View style={styles.modalBadgesRow}>
                {inspectJob && <StageBadge stage={inspectJob.section} size="md" />}
                {inspectJob && <PriorityBadge priority={inspectJob.priority} size="md" />}
                <View style={styles.durationPill}>
                  <Clock size={12} color="#00204a" />
                  <Text style={styles.durationPillText}>
                    {inspectJob?.durationHours || 1.5} Hours
                  </Text>
                </View>
              </View>

              {/* Schedule Info */}
              <View style={styles.modalInfoBox}>
                <Text style={styles.infoBoxHeading}>Schedule Details</Text>
                <View style={styles.infoRow}>
                  <CalendarIcon size={14} color={colors.primary} />
                  <Text style={styles.infoText}>
                    Date: {formatDate(inspectJob?.scheduledDate)}
                  </Text>
                </View>
                <View style={styles.infoRow}>
                  <Clock size={14} color={colors.primary} />
                  <Text style={styles.infoText}>
                    Time Slot: {inspectJob?.scheduledTimeSlot || 'Not Set'}
                  </Text>
                </View>
                {inspectJob?.assignedStaffName && (
                  <View style={styles.infoRow}>
                    <User size={14} color={colors.accent} />
                    <Text style={styles.infoText}>
                      Assigned Tech: {inspectJob.assignedStaffName} (
                      {inspectJob.assignedStaffCode})
                    </Text>
                  </View>
                )}
              </View>

              {/* Resident Contact Info with Native Actions */}
              <View style={styles.modalInfoBox}>
                <Text style={styles.infoBoxHeading}>Resident & Property</Text>
                <Text style={styles.residentNameText}>{inspectJob?.tenantName || 'Resident'}</Text>
                <Text style={styles.residentAddressText}>{inspectJob?.address || 'No Address'}</Text>

                <View style={styles.actionButtonsRow}>
                  {inspectJob?.contactPhone ? (
                    <TouchableOpacity
                      style={styles.actionBtnCall}
                      onPress={() => makePhoneCall(inspectJob.contactPhone)}
                      activeOpacity={0.8}
                    >
                      <Phone size={14} color="#ffffff" />
                      <Text style={styles.actionBtnCallText}>Call {inspectJob.contactPhone}</Text>
                    </TouchableOpacity>
                  ) : null}

                  {inspectJob?.address ? (
                    <TouchableOpacity
                      style={styles.actionBtnNav}
                      onPress={() => openMapsNavigation(inspectJob.address)}
                      activeOpacity={0.8}
                    >
                      <Navigation size={14} color="#00204a" />
                      <Text style={styles.actionBtnNavText}>Navigate</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>

              {/* Description */}
              {inspectJob?.description ? (
                <View style={styles.modalInfoBox}>
                  <Text style={styles.infoBoxHeading}>Description</Text>
                  <Text style={styles.descriptionText}>{inspectJob.description}</Text>
                </View>
              ) : null}
            </ScrollView>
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
  fullLoaderWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullLoaderText: {
    fontSize: typography.sizes.sm,
    color: colors.textSecondary,
    marginTop: spacing.md,
    fontWeight: typography.weights.medium,
  },
  viewSwitcherContainer: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modeSwitcherRow: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceHighlight,
    borderRadius: spacing.borderRadius.md,
    padding: 3,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: spacing.borderRadius.sm,
    gap: 5,
  },
  modeBtnActive: {
    backgroundColor: '#00204a',
    ...spacing.shadows.sm,
  },
  modeBtnText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  modeBtnTextActive: {
    color: '#ffffff',
  },
  dateNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  navArrowBtn: {
    padding: 6,
    borderRadius: spacing.borderRadius.sm,
    backgroundColor: colors.surfaceHighlight,
  },
  dateNavTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: '#00204a',
    textAlign: 'center',
    flex: 1,
  },
  todayPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.sm,
    backgroundColor: '#e0f2fe',
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  todayPillText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: '#0369a1',
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  calendarContainer: {
    backgroundColor: colors.surface,
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  weekDayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridCell: {
    width: '14.28%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
    borderRadius: spacing.borderRadius.md,
  },
  gridCellOutside: {
    opacity: 0.3,
  },
  gridCellSelected: {
    backgroundColor: '#00204a',
    ...spacing.shadows.sm,
  },
  gridCellToday: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: '#f0f9ff',
  },
  gridCellText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
  },
  gridCellTextOutside: {
    color: colors.textMuted,
  },
  gridCellTextSelected: {
    color: '#ffffff',
    fontWeight: typography.weights.bold,
  },
  gridCellTextToday: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  cellIndicatorDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10b981',
    marginTop: 2,
  },
  cellIndicatorDotSelected: {
    backgroundColor: '#38bdf8',
  },
  weeklyStripWrapper: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  weeklyStrip: {
    paddingHorizontal: spacing.base,
    gap: 8,
  },
  weekCard: {
    width: 68,
    paddingVertical: 10,
    borderRadius: spacing.borderRadius.lg,
    backgroundColor: colors.surfaceHighlight,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  weekCardActive: {
    backgroundColor: '#00204a',
    borderColor: '#00204a',
    ...spacing.shadows.sm,
  },
  weekCardToday: {
    borderColor: colors.primary,
  },
  weekCardDay: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  weekCardDayActive: {
    color: '#93c5fd',
  },
  weekCardNum: {
    fontSize: 16,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginVertical: 2,
  },
  weekCardNumActive: {
    color: '#ffffff',
  },
  weekBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  weekBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  weekBadgeText: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  weekBadgeTextActive: {
    color: '#ffffff',
  },
  staffFilterSection: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
  },
  searchContainer: {
    marginBottom: spacing.xs,
  },
  staffFilterStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  staffFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: spacing.borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  staffFilterChipActive: {
    backgroundColor: '#00204a',
    borderColor: '#00204a',
  },
  staffFilterText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  staffFilterTextActive: {
    color: '#ffffff',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginRight: 6,
  },
  scheduleSection: {
    paddingHorizontal: spacing.base,
    marginTop: spacing.md,
  },
  scheduleHeaderRow: {
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#00204a',
  },
  sectionSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 1,
  },
  directoryContainer: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.base,
  },
  directoryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  directoryTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#00204a',
  },
  directorySubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  noDirectoryText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontStyle: 'italic',
    paddingVertical: spacing.md,
  },
  directoryCard: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
    ...spacing.shadows.sm,
  },
  directoryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
    gap: 4,
  },
  directoryBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
    flex: 1,
  },
  directoryJobNumber: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.xs,
  },
  directoryDateText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  directoryJobTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginVertical: 2,
  },
  directoryResidentText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  directoryStaffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  directoryStaffDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  directoryStaffText: {
    fontSize: 11,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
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
    maxHeight: '85%',
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalJobNumber: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  modalTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: '#00204a',
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: spacing.borderRadius.sm,
    backgroundColor: colors.surfaceHighlight,
  },
  modalBody: {
    padding: spacing.base,
    gap: spacing.md,
  },
  modalBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.sm,
    backgroundColor: '#e0e7ff',
  },
  durationPillText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: '#00204a',
  },
  modalInfoBox: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoBoxHeading: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  infoText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
    color: colors.textPrimary,
  },
  residentNameText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  residentAddressText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  actionBtnCall: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#059669',
    paddingVertical: 10,
    borderRadius: spacing.borderRadius.md,
  },
  actionBtnCallText: {
    fontSize: 12,
    fontWeight: typography.weights.bold,
    color: '#ffffff',
  },
  actionBtnNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#e0f2fe',
    borderWidth: 1,
    borderColor: '#bae6fd',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: spacing.borderRadius.md,
  },
  actionBtnNavText: {
    fontSize: 12,
    fontWeight: typography.weights.bold,
    color: '#00204a',
  },
  descriptionText: {
    fontSize: typography.sizes.xs,
    color: colors.textPrimary,
    lineHeight: 18,
  },
});

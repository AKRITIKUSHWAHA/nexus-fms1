import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Link as LinkIcon, Share2, Plus, X, Calendar, User, Clock, Copy, Trash2, Pencil } from 'lucide-react-native';
import { bookingLinkApi } from '../../api/bookingLinkApi';
import { tenantApi } from '../../api/tenantApi';
import { staffApi } from '../../api/staffApi';
import { BookingLinkItem, Tenant, StaffProfile } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, Button, EmptyState, ErrorView } from '../../components/common';
import { formatDate } from '../../utils/formatters';
import { shareLink } from '../../utils/nativeActions';

interface BookingLinksScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const BookingLinksScreen: React.FC<BookingLinksScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [links, setLinks] = useState<BookingLinkItem[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [staffList, setStaffList] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate / Edit Link Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [durationHours, setDurationHours] = useState('1.5');
  const [selectedStaffId, setSelectedStaffId] = useState<number | string>('ANY');
  const [generating, setGenerating] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [editingLinkId, setEditingLinkId] = useState<number | null>(null);
  const [earliestDate, setEarliestDate] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [linkExpiryDays, setLinkExpiryDays] = useState('7');
  const [priority, setPriority] = useState('NORMAL');

  // Compute AI categorization and suggested staff
  const getAiSuggestion = () => {
    const desc = (description || '').toLowerCase();
    if (!desc.trim()) return null;

    let category = 'General Maintenance';
    let suggestedDuration = '1.5';

    if (desc.includes('wire') || desc.includes('electr') || desc.includes('light') || desc.includes('socket') || desc.includes('fuse')) {
      category = 'Electrical & Lighting';
      suggestedDuration = '1.0';
    } else if (desc.includes('leak') || desc.includes('plumb') || desc.includes('pipe') || desc.includes('drain') || desc.includes('sink') || desc.includes('toilet') || desc.includes('tap')) {
      category = 'Plumbing & Leaks';
      suggestedDuration = '1.5';
    } else if (desc.includes('hvac') || desc.includes('heat') || desc.includes('ac') || desc.includes('air') || desc.includes('boiler')) {
      category = 'HVAC & Air Con';
      suggestedDuration = '2.0';
    } else if (desc.includes('lock') || desc.includes('door') || desc.includes('key') || desc.includes('carpent') || desc.includes('window')) {
      category = 'Locks & Carpentry';
      suggestedDuration = '1.0';
    } else if (desc.includes('appliance') || desc.includes('oven') || desc.includes('fridge') || desc.includes('cooker')) {
      category = 'Appliance Repair';
      suggestedDuration = '2.0';
    }

    const selectedTenant = tenants.find(t => t.id === selectedTenantId);
    const tenantAddr = (selectedTenant?.address || '').toLowerCase();

    let bestStaff = null;
    let maxScore = -1;

    for (const staff of staffList) {
      let score = 0;
      const role = (staff.role || '').toLowerCase();
      const sAddr = (staff.homeAddress || '').toLowerCase();
      const sPost = (staff.homePostcode || '').toLowerCase().trim();

      if (category.includes('Electr') && (role.includes('electr') || role.includes('wire'))) score += 50;
      if (category.includes('Plumb') && (role.includes('plumb') || role.includes('pipe'))) score += 50;
      if (category.includes('HVAC') && (role.includes('hvac') || role.includes('heat') || role.includes('air'))) score += 50;
      if (category.includes('Lock') && (role.includes('lock') || role.includes('carpent'))) score += 50;
      if (category.includes('Appliance') && (role.includes('appliance') || role.includes('technician'))) score += 50;

      if (sPost && tenantAddr.includes(sPost)) score += 30;
      if (sAddr) {
        const tokens = sAddr.split(/[, -]+/).filter(t => t.length >= 4);
        for (const tok of tokens) {
          if (tenantAddr.includes(tok)) score += 10;
        }
      }

      if (score > maxScore) {
        maxScore = score;
        bestStaff = staff;
      }
    }

    return { category, suggestedDuration, bestStaff };
  };

  const aiMatch = getAiSuggestion();

  const openGenerateModal = () => {
    setIsEditing(false);
    setEditingLinkId(null);
    if (tenants.length > 0) setSelectedTenantId(tenants[0].id);
    setDescription('');
    setDurationHours('1.5');
    setSelectedStaffId('ANY');
    setEarliestDate(new Date().toISOString().split('T')[0]);
    setInternalNotes('');
    setLinkExpiryDays('7');
    setPriority('NORMAL');
    setModalVisible(true);
  };

  const openEditModal = (item: BookingLinkItem) => {
    setIsEditing(true);
    setEditingLinkId(item.id);
    setSelectedTenantId(item.tenantId || null);
    setDescription(item.description || '');
    setDurationHours(String(item.durationHours || '1.5'));
    setSelectedStaffId(item.assignmentPreference || 'ANY');
    setEarliestDate(item.earliestDate ? item.earliestDate.split('T')[0] : new Date().toISOString().split('T')[0]);
    setInternalNotes(item.internalNotes || '');
    setLinkExpiryDays('7');
    setPriority('NORMAL');
    setModalVisible(true);
  };

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [linksData, tenantsData, staffData] = await Promise.all([
        bookingLinkApi.getBookingLinks(),
        tenantApi.getTenants().catch(() => []),
        staffApi.getStaff().catch(() => []),
      ]);
      setLinks(linksData);
      setTenants(tenantsData);
      setStaffList(staffData);
    } catch (err: any) {
      setError(err.message || 'Failed to load booking links.');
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

  const handleDeleteLink = (link: BookingLinkItem) => {
    Alert.alert(
      'Delete Booking Link',
      `Delete booking link for "${link.tenantName}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await bookingLinkApi.deleteBookingLink(link.id);
              Alert.alert('Deleted', 'Booking link has been removed.');
              loadData();
            } catch (err: any) {
              Alert.alert('Delete Failed', err.message || 'Could not delete booking link.');
            }
          },
        },
      ]
    );
  };

  const handleSubmit = async () => {
    if (!selectedTenantId) {
      Alert.alert('Tenant Required', 'Please select a resident.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Description Required', 'Please enter a description for the repair job.');
      return;
    }

    setGenerating(true);
    try {
      if (isEditing && editingLinkId) {
        await bookingLinkApi.updateBookingLink(editingLinkId, {
          description: description.trim(),
          durationHours: parseFloat(durationHours) || 1.5,
          assignmentPreference: selectedStaffId,
          earliestDate,
          internalNotes,
          linkExpiryDays: parseInt(linkExpiryDays, 10),
          priority,
        });

        Alert.alert('Success', 'Booking link updated successfully.');
        setModalVisible(false);
        loadData();
      } else {
        const res = await bookingLinkApi.generateBookingLink({
          tenantId: selectedTenantId,
          description: description.trim(),
          durationHours: parseFloat(durationHours) || 1.5,
          assignmentPreference: selectedStaffId,
          earliestDate,
          internalNotes,
          linkExpiryDays: parseInt(linkExpiryDays, 10),
        });

        Alert.alert('Link Generated 🎉', 'The self-booking link is ready to share with the resident.', [
          {
            text: 'Share Link',
            onPress: () => {
              const cleanUrl = res.bookingUrl
                ? res.bookingUrl
                    .replace('https://nexusfms-frontend.vercel.app/public/book-appointment/', 'https://nexus-fms.netlify.app/booking/')
                    .replace('https://nexusfms-frontend.vercel.app/booking/', 'https://nexus-fms.netlify.app/booking/')
                : '';
              shareLink(
                'Book Your Maintenance Appointment',
                cleanUrl,
                'Please select your preferred appointment slot using the link below:'
              );
            },
          },
          { text: 'Done' },
        ]);

        setModalVisible(false);
        loadData();
      }
    } catch (err: any) {
      Alert.alert('Failed', err.message || 'Could not process booking request.');
    } finally {
      setGenerating(false);
    }
  };

  const handleShareExisting = (item: BookingLinkItem) => {
    const url = `https://nexus-fms.netlify.app/booking/${item.secureToken}`;
    shareLink(
      'Book Maintenance Appointment',
      url,
      `Hi ${item.tenantName}, please select a convenient appointment time for your repair work:`
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title="Resident Booking Links"
        subtitle="Self-scheduling links for tenants"
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
        rightAction={
          <TouchableOpacity
            style={styles.newLinkHeaderBtn}
            onPress={openGenerateModal}
            activeOpacity={0.7}
          >
            <Plus size={16} color={colors.textInverted} />
            <Text style={styles.newLinkHeaderBtnText}>New Link</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        {loading ? (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loaderText}>Loading booking links...</Text>
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadData} />
        ) : (
          <FlatList
            data={links}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => {
              const isBooked = item.status === 'BOOKED';
              return (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.tenantBadge}>
                      <User size={14} color={colors.primary} />
                      <Text style={styles.tenantName}>{item.tenantName}</Text>
                    </View>
                    <Text
                      style={[
                        styles.statusPill,
                        isBooked ? styles.statusPillBooked : styles.statusPillWaiting,
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>

                  <Text style={styles.title}>{item.description}</Text>
                  <Text style={styles.addressText}>{item.address}</Text>

                  {isBooked && item.bookedDate && (
                    <View style={styles.bookedBanner}>
                      <Calendar size={13} color={colors.successDark} />
                      <Text style={styles.bookedText}>
                        Booked: {formatDate(item.bookedDate)} ({item.bookedTimeSlot})
                      </Text>
                    </View>
                  )}

                  <View style={styles.cardFooter}>
                    <Text style={styles.expiresText}>Expires: {formatDate(item.expiresAt)}</Text>

                    <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                      <TouchableOpacity
                        style={styles.shareBtn}
                        onPress={() => handleShareExisting(item)}
                        activeOpacity={0.7}
                      >
                        <Share2 size={13} color={colors.accent} />
                        <Text style={styles.shareBtnText}>Share Link</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.shareBtn, { backgroundColor: '#f0f9ff' }]}
                        onPress={() => openEditModal(item)}
                        activeOpacity={0.7}
                      >
                        <Pencil size={13} color={colors.primary} />
                        <Text style={[styles.shareBtnText, { color: colors.primary }]}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.shareBtn, { backgroundColor: '#fef2f2' }]}
                        onPress={() => handleDeleteLink(item)}
                        activeOpacity={0.7}
                      >
                        <Trash2 size={13} color={colors.danger} />
                        <Text style={[styles.shareBtnText, { color: colors.danger }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            }}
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
                title="No Booking Links Generated"
                message="Create a self-booking link to let residents pick their own appointment times."
                actionTitle="Generate Booking Link"
                onAction={openGenerateModal}
              />
            }
          />
        )}
      </View>

      {/* Generate / Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEditing ? 'Edit Booking Link Details' : 'Create Self-Booking Link'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: spacing.base }} keyboardShouldPersistTaps="handled">
              {isEditing ? (
                <View style={{ marginBottom: spacing.md }}>
                  <Text style={styles.fieldLabel}>Resident</Text>
                  <Text style={[styles.tenantName, { color: colors.textSecondary }]}>
                    {tenants.find(t => t.id === selectedTenantId)?.full_name || 'Resident'}
                  </Text>
                </View>
              ) : (
                <>
                  <Text style={styles.fieldLabel}>Select Resident *</Text>
                  <ScrollView style={{ maxHeight: 110, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: spacing.borderRadius.sm }}>
                    {tenants.map((t) => {
                      const isSelected = selectedTenantId === t.id;
                      return (
                        <TouchableOpacity
                          key={t.id}
                          style={[styles.tenantOption, isSelected && styles.tenantOptionActive]}
                          onPress={() => setSelectedTenantId(t.id)}
                        >
                          <Text style={styles.tenantOptionName}>{t.full_name}</Text>
                          <Text style={styles.tenantOptionAddress} numberOfLines={1}>
                            {t.address}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </>
              )}

              <Input
                label="Repair Description *"
                placeholder="e.g. Boiler service & heating diagnostic"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={2}
              />

              <Input
                label="Duration Hours *"
                placeholder="1.5"
                value={durationHours}
                onChangeText={setDurationHours}
                keyboardType="numeric"
              />

              {aiMatch && (
                <View style={{ backgroundColor: '#e0f2fe', padding: 8, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#bae6fd' }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: '#0369a1' }}>
                    ✨ AI Detected: {aiMatch.category}
                  </Text>
                  {aiMatch.bestStaff && (
                    <Text style={{ fontSize: 10, color: '#0284c7', marginTop: 2 }}>
                      Nearest Match: {aiMatch.bestStaff.name} ({aiMatch.bestStaff.role || 'Tech'})
                    </Text>
                  )}
                </View>
              )}

              <Text style={styles.fieldLabel}>Staff Preference</Text>
              <ScrollView style={{ maxHeight: 110, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: spacing.borderRadius.sm }}>
                <TouchableOpacity
                  style={[styles.tenantOption, selectedStaffId === 'ANY' && styles.tenantOptionActive]}
                  onPress={() => setSelectedStaffId('ANY')}
                >
                  <Text style={styles.tenantOptionName}>⚡ Any Available Staff (Recommended)</Text>
                </TouchableOpacity>
                {staffList.map((s) => {
                  const staffVal = s.profileId || s.id;
                  const isSelected = selectedStaffId === staffVal || selectedStaffId === `stf-${staffVal}`;
                  const isAiMatched = aiMatch?.bestStaff?.id === s.id;
                  return (
                    <TouchableOpacity
                      key={s.id}
                      style={[styles.tenantOption, isSelected && styles.tenantOptionActive]}
                      onPress={() => setSelectedStaffId(staffVal)}
                    >
                      <Text style={styles.tenantOptionName}>
                        {isAiMatched ? '✨' : '👤'} {s.name} ({s.role || 'Tech'}{isAiMatched ? ' • AI Match' : ''})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <Input
                label="Earliest Booking Date (YYYY-MM-DD) *"
                placeholder="2026-08-21"
                value={earliestDate}
                onChangeText={setEarliestDate}
              />

              <Input
                label="Link Expiry Period (Days)"
                placeholder="7"
                value={linkExpiryDays}
                onChangeText={setLinkExpiryDays}
                keyboardType="numeric"
              />

              <Input
                label="Priority"
                placeholder="NORMAL"
                value={priority}
                onChangeText={setPriority}
              />

              <Input
                label="Internal Notes"
                placeholder="e.g. Call tenant before arriving"
                value={internalNotes}
                onChangeText={setInternalNotes}
              />

              <Button
                title={isEditing ? 'Save Changes' : 'Generate & Copy Link'}
                onPress={handleSubmit}
                loading={generating}
                variant="primary"
                style={{ marginTop: spacing.md }}
              />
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
  newLinkHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: spacing.borderRadius.sm,
    gap: 4,
  },
  newLinkHeaderBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  content: {
    flex: 1,
    paddingTop: spacing.md,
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
  tenantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tenantName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  statusPill: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: spacing.borderRadius.full,
  },
  statusPillBooked: {
    backgroundColor: colors.successLight,
    color: colors.successDark,
  },
  statusPillWaiting: {
    backgroundColor: colors.warningLight,
    color: colors.warningDark,
  },
  title: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
    fontWeight: typography.weights.semibold,
    marginVertical: 2,
  },
  addressText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  bookedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.xs,
    gap: 6,
    marginVertical: spacing.xs,
  },
  bookedText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.successDark,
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
  expiresText: {
    fontSize: 11,
    color: colors.textMuted,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.sm,
  },
  shareBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.accentDark,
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
  tenantOption: {
    padding: spacing.sm,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: spacing.borderRadius.xs,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tenantOptionActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentLight,
  },
  tenantOptionName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  tenantOptionAddress: {
    fontSize: 11,
    color: colors.textMuted,
  },
  loaderWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  loaderText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
});

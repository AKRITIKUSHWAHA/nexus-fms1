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
  Image,
  Linking,
} from 'react-native';
import { ArrowRightLeft, MapPin, Calendar, Clock, User, X, Plus, ChevronDown, Check, ExternalLink, Trash2, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { jobsApi } from '../../api/jobsApi';
import { tenantApi } from '../../api/tenantApi';
import { staffApi } from '../../api/staffApi';
import { API_BASE_URL } from '../../api/apiClient';
import { Job, PipelineStage, Tenant, StaffProfile } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, Button, JobCardSkeleton, EmptyState, ErrorView } from '../../components/common';
import { PriorityBadge } from '../../components/jobs/PriorityBadge';
import { formatDate } from '../../utils/formatters';

interface StageItem {
  id: PipelineStage;
  label: string;
}

const STAGES: StageItem[] = [
  { id: 'Quotes', label: 'Quotes' },
  { id: 'READY_TO_QUOTE', label: 'Ready to Quote' },
  { id: 'Completed Quotes', label: 'Completed Quotes' },
  { id: 'Jobs Waiting Booking', label: 'Jobs Waiting Booking' },
  { id: 'Jobs', label: 'Jobs' },
  { id: 'Completed Jobs', label: 'Completed Jobs' },
  { id: 'Invoiced', label: 'Invoiced' },
];

interface PipelineScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const PipelineScreen: React.FC<PipelineScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [activeStage, setActiveStage] = useState<PipelineStage>('Jobs');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Move Stage Modal
  const [moveModalVisible, setMoveModalVisible] = useState(false);
  const [targetJob, setTargetJob] = useState<Job | null>(null);
  const [moving, setMoving] = useState(false);

  // Create Job Modal State
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [creating, setCreating] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  
  // Dropdown UI status
  const [tenantPickerVisible, setTenantPickerVisible] = useState(false);

  // Form Fields
  const [formJobTitle, setFormJobTitle] = useState('');
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
  const [formTenantName, setFormTenantName] = useState('');
  const [formContactPhone, setFormContactPhone] = useState('');
  const [formContactEmail, setFormContactEmail] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formDuration, setFormDuration] = useState('1.5');
  const [formPriority, setFormPriority] = useState<'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'>('NORMAL');
  const [formInitialStage, setFormInitialStage] = useState<PipelineStage>('Quotes');
  const [formAssignedStaffIds, setFormAssignedStaffIds] = useState<number[]>([]);
  const [formDescription, setFormDescription] = useState('');

  // Add Resident Modal inside PipelineScreen
  const [addResidentModalVisible, setAddResidentModalVisible] = useState(false);
  const [savingResident, setSavingResident] = useState(false);

  // Form Fields
  const [resFullName, setResFullName] = useState('');
  const [resPhone, setResPhone] = useState('');
  const [resEmail, setResEmail] = useState('');
  const [resAddress, setResAddress] = useState('');
  const [resNotes, setResNotes] = useState('');
  const [resAvatar, setResAvatar] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [resDocument, setResDocument] = useState<{ uri: string; name: string; type: string } | null>(null);

  // Autocomplete Suggestions State
  const [resAddressSuggestions, setResAddressSuggestions] = useState<any[]>([]);
  const [resShowSuggestions, setResShowSuggestions] = useState(false);

  const handleResAddressChange = async (val: string) => {
    setResAddress(val);
    if (!val || val.length < 3) {
      setResAddressSuggestions([]);
      setResShowSuggestions(false);
      return;
    }
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5`, {
        headers: { 'User-Agent': 'NexusFMSMobileApp/1.0 (contact@nexusfms.com)' }
      });
      const data = await res.json();
      setResAddressSuggestions(data || []);
      setResShowSuggestions(true);
    } catch (e) {
      console.warn('Nominatim error:', e);
    }
  };

  const handleResUseCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Permission to access location was denied.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = location.coords;
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`, {
        headers: { 'User-Agent': 'NexusFMSMobileApp/1.0 (contact@nexusfms.com)' }
      });
      const data = await res.json();
      if (data && data.display_name) {
        setResAddress(data.display_name);
      } else {
        Alert.alert('Reverse Geocode Error', 'Failed to detect address details for current location.');
      }
    } catch (err: any) {
      Alert.alert('GPS Error', err.message || 'Could not get device coordinates. Please type address manually.');
    }
  };

  const handleResPickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant photo gallery permission to upload a profile picture.');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        let fileName = asset.fileName || `avatar_${Date.now()}.jpg`;
        if (!fileName.includes('.')) {
          fileName = `${fileName}.jpg`;
        }
        setResAvatar({
          uri: asset.uri,
          name: fileName,
          type: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handleResPickDocument = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant gallery permissions to select an ID document / agreement.');
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        let fileName = asset.fileName || `document_${Date.now()}.jpg`;
        if (!fileName.includes('.')) {
          fileName = `${fileName}.jpg`;
        }
        setResDocument({
          uri: asset.uri,
          name: fileName,
          type: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handleSaveResident = async () => {
    if (!resFullName.trim()) {
      Alert.alert('Validation Error', 'Full Name is required.');
      return;
    }
    if (!resPhone.trim()) {
      Alert.alert('Validation Error', 'Phone Number is required.');
      return;
    }
    if (!resAddress.trim()) {
      Alert.alert('Validation Error', 'Property Address is required.');
      return;
    }

    setSavingResident(true);
    try {
      const formData = new FormData();
      formData.append('full_name', resFullName.trim());
      formData.append('phone', resPhone.trim());
      formData.append('email', resEmail.trim());
      formData.append('address', resAddress.trim());
      formData.append('notes', resNotes.trim());

      if (resAvatar) {
        formData.append('avatar', {
          uri: resAvatar.uri,
          name: resAvatar.name,
          type: resAvatar.type,
        } as any);
      }
      if (resDocument) {
        formData.append('document', {
          uri: resDocument.uri,
          name: resDocument.name,
          type: resDocument.type,
        } as any);
      }

      await tenantApi.createTenant(formData);
      Alert.alert('Success', 'New Resident created successfully!');
      
      // Fetch updated tenants list from backend
      const updatedTenants = await tenantApi.getTenants();
      setTenants(updatedTenants);

      // Find the newly created tenant by matching name & phone
      const matched = updatedTenants.find(
        (t) => t.full_name.toLowerCase() === resFullName.trim().toLowerCase() && t.phone === resPhone.trim()
      ) || updatedTenants[updatedTenants.length - 1];

      if (matched) {
        setSelectedTenantId(matched.id);
        setFormTenantName(matched.full_name);
        setFormContactPhone(matched.phone);
        setFormContactEmail(matched.email || '');
        setFormAddress(matched.address);
      }

      // Reset form fields
      setResFullName('');
      setResPhone('');
      setResEmail('');
      setResAddress('');
      setResNotes('');
      setResAvatar(null);
      setResDocument(null);

      setAddResidentModalVisible(false);
    } catch (err: any) {
      Alert.alert('Creation Failed', err.message || 'Could not create resident contact.');
    } finally {
      setSavingResident(false);
    }
  };

  // Load Tenants & Technicians
  const loadTenantsAndStaff = useCallback(async () => {
    try {
      const [tenantsData, staffData] = await Promise.all([
        tenantApi.getTenants(),
        staffApi.getStaff(),
      ]);
      setTenants(tenantsData);
      setStaff(staffData);
    } catch (err) {
      console.warn('Failed to load tenants or staff:', err);
    }
  }, []);

  const handleSelectTenant = (tenant: Tenant | null) => {
    if (tenant) {
      setSelectedTenantId(tenant.id);
      setFormTenantName(tenant.full_name);
      setFormContactPhone(tenant.phone);
      setFormContactEmail(tenant.email || '');
      setFormAddress(tenant.address);
    } else {
      setSelectedTenantId(null);
      setFormTenantName('');
      setFormContactPhone('');
      setFormContactEmail('');
      setFormAddress('');
    }
    setTenantPickerVisible(false);
  };

  const handleCreateJob = async () => {
    if (!formJobTitle.trim()) {
      Alert.alert('Validation Error', 'Job Title is required.');
      return;
    }
    if (!formTenantName.trim()) {
      Alert.alert('Validation Error', 'Resident Name is required.');
      return;
    }
    if (!formContactPhone.trim()) {
      Alert.alert('Validation Error', 'Contact Phone Number is required.');
      return;
    }
    if (!formAddress.trim()) {
      Alert.alert('Validation Error', 'Property Address is required.');
      return;
    }

    setCreating(true);
    try {
      const payload = {
        title: formJobTitle.trim(),
        resident_id: selectedTenantId,
        tenantName: formTenantName.trim(),
        contactPhone: formContactPhone.trim(),
        contactEmail: formContactEmail.trim() || null,
        address: formAddress.trim(),
        durationHours: parseFloat(formDuration) || 1.5,
        priority: formPriority,
        pipeline_stage: formInitialStage,
        assignedStaffIds: formAssignedStaffIds,
        description: formDescription.trim() || null,
      };

      await jobsApi.createJob(payload);
      Alert.alert('Success', 'New Work Order / Quote created successfully!');
      
      // Reset Form fields
      setFormJobTitle('');
      setSelectedTenantId(null);
      setFormTenantName('');
      setFormContactPhone('');
      setFormContactEmail('');
      setFormAddress('');
      setFormDuration('1.5');
      setFormPriority('NORMAL');
      setFormInitialStage('Quotes');
      setFormAssignedStaffIds([]);
      setFormDescription('');
      
      setCreateModalVisible(false);
      loadJobs();
    } catch (err: any) {
      Alert.alert('Creation Failed', err.message || 'Could not create work order.');
    } finally {
      setCreating(false);
    }
  };

  useEffect(() => {
    loadTenantsAndStaff();
  }, [loadTenantsAndStaff]);

  const loadJobs = useCallback(async () => {
    setError(null);
    try {
      const data = await jobsApi.getJobs({ section: activeStage });
      setJobs(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load pipeline work orders.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeStage]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const onRefresh = () => {
    setRefreshing(true);
    loadJobs();
  };

  const openMoveModal = (job: Job) => {
    setTargetJob(job);
    setMoveModalVisible(true);
  };

  const handleMoveStage = async (newStage: PipelineStage) => {
    if (!targetJob) return;
    setMoving(true);
    try {
      await jobsApi.moveJobStage(targetJob.id, newStage);
      Alert.alert('Stage Updated', `Moved ${targetJob.jobNumber} to "${newStage}".`);
      setMoveModalVisible(false);
      loadJobs();
    } catch (err: any) {
      Alert.alert('Move Failed', err.message || 'Could not move stage.');
    } finally {
      setMoving(false);
    }
  };

  const handleDeleteJob = (job: Job) => {
    Alert.alert(
      'Delete Work Order',
      `Delete "${job.jobNumber} - ${job.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await jobsApi.deleteJob(job.id);
              Alert.alert('Deleted', `Work order "${job.jobNumber}" has been deleted.`);
              loadJobs();
            } catch (err: any) {
              Alert.alert('Delete Failed', err.message || 'Could not delete work order.');
            }
          },
        },
      ]
    );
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

  const currentStageLabel = STAGES.find((s) => s.id === activeStage)?.label || activeStage;

  return (
    <View style={styles.container}>
      <Header
        title="Workflow Pipeline"
        subtitle={`7-stage operational workflow • ${jobs.length} items`}
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
        rightAction={
          <TouchableOpacity
            style={styles.addWorkBtn}
            onPress={() => setCreateModalVisible(true)}
            activeOpacity={0.7}
          >
            <Plus size={14} color={colors.textInverted} />
            <Text style={styles.addWorkBtnText}>Add Work</Text>
          </TouchableOpacity>
        }
      />

      {/* Stage Selector Horizontal Strip */}
      <View style={styles.stageStripWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stageStrip}>
          {STAGES.map((stage) => {
            const isActive = activeStage === stage.id;
            return (
              <TouchableOpacity
                key={stage.id}
                style={[styles.stageChip, isActive && styles.stageChipActive]}
                onPress={() => setActiveStage(stage.id)}
                activeOpacity={0.7}
              >
                <Text style={[styles.stageChipText, isActive && styles.stageChipTextActive]}>
                  {stage.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.content}>
        <Input
          placeholder={`Search ${currentStageLabel}...`}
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
          <ErrorView message={error} onRetry={loadJobs} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.jobNumber}>{item.jobNumber}</Text>
                  <PriorityBadge priority={item.priority} size="sm" />
                </View>

                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.metaText}>Resident: {item.tenantName}</Text>
                {!!(item.contactEmail) && (
                  <Text style={styles.metaText}>Email: {item.contactEmail}</Text>
                )}
                <Text style={styles.metaText}>Address: {item.address}</Text>

                {item.assignedStaffName && (
                  <Text style={styles.staffAssignedText}>
                    Tech: {item.assignedStaffName} ({item.assignedStaffCode})
                  </Text>
                )}

                {(item.section === 'READY_TO_QUOTE' || item.section === 'Ready to Quote') && (
                  <View style={styles.readyBadge}>
                    <Camera size={12} color="#7c3aed" />
                    <Text style={styles.readyBadgeText}>
                      Ready to Quote {item.customerPhotosCount ? `(${item.customerPhotosCount} Photos)` : ''}
                    </Text>
                  </View>
                )}

                <View style={styles.cardFooter}>
                  <View style={styles.scheduleMeta}>
                    <Calendar size={13} color={colors.textMuted} />
                    <Text style={styles.footerText}>
                      {item.scheduledDate 
                        ? `${formatDate(item.scheduledDate)}${item.scheduledTimeSlot ? ` (${item.scheduledTimeSlot})` : ''}` 
                        : 'Date Pending'}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: spacing.xs }}>
                    <TouchableOpacity
                      style={styles.moveStageBtn}
                      onPress={() => openMoveModal(item)}
                      activeOpacity={0.7}
                    >
                      <ArrowRightLeft size={13} color={colors.primary} />
                      <Text style={styles.moveStageBtnText}>Move Stage</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.moveStageBtn, { backgroundColor: '#fef2f2' }]}
                      onPress={() => handleDeleteJob(item)}
                      activeOpacity={0.7}
                    >
                      <Trash2 size={13} color={colors.danger} />
                      <Text style={[styles.moveStageBtnText, { color: colors.danger }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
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
                title={`No Items in ${currentStageLabel}`}
                message={`There are currently no work orders in the "${currentStageLabel}" column.`}
                actionTitle="Refresh"
                onAction={loadJobs}
              />
            }
          />
        )}
      </View>

      {/* Move Stage Modal */}
      <Modal visible={moveModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Move {targetJob?.jobNumber}</Text>
              <TouchableOpacity onPress={() => setMoveModalVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalInstruction}>Select destination pipeline column:</Text>

            <View style={styles.stageOptionsList}>
              {STAGES.map((s) => {
                const isCurrent =
                  targetJob?.section === s.id ||
                  ((s.id === 'READY_TO_QUOTE' || s.id === 'Ready to Quote') &&
                    (targetJob?.section === 'READY_TO_QUOTE' || targetJob?.section === 'Ready to Quote')) ||
                  ((s.id === 'Invoiced' || s.id === 'Invoice') &&
                    (targetJob?.section === 'Invoiced' || targetJob?.section === 'Invoice'));
                return (
                  <TouchableOpacity
                    key={s.id}
                    style={[styles.stageOptionBtn, isCurrent && styles.stageOptionBtnDisabled]}
                    onPress={() => handleMoveStage(s.id)}
                    disabled={isCurrent || moving}
                  >
                    <Text style={[styles.stageOptionText, isCurrent && styles.stageOptionTextDisabled]}>
                      {s.label} {isCurrent ? '(Current)' : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      {/* Create New Maintenance Quote / Work Order Modal */}
      <Modal visible={createModalVisible} animationType="slide">
        <View style={styles.createModalContainer}>
          {/* Modal Header */}
          <View style={styles.createModalHeader}>
            <Text style={styles.createModalTitle}>Create New Quote / Work Order</Text>
            <TouchableOpacity onPress={() => setCreateModalVisible(false)} disabled={creating}>
              <X size={24} color={colors.textInverted} />
            </TouchableOpacity>
          </View>

          {/* Form ScrollView */}
          <ScrollView contentContainerStyle={styles.createFormContent}>
            {/* Job Title */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Job Title *</Text>
              <Input
                value={formJobTitle}
                onChangeText={setFormJobTitle}
                placeholder="e.g. Repaint Bathroom / AC Duct Swap"
              />
            </View>

            {/* Resident / Tenant Picker row */}
            <View style={styles.formGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.formLabel}>Select Resident / Tenant</Text>
                <TouchableOpacity onPress={() => { handleSelectTenant(null); setAddResidentModalVisible(true); }}>
                  <Text style={styles.clearResidentLink}>+ Clear / Add New</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={styles.tenantSelectorBox}
                onPress={() => setTenantPickerVisible(true)}
                activeOpacity={0.7}
              >
                <Text style={[styles.tenantSelectorText, !selectedTenantId && { color: colors.textMuted }]}>
                  {selectedTenantId
                    ? tenants.find((t) => t.id === selectedTenantId)?.full_name
                    : '-- Choose Existing Resident or Type Below --'}
                </Text>
                <ChevronDown size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Resident Details (Auto-filled or manually typed) */}
            <View style={styles.cardSection}>
              <Text style={styles.sectionHeading}>Resident Contact & Property Details</Text>
              
              <View style={styles.formGroup}>
                <Text style={styles.formSubLabel}>Resident Name *</Text>
                <Input
                  value={formTenantName}
                  onChangeText={setFormTenantName}
                  placeholder="e.g. David Tenant"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formSubLabel}>Contact Phone *</Text>
                <Input
                  value={formContactPhone}
                  onChangeText={setFormContactPhone}
                  placeholder="e.g. 0121 270 2633"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formSubLabel}>Contact Email (Optional)</Text>
                <Input
                  value={formContactEmail}
                  onChangeText={setFormContactEmail}
                  placeholder="e.g. resident@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formSubLabel}>Property Address *</Text>
                <Input
                  value={formAddress}
                  onChangeText={setFormAddress}
                  placeholder="e.g. Flat 4, 12 Baker St, London"
                  multiline
                  style={{ minHeight: 60, textAlignVertical: 'top' }}
                />
              </View>
            </View>

            {/* Duration */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Estimated Duration (Hours)</Text>
              <Input
                value={formDuration}
                onChangeText={setFormDuration}
                placeholder="e.g. 1.5"
                keyboardType="numeric"
              />
            </View>

            {/* Priority Selector */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Priority</Text>
              <View style={styles.formChipsRow}>
                {(['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const).map((p) => {
                  const isActive = formPriority === p;
                  return (
                    <TouchableOpacity
                      key={p}
                      style={[styles.formChip, isActive && styles.formChipActive]}
                      onPress={() => setFormPriority(p)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.formChipText, isActive && styles.formChipTextActive]}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Initial Stage Selector */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Initial Stage</Text>
              <View style={styles.formChipsRow}>
                {[
                  { id: 'Quotes' as PipelineStage, label: 'Quotes' },
                  { id: 'READY_TO_QUOTE' as PipelineStage, label: 'Ready to Quote' },
                  { id: 'Jobs Waiting Booking' as PipelineStage, label: 'Waiting Booking' },
                  { id: 'Jobs' as PipelineStage, label: 'Jobs' },
                ].map((s) => {
                  const isActive = formInitialStage === s.id;
                  return (
                    <TouchableOpacity
                      key={s.id}
                      style={[styles.formChip, isActive && styles.formChipActive]}
                      onPress={() => setFormInitialStage(s.id)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.formChipText, isActive && styles.formChipTextActive]}>
                        {s.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Work Description */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Work Description *</Text>
              <Input
                value={formDescription}
                onChangeText={setFormDescription}
                placeholder="Describe works required (e.g. Repaint whole property, walls, ceilings...)"
                multiline
                style={{ minHeight: 80, textAlignVertical: 'top' }}
              />
            </View>
          </ScrollView>

          {/* Modal Footer Buttons */}
          <View style={styles.createModalFooter}>
            <Button
              title="Cancel"
              onPress={() => setCreateModalVisible(false)}
              variant="outline"
              disabled={creating}
              style={{ flex: 1 }}
            />
            <Button
              title={creating ? "Creating..." : "Create Quote / Job"}
              onPress={handleCreateJob}
              variant="primary"
              loading={creating}
              disabled={creating}
              style={{ flex: 1, marginLeft: spacing.sm }}
            />
          </View>
        </View>
      </Modal>

      {/* Resident Sub-Picker Slide-up Modal */}
      <Modal visible={tenantPickerVisible} animationType="slide" transparent>
        <View style={styles.pickerOverlay}>
          <View style={styles.pickerContent}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Select Resident</Text>
              <TouchableOpacity onPress={() => setTenantPickerVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={tenants}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.pickerItem}
                  onPress={() => handleSelectTenant(item)}
                  activeOpacity={0.7}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickerItemName}>{item.full_name}</Text>
                    <Text style={styles.pickerItemMeta} numberOfLines={1}>
                      {item.phone} • {item.address}
                    </Text>
                  </View>
                  {selectedTenantId === item.id && (
                    <Check size={18} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={styles.divider} />}
              ListEmptyComponent={
                <View style={styles.pickerEmpty}>
                  <Text style={styles.pickerEmptyText}>No residents registered in the database.</Text>
                </View>
              }
              contentContainerStyle={{ paddingBottom: spacing.xl }}
            />
          </View>
        </View>
      </Modal>

      {/* Create New Resident Modal */}
      <Modal visible={addResidentModalVisible} animationType="slide">
        <View style={styles.resModalContainer}>
          {/* Modal Header */}
          <View style={styles.resModalHeader}>
            <Text style={styles.resModalTitle}>Add New Resident</Text>
            <TouchableOpacity onPress={() => setAddResidentModalVisible(false)} disabled={savingResident}>
              <X size={24} color={colors.textInverted} />
            </TouchableOpacity>
          </View>

          {/* Form ScrollView */}
          <ScrollView contentContainerStyle={styles.resFormContent} keyboardShouldPersistTaps="handled">
            {/* Avatar Photo Picker */}
            <View style={styles.avatarPickerWrapper}>
              <TouchableOpacity style={styles.avatarCircleBtn} onPress={handleResPickAvatar} activeOpacity={0.8}>
                {resAvatar ? (
                  <Image source={{ uri: resAvatar.uri }} style={styles.avatarImg} />
                ) : (
                  <User size={32} color={colors.textMuted} />
                )}
                <View style={styles.avatarEditOverlay}>
                  <Text style={styles.avatarEditText}>Photo</Text>
                </View>
              </TouchableOpacity>
              <Text style={styles.avatarPickerLabel}>Resident Profile Photo</Text>
            </View>

            {/* Resident Full Name */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Resident Full Name *</Text>
              <Input
                value={resFullName}
                onChangeText={setResFullName}
                placeholder="e.g. John Doe"
              />
            </View>

            {/* Phone Number */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Phone Number *</Text>
              <Input
                value={resPhone}
                onChangeText={setResPhone}
                placeholder="e.g. 6325412565"
                keyboardType="phone-pad"
              />
            </View>

            {/* Email Address */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email Address (Optional)</Text>
              <Input
                value={resEmail}
                onChangeText={setResEmail}
                placeholder="demoresident@gmail.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Property Address with GPS/Autocompletes */}
            <View style={styles.formGroup}>
              <View style={styles.addressLabelRow}>
                <Text style={styles.formLabel}>Property Address *</Text>
                <TouchableOpacity onPress={handleResUseCurrentLocation} activeOpacity={0.7}>
                  <Text style={styles.gpsLinkText}>📍 Use GPS</Text>
                </TouchableOpacity>
              </View>
              <Input
                value={resAddress}
                onChangeText={handleResAddressChange}
                placeholder="e.g. 129, shivam appartment, Indore"
              />

              {/* Suggestions dropdown */}
              {resShowSuggestions && resAddressSuggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  {resAddressSuggestions.map((item, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.suggestionItem}
                      onPress={() => {
                        setResAddress(item.display_name);
                        setResShowSuggestions(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.suggestionText} numberOfLines={1}>
                        {item.display_name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Notes / Instructions */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Notes & Access Info</Text>
              <Input
                value={resNotes}
                onChangeText={setResNotes}
                placeholder="e.g. gate code first meet security card"
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Document upload box */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Agreement / ID Document</Text>
              <TouchableOpacity
                style={styles.docPickerBox}
                onPress={handleResPickDocument}
                activeOpacity={0.8}
              >
                {resDocument ? (
                  <View style={styles.pickedDocRow}>
                    <Check size={16} color="#059669" />
                    <Text style={styles.pickedDocName} numberOfLines={1}>
                      {resDocument.name}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.pickerPlaceholderRow}>
                    <Plus size={16} color={colors.textMuted} />
                    <Text style={styles.pickerPlaceholderText}>Upload Agreement Image</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Modal Footer Buttons */}
          <View style={styles.resModalFooter}>
            <Button
              title="Cancel"
              onPress={() => setAddResidentModalVisible(false)}
              variant="outline"
              disabled={savingResident}
              style={{ flex: 1 }}
            />
            <Button
              title={savingResident ? "Saving..." : "Save Resident"}
              onPress={handleSaveResident}
              variant="primary"
              loading={savingResident}
              disabled={savingResident}
              style={{ flex: 1, marginLeft: spacing.sm }}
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
  stageStripWrapper: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stageStrip: {
    paddingHorizontal: spacing.base,
    gap: spacing.xs,
  },
  stageChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: spacing.borderRadius.full,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stageChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stageChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  stageChipTextActive: {
    color: colors.textInverted,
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
  },
  metaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  staffAssignedText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.accentDark,
    marginTop: 2,
  },
  readyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f5f3ff',
    borderWidth: 1,
    borderColor: '#ddd6fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: spacing.borderRadius.sm,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  readyBadgeText: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: '#7c3aed',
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
  scheduleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  moveStageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: spacing.borderRadius.sm,
  },
  moveStageBtnText: {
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
    marginBottom: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  modalInstruction: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  stageOptionsList: {
    gap: spacing.sm,
  },
  stageOptionBtn: {
    paddingVertical: 14,
    paddingHorizontal: spacing.base,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stageOptionBtnDisabled: {
    opacity: 0.4,
    backgroundColor: colors.surfaceHighlight,
  },
  stageOptionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  stageOptionTextDisabled: {
    color: colors.textMuted,
  },
  addWorkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: spacing.borderRadius.sm,
    gap: 4,
  },
  addWorkBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  createModalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  createModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  createModalTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
    flex: 1,
  },
  createFormContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  formLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  formSubLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  clearResidentLink: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  tenantSelectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
  },
  tenantSelectorText: {
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
    flex: 1,
  },
  cardSection: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...spacing.shadows.sm,
  },
  sectionHeading: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.md,
  },
  formChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  formChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  formChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  formChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  formChipTextActive: {
    color: colors.textInverted,
  },
  noStaffText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  techCheckboxGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  techCheckCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    width: '48%',
    gap: 8,
  },
  techCheckCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#f0f9ff',
  },
  formCheckbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCheckboxSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  techCheckName: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    flex: 1,
  },
  createModalFooter: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: spacing.xl,
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  pickerContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: spacing.borderRadius.xl,
    borderTopRightRadius: spacing.borderRadius.xl,
    maxHeight: '80%',
    padding: spacing.base,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  pickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  pickerItemName: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  pickerItemMeta: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  pickerEmpty: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  pickerEmptyText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  divider: {
    height: 1,
    backgroundColor: colors.surfaceHighlight,
  },
  resModalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  resModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resModalTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
    flex: 1,
  },
  resFormContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  avatarPickerWrapper: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarCircleBtn: {
    width: 85,
    height: 85,
    borderRadius: 42.5,
    backgroundColor: colors.surfaceHighlight,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarEditOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 32, 74, 0.5)',
    paddingVertical: 2,
    alignItems: 'center',
  },
  avatarEditText: {
    fontSize: 8,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  avatarPickerLabel: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    marginTop: 6,
  },
  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  gpsLinkText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  suggestionsContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    marginTop: spacing.xs,
    maxHeight: 120,
  },
  suggestionItem: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceHighlight,
  },
  suggestionText: {
    fontSize: 11,
    color: colors.textPrimary,
  },
  docPickerBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickedDocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pickedDocName: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#059669',
  },
  pickerPlaceholderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pickerPlaceholderText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  resModalFooter: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: spacing.xl,
  },
});

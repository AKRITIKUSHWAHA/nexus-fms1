import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  ScrollView,
  Alert,
  Linking,
  Image,
} from 'react-native';
import { ShieldCheck, Phone, Mail, Clock, Calendar, Star, Plus, X, ChevronDown, Check, MapPin, ExternalLink, User, Pencil, Trash2, Navigation } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { staffApi } from '../../api/staffApi';
import { API_BASE_URL } from '../../api/apiClient';
import { StaffProfile } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, Button, EmptyState, ErrorView } from '../../components/common';
import { makePhoneCall } from '../../utils/nativeActions';

const getMediaUrl = (path?: string | null) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const baseUrl = API_BASE_URL.replace('/api/v1', '');
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

const safeParseJsonArray = (input: any, defaultVal: string[] = []): string[] => {
  if (!input) return defaultVal;
  let parsed = input;
  if (typeof input === 'string') {
    try {
      let cleaned = input;
      let previous = '';
      while (typeof cleaned === 'string' && cleaned !== previous) {
        previous = cleaned;
        try {
          const res = JSON.parse(cleaned);
          cleaned = res;
        } catch {
          if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
            cleaned = cleaned.slice(1, -1);
          } else {
            break;
          }
        }
      }
      if (typeof cleaned === 'string') {
        if (cleaned.trim().startsWith('[') && cleaned.trim().endsWith(']')) {
          parsed = JSON.parse(cleaned);
        } else {
          parsed = cleaned.split(',').map(s => s.trim());
        }
      } else {
        parsed = cleaned;
      }
    } catch {
      return defaultVal;
    }
  }
  if (Array.isArray(parsed)) {
    return parsed.map(item => String(item).replace(/[\\'"\[\]]/g, '').trim()).filter(Boolean);
  }
  return defaultVal;
};

const formatWorkingDays = (days: any) => {
  if (!days) return 'Mon - Fri';
  const arr = safeParseJsonArray(days, []);
  if (arr.length === 0) return 'Mon - Fri';
  return arr.join(', ');
};

const parse24hTo12h = (timeStr: string) => {
  if (!timeStr) return { time: '08:00', ampm: 'AM' as const };
  const parts = timeStr.split(':');
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1] || '00';
  
  if (isNaN(hours)) hours = 8;
  const ampm = hours >= 12 ? ('PM' as const) : ('AM' as const);
  hours = hours % 12;
  if (hours === 0) hours = 12;
  
  const paddedHours = String(hours).padStart(2, '0');
  return { time: `${paddedHours}:${minutes}`, ampm };
};

const convert12hTo24h = (time: string, ampm: string) => {
  const parts = (time || '08:00').split(':');
  let hours = parseInt(parts[0], 10);
  const minutes = parts[1] || '00';
  
  if (isNaN(hours)) hours = 8;
  if (ampm === 'PM' && hours !== 12) {
    hours += 12;
  } else if (ampm === 'AM' && hours === 12) {
    hours = 0;
  }
  
  const paddedHours = String(hours).padStart(2, '0');
  return `${paddedHours}:${minutes}:00`;
};

interface StaffDirectoryScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const StaffDirectoryScreen: React.FC<StaffDirectoryScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Create Staff Modal State
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState('Maintenance Technician');
  const [formPhone, setFormPhone] = useState('');
  const [formWorkingDays, setFormWorkingDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [formStartTime, setFormStartTime] = useState('08:00');
  const [formEndTime, setFormEndTime] = useState('05:00');
  const [startTimeAmPm, setStartTimeAmPm] = useState<'AM' | 'PM'>('AM');
  const [endTimeAmPm, setEndTimeAmPm] = useState<'AM' | 'PM'>('PM');
  const [formColor, setFormColor] = useState('#009bf2');
  const [formHomeAddress, setFormHomeAddress] = useState('');
  const [formHomePostcode, setFormHomePostcode] = useState('');
  const [formAvatar, setFormAvatar] = useState<{ uri: string; name: string; type: string } | null>(null);

  // Address Suggestions State
  const [addressSuggestions, setAddressSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Edit Staff Modal State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editStaff, setEditStaff] = useState<StaffProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState('Maintenance Technician');
  const [editWorkingDays, setEditWorkingDays] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [editStartTime, setEditStartTime] = useState('08:00');
  const [editEndTime, setEditEndTime] = useState('05:00');
  const [editStartTimeAmPm, setEditStartTimeAmPm] = useState<'AM' | 'PM'>('AM');
  const [editEndTimeAmPm, setEditEndTimeAmPm] = useState<'AM' | 'PM'>('PM');
  const [editColor, setEditColor] = useState('#009bf2');
  const [editHomeAddress, setEditHomeAddress] = useState('');
  const [editHomePostcode, setEditHomePostcode] = useState('');
  const [editAvatar, setEditAvatar] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [editExistingAvatar, setEditExistingAvatar] = useState<string | null>(null);
  const [editAddressSuggestions, setEditAddressSuggestions] = useState<any[]>([]);
  const [editShowSuggestions, setEditShowSuggestions] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);

  const openEditStaff = (member: StaffProfile) => {
    setEditStaff(member);
    setEditName(member.name || '');
    setEditEmail(member.email || '');
    setEditPhone(member.phone || '');
    setEditRole(member.role || 'Maintenance Technician');
    
    // Parse working days safely
    const parsedDays = safeParseJsonArray(member.workingDays, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    setEditWorkingDays(parsedDays);

    const start12 = parse24hTo12h(member.workingHours?.start || '08:00');
    setEditStartTime(start12.time);
    setEditStartTimeAmPm(start12.ampm);

    const end12 = parse24hTo12h(member.workingHours?.end || '17:00');
    setEditEndTime(end12.time);
    setEditEndTimeAmPm(end12.ampm);

    setEditHomeAddress(member.homeAddress || '');
    setEditHomePostcode((member as any).homePostcode || (member as any).home_postcode || '');
    setEditColor(member.color || '#009bf2');
    setEditExistingAvatar(member.avatarUrl || (member as any).avatar_url || null);
    setEditAvatar(null);
    setEditAddressSuggestions([]);
    setEditShowSuggestions(false);
    setEditModalVisible(true);
  };

  const handlePickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant photo gallery permission to upload an avatar.');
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
        setFormAvatar({
          uri: asset.uri,
          name: asset.fileName || `avatar_${Date.now()}.jpg`,
          type: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handlePickEditAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant photo gallery permission to upload an avatar.');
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
        setEditAvatar({
          uri: asset.uri,
          name: asset.fileName || `avatar_${Date.now()}.jpg`,
          type: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handleToggleDay = (day: string) => {
    if (formWorkingDays.includes(day)) {
      if (formWorkingDays.length <= 1) {
        Alert.alert('Warning', 'At least one working day must be selected.');
        return;
      }
      setFormWorkingDays(formWorkingDays.filter((d) => d !== day));
    } else {
      setFormWorkingDays([...formWorkingDays, day]);
    }
  };

  const handleToggleEditDay = (day: string) => {
    if (editWorkingDays.includes(day)) {
      if (editWorkingDays.length <= 1) {
        Alert.alert('Warning', 'At least one working day must be selected.');
        return;
      }
      setEditWorkingDays(editWorkingDays.filter((d) => d !== day));
    } else {
      setEditWorkingDays([...editWorkingDays, day]);
    }
  };

  const handleEditAddressChange = async (val: string) => {
    setEditHomeAddress(val);
    if (!val || val.length < 3) {
      setEditAddressSuggestions([]);
      setEditShowSuggestions(false);
      return;
    }
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5&addressdetails=1`, {
        headers: { 'User-Agent': 'NexusFMSMobileApp/1.0 (contact@nexusfms.com)' }
      });
      const data = await res.json();
      setEditAddressSuggestions(data || []);
      setEditShowSuggestions(true);
    } catch (e) {
      console.warn('Nominatim error:', e);
    }
  };

  const handleEditUseCurrentLocation = async () => {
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
        setEditHomeAddress(data.display_name);
        if (data.address?.postcode) {
          setEditHomePostcode(data.address.postcode);
        }
      } else {
        Alert.alert('Reverse Geocode Error', 'Failed to detect address details for current location.');
      }
    } catch (err: any) {
      Alert.alert('GPS Error', err.message || 'Could not get device coordinates.');
    }
  };

  const handleUpdateStaff = async () => {
    if (!editStaff) return;
    if (!editName.trim()) {
      Alert.alert('Validation', 'Full name is required.');
      return;
    }
    setEditSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('full_name', editName.trim());
      formData.append('email', editEmail.trim());
      formData.append('phone', editPhone.trim());
      formData.append('role', editRole.trim());
      formData.append('workingDays', JSON.stringify(editWorkingDays));
      formData.append('startTime', convert12hTo24h(editStartTime, editStartTimeAmPm));
      formData.append('endTime', convert12hTo24h(editEndTime, editEndTimeAmPm));
      formData.append('home_address', editHomeAddress.trim());
      formData.append('home_postcode', editHomePostcode.trim());
      formData.append('color', editColor);

      if (editAvatar) {
        formData.append('avatar', {
          uri: editAvatar.uri,
          name: editAvatar.name || `avatar_${Date.now()}.jpg`,
          type: editAvatar.type || 'image/jpeg',
        } as any);
      }

      await staffApi.updateStaff(editStaff.id, formData);
      Alert.alert('Updated', 'Staff member details updated successfully.');
      setEditModalVisible(false);
      loadStaff();
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not update staff member.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteStaff = (member: StaffProfile) => {
    Alert.alert(
      'Delete Staff Member',
      `Are you sure you want to delete "${member.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await staffApi.deleteStaff(member.id);
              Alert.alert('Deleted', `"${member.name}" has been removed.`);
              loadStaff();
            } catch (err: any) {
              Alert.alert('Delete Failed', err.message || 'Could not delete staff member.');
            }
          },
        },
      ]
    );
  };

  const handleAddressChange = async (val: string) => {
    setFormHomeAddress(val);
    if (!val || val.length < 3) {
      setAddressSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5&addressdetails=1`, {
        headers: { 'User-Agent': 'NexusFMSMobileApp/1.0 (contact@nexusfms.com)' }
      });
      const data = await res.json();
      setAddressSuggestions(data || []);
      setShowSuggestions(true);
    } catch (e) {
      console.warn('Nominatim error:', e);
    }
  };

  const handleUseCurrentLocation = async () => {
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
        setFormHomeAddress(data.display_name);
        const postcode = data.address?.postcode || '';
        setFormHomePostcode(postcode);
      } else {
        Alert.alert('Reverse Geocode Error', 'Failed to detect address details for current location.');
      }
    } catch (err: any) {
      Alert.alert('GPS Error', err.message || 'Could not get device coordinates. Please type address manually.');
    }
  };

  const handleCreateStaff = async () => {
    if (!formName.trim()) {
      Alert.alert('Validation Error', 'Full Name is required.');
      return;
    }
    if (!formPhone.trim()) {
      Alert.alert('Validation Error', 'Phone Number is required.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('full_name', formName.trim());
      formData.append('email', formEmail.trim());
      if (formPassword.trim()) {
        formData.append('password', formPassword.trim());
      }
      formData.append('phone', formPhone.trim());
      formData.append('role_title', formRole.trim() || 'Maintenance Technician');
      formData.append('color', formColor);
      formData.append('workingDays', JSON.stringify(formWorkingDays));
      formData.append('startTime', convert12hTo24h(formStartTime, startTimeAmPm));
      formData.append('endTime', convert12hTo24h(formEndTime, endTimeAmPm));
      
      if (formHomeAddress.trim()) {
        formData.append('home_address', formHomeAddress.trim());
      }
      if (formHomePostcode.trim()) {
        formData.append('home_postcode', formHomePostcode.trim());
      }
      if (formAvatar) {
        formData.append('avatar', {
          uri: formAvatar.uri,
          name: formAvatar.name,
          type: formAvatar.type,
        } as any);
      }

      await staffApi.createStaff(formData);
      Alert.alert('Success', 'New Staff Member / Technician created successfully!');
      
      // Reset form
      setFormName('');
      setFormEmail('');
      setFormPassword('');
      setFormRole('Maintenance Technician');
      setFormPhone('');
      setFormWorkingDays(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
      setFormStartTime('08:00');
      setFormEndTime('05:00');
      setStartTimeAmPm('AM');
      setEndTimeAmPm('PM');
      setFormColor('#009bf2');
      setFormHomeAddress('');
      setFormHomePostcode('');
      setFormAvatar(null);

      setCreateModalVisible(false);
      loadStaff();
    } catch (err: any) {
      Alert.alert('Creation Failed', err.message || 'Could not create staff profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleDay = (day: string) => {
    if (formWorkingDays.includes(day)) {
      setFormWorkingDays((prev) => prev.filter((d) => d !== day));
    } else {
      setFormWorkingDays((prev) => [...prev, day]);
    }
  };

  const loadStaff = useCallback(async () => {
    setError(null);
    try {
      const data = await staffApi.getStaff();
      setStaff(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load staff directory.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const onRefresh = () => {
    setRefreshing(true);
    loadStaff();
  };

  const filtered = staff.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      (s.staffCode && s.staffCode.toLowerCase().includes(q)) ||
      (s.email && s.email.toLowerCase().includes(q))
    );
  });

  return (
    <View style={styles.container}>
      <Header
        title="Staff & Technicians"
        subtitle={`${staff.length} active staff members`}
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
        rightAction={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setCreateModalVisible(true)}
            activeOpacity={0.7}
          >
            <Plus size={14} color={colors.textInverted} />
            <Text style={styles.addBtnText}>Add Staff</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        <Input
          placeholder="Search staff by name or code..."
          value={search}
          onChangeText={setSearch}
          isSearch
          containerStyle={styles.searchContainer}
        />

        {loading ? (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loaderText}>Loading staff directory...</Text>
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadStaff} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.avatar,
                      { backgroundColor: item.color || colors.accent, overflow: 'hidden' },
                    ]}
                  >
                    {(item.avatarUrl || (item as any).avatar_url) ? (
                      <Image
                        source={{ uri: getMediaUrl(item.avatarUrl || (item as any).avatar_url) }}
                        style={{ width: '100%', height: '100%' }}
                      />
                    ) : (
                      <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.name}</Text>
                    <View style={styles.roleStatusRow}>
                      <Text style={styles.role}>{item.role}</Text>
                      {item.dutyStatus === 'BUSY' ? (
                        <View style={[styles.statusBadge, styles.statusBadgeBusy]}>
                          <Text style={styles.statusBadgeTextBusy}>Busy</Text>
                        </View>
                      ) : item.dutyStatus === 'BREAK' ? (
                        <View style={[styles.statusBadge, styles.statusBadgeBreak]}>
                          <Text style={styles.statusBadgeTextBreak}>Break</Text>
                        </View>
                      ) : (
                        <View style={[styles.statusBadge, styles.statusBadgeAvailable]}>
                          <Text style={styles.statusBadgeTextAvailable}>On Duty</Text>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={styles.codeBadge}>
                    <Text style={styles.codeBadgeText}>{item.staffCode}</Text>
                  </View>
                </View>

                {/* Shift Details */}
                <View style={styles.shiftDetailsRow}>
                  <View style={styles.shiftMetaItem}>
                    <Clock size={13} color={colors.textMuted} />
                    <Text style={styles.shiftMetaText}>
                      {item.workingHours?.start || '08:00'} - {item.workingHours?.end || '17:00'}
                    </Text>
                  </View>

                  {item.workingDays && (
                    <View style={styles.shiftMetaItem}>
                      <Calendar size={13} color={colors.textMuted} />
                      <Text style={styles.shiftMetaText}>
                        {formatWorkingDays(item.workingDays)}
                      </Text>
                    </View>
                  )}
                </View>

                {item.homeAddress ? (
                  <View style={styles.addressMetaRow}>
                    <MapPin size={13} color={colors.textMuted} />
                    <Text style={styles.addressMetaText} numberOfLines={1}>
                      {item.homeAddress}
                    </Text>
                    <TouchableOpacity
                      onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.homeAddress!)}`)}
                      style={styles.mapIconLink}
                      activeOpacity={0.7}
                    >
                      <ExternalLink size={12} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                ) : null}

                {/* Contacts & Calling */}
                <View style={styles.cardFooter}>
                  <Text style={styles.emailText} numberOfLines={1}>
                    {item.email}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', gap: spacing.xs, justifyContent: 'flex-end', marginTop: spacing.sm }}>
                  {item.phone ? (
                    <TouchableOpacity
                      style={styles.callBtn}
                      onPress={() => makePhoneCall(item.phone)}
                      activeOpacity={0.7}
                    >
                      <Phone size={13} color={colors.primary} />
                      <Text style={styles.callBtnText}>Call</Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    style={[styles.callBtn, { backgroundColor: '#eff6ff' }]}
                    onPress={() => openEditStaff(item)}
                    activeOpacity={0.7}
                  >
                    <Pencil size={13} color="#2563eb" />
                    <Text style={[styles.callBtnText, { color: '#2563eb' }]}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.callBtn, { backgroundColor: '#fef2f2' }]}
                    onPress={() => handleDeleteStaff(item)}
                    activeOpacity={0.7}
                  >
                    <Trash2 size={13} color={colors.danger} />
                    <Text style={[styles.callBtnText, { color: colors.danger }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <EmptyState
                title="No Staff Found"
                message="No staff members match your search query."
              />
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            }
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>

      {/* Create Staff Member Modal */}
      <Modal visible={createModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Staff Member</Text>
            <TouchableOpacity onPress={() => setCreateModalVisible(false)} disabled={submitting}>
              <X size={24} color={colors.textInverted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.createFormContent} keyboardShouldPersistTaps="handled">
            {/* Avatar Picker */}
            <View style={styles.avatarPickerWrapper}>
              <TouchableOpacity style={styles.avatarCircleBtn} onPress={handlePickAvatar} activeOpacity={0.8}>
                {formAvatar ? (
                  <Image source={{ uri: formAvatar.uri }} style={styles.avatarImg} />
                ) : (
                  <View style={{ alignItems: 'center' }}>
                    <User size={30} color={colors.textMuted} />
                    <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 4 }}>Add Photo</Text>
                  </View>
                )}
                <View style={styles.avatarEditOverlay}>
                  <Text style={styles.avatarEditText}>PHOTO</Text>
                </View>
              </TouchableOpacity>
              <Text style={styles.avatarPickerLabel}>Profile Picture</Text>
            </View>

            {/* Basic Info */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Full Name *</Text>
              <Input
                value={formName}
                onChangeText={setFormName}
                placeholder="e.g. John Smith"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email Address *</Text>
              <Input
                value={formEmail}
                onChangeText={setFormEmail}
                placeholder="e.g. john@nexusfms.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Account Password *</Text>
              <Input
                value={formPassword}
                onChangeText={setFormPassword}
                placeholder="Minimum 6 characters"
                secureTextEntry
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Phone Number</Text>
              <Input
                value={formPhone}
                onChangeText={setFormPhone}
                placeholder="e.g. 07123456789"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Role / Trade Title</Text>
              <Input
                value={formRole}
                onChangeText={setFormRole}
                placeholder="e.g. Electrician, Plumber"
              />
              <View style={styles.roleChipsRow}>
                {['Maintenance Technician', 'Electrician', 'Plumber', 'HVAC Specialist', 'Locksmith', 'Painter'].map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    style={[
                      styles.roleChip,
                      formRole === preset && styles.roleChipActive
                    ]}
                    onPress={() => setFormRole(preset)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.roleChipText, formRole === preset && styles.roleChipTextActive]}>
                      {preset}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Working Days */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Working Days</Text>
              <View style={styles.daysChipsRow}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                  const active = formWorkingDays.includes(day);
                  return (
                    <TouchableOpacity
                      key={day}
                      style={[styles.dayChip, active && styles.dayChipActive]}
                      onPress={() => handleToggleDay(day)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Shift Times */}
            <View style={styles.rowGroup}>
              <View style={{ flex: 1 }}>
                <Text style={styles.formLabel}>Shift Start Time</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Input
                    value={formStartTime}
                    onChangeText={setFormStartTime}
                    placeholder="08:00"
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                  />
                  <TouchableOpacity
                    style={[
                      styles.ampmButton,
                      startTimeAmPm === 'AM' ? styles.ampmButtonActive : null
                    ]}
                    onPress={() => setStartTimeAmPm(startTimeAmPm === 'AM' ? 'PM' : 'AM')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.ampmButtonText, startTimeAmPm === 'AM' && styles.ampmButtonTextActive]}>
                      {startTimeAmPm}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Text style={styles.formLabel}>Shift End Time</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Input
                    value={formEndTime}
                    onChangeText={setFormEndTime}
                    placeholder="05:00"
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                  />
                  <TouchableOpacity
                    style={[
                      styles.ampmButton,
                      endTimeAmPm === 'AM' ? styles.ampmButtonActive : null
                    ]}
                    onPress={() => setEndTimeAmPm(endTimeAmPm === 'AM' ? 'PM' : 'AM')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.ampmButtonText, endTimeAmPm === 'AM' && styles.ampmButtonTextActive]}>
                      {endTimeAmPm}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Location & Routing */}
            <View style={styles.routingCard}>
              <Text style={styles.routingHeading}>📍 Home Location for Smart Proximity Routing</Text>
              
              <View style={styles.formGroup}>
                <View style={styles.addressLabelRow}>
                  <Text style={styles.formSubLabel}>Home Address</Text>
                  <TouchableOpacity onPress={handleUseCurrentLocation} activeOpacity={0.7}>
                    <Text style={styles.gpsLinkText}>📍 Use GPS</Text>
                  </TouchableOpacity>
                </View>
                <Input
                  value={formHomeAddress}
                  onChangeText={handleAddressChange}
                  placeholder="e.g. 12 Baker Street, London"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formSubLabel}>Home Postcode</Text>
                <Input
                  value={formHomePostcode}
                  onChangeText={setFormHomePostcode}
                  placeholder="e.g. W1U 6TY"
                />
              </View>
            </View>

            {/* Calendar Color */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Calendar Theme Color</Text>
              <View style={styles.colorPaletteRow}>
                {['#009bf2', '#059669', '#7c3aed', '#ea580c', '#e11d48', '#0891b2', '#4f46e5'].map((hex) => (
                  <TouchableOpacity
                    key={hex}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: hex },
                      formColor === hex && styles.colorCircleActive
                    ]}
                    onPress={() => setFormColor(hex)}
                    activeOpacity={0.7}
                  >
                    {formColor === hex && <Check size={14} color="#fff" />}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          {/* Modal Footer Buttons */}
          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={() => setCreateModalVisible(false)}
              variant="outline"
              disabled={submitting}
              style={{ flex: 1 }}
            />
            <Button
              title={submitting ? "Saving..." : "Save Staff Member"}
              onPress={handleCreateStaff}
              variant="primary"
              loading={submitting}
              disabled={submitting}
              style={{ flex: 1, marginLeft: spacing.sm }}
            />
          </View>
        </View>
      </Modal>

      {/* Edit Staff Member Modal */}
      <Modal visible={editModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Staff Member</Text>
            <TouchableOpacity onPress={() => setEditModalVisible(false)} disabled={editSubmitting}>
              <X size={24} color={colors.textInverted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.createFormContent} keyboardShouldPersistTaps="handled">
            {/* Avatar Picker */}
            <View style={styles.avatarPickerWrapper}>
              <TouchableOpacity style={styles.avatarCircleBtn} onPress={handlePickEditAvatar} activeOpacity={0.8}>
                {editAvatar ? (
                  <Image source={{ uri: editAvatar.uri }} style={styles.avatarImg} />
                ) : editExistingAvatar ? (
                  <Image source={{ uri: getMediaUrl(editExistingAvatar) }} style={styles.avatarImg} />
                ) : (
                  <View style={{ alignItems: 'center' }}>
                    <User size={30} color={colors.textMuted} />
                    <Text style={{ fontSize: 9, color: colors.textMuted, marginTop: 4 }}>Add Photo</Text>
                  </View>
                )}
                <View style={styles.avatarEditOverlay}>
                  <Text style={styles.avatarEditText}>PHOTO</Text>
                </View>
              </TouchableOpacity>
              <Text style={styles.avatarPickerLabel}>Profile Picture</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Full Name *</Text>
              <Input value={editName} onChangeText={setEditName} placeholder="Full name" />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email Address</Text>
              <Input
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="e.g. staff@nexusfms.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Phone Number</Text>
              <Input value={editPhone} onChangeText={setEditPhone} placeholder="Phone number" keyboardType="phone-pad" />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Role / Trade Title</Text>
              <Input value={editRole} onChangeText={setEditRole} placeholder="Maintenance Technician" />
              <View style={styles.roleChipsRow}>
                {['Maintenance Technician', 'Electrician', 'Plumber', 'HVAC Specialist', 'Locksmith', 'Painter'].map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    style={[
                      styles.roleChip,
                      editRole === preset && styles.roleChipActive
                    ]}
                    onPress={() => setEditRole(preset)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.roleChipText, editRole === preset && styles.roleChipTextActive]}>
                      {preset}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Working Days */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Working Days</Text>
              <View style={styles.daysChipsRow}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                  const active = editWorkingDays.includes(day);
                  return (
                    <TouchableOpacity
                      key={day}
                      style={[styles.dayChip, active && styles.dayChipActive]}
                      onPress={() => handleToggleEditDay(day)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                        {day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Shift Times */}
            <View style={styles.rowGroup}>
              <View style={{ flex: 1 }}>
                <Text style={styles.formLabel}>Shift Start Time</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Input
                    value={editStartTime}
                    onChangeText={setEditStartTime}
                    placeholder="08:00"
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                  />
                  <TouchableOpacity
                    style={[
                      styles.ampmButton,
                      editStartTimeAmPm === 'AM' ? styles.ampmButtonActive : null
                    ]}
                    onPress={() => setEditStartTimeAmPm(editStartTimeAmPm === 'AM' ? 'PM' : 'AM')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.ampmButtonText, editStartTimeAmPm === 'AM' && styles.ampmButtonTextActive]}>
                      {editStartTimeAmPm}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <Text style={styles.formLabel}>Shift End Time</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Input
                    value={editEndTime}
                    onChangeText={setEditEndTime}
                    placeholder="05:00"
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                  />
                  <TouchableOpacity
                    style={[
                      styles.ampmButton,
                      editEndTimeAmPm === 'AM' ? styles.ampmButtonActive : null
                    ]}
                    onPress={() => setEditEndTimeAmPm(editEndTimeAmPm === 'AM' ? 'PM' : 'AM')}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.ampmButtonText, editEndTimeAmPm === 'AM' && styles.ampmButtonTextActive]}>
                      {editEndTimeAmPm}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Location & Routing */}
            <View style={styles.routingCard}>
              <Text style={styles.routingHeading}>📍 Home Location for Smart Proximity Routing</Text>
              
              <View style={styles.formGroup}>
                <View style={styles.addressLabelRow}>
                  <Text style={styles.formSubLabel}>Home Address</Text>
                  <TouchableOpacity onPress={handleEditUseCurrentLocation} activeOpacity={0.7}>
                    <Text style={styles.gpsLinkText}>📍 Use GPS</Text>
                  </TouchableOpacity>
                </View>
                <Input
                  value={editHomeAddress}
                  onChangeText={handleEditAddressChange}
                  placeholder="e.g. 12 Baker Street, London"
                />
                
                {/* Suggestions List */}
                {editShowSuggestions && editAddressSuggestions.length > 0 && (
                  <View style={styles.suggestionsContainer}>
                    {editAddressSuggestions.map((item, idx) => (
                      <TouchableOpacity
                        key={idx}
                        style={styles.suggestionItem}
                        onPress={() => {
                          setEditHomeAddress(item.display_name);
                          setEditHomePostcode(item.address?.postcode || '');
                          setEditShowSuggestions(false);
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

              <View style={styles.formGroup}>
                <Text style={styles.formSubLabel}>Home Postcode</Text>
                <Input
                  value={editHomePostcode}
                  onChangeText={setEditHomePostcode}
                  placeholder="e.g. W1U 6TY"
                />
              </View>
            </View>

            {/* Calendar Color */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Calendar Theme Color</Text>
              <View style={styles.colorPaletteRow}>
                {['#009bf2', '#059669', '#7c3aed', '#ea580c', '#e11d48', '#0891b2', '#4f46e5'].map((hex) => (
                  <TouchableOpacity
                    key={hex}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: hex },
                      editColor === hex && styles.colorCircleActive
                    ]}
                    onPress={() => setEditColor(hex)}
                    activeOpacity={0.7}
                  >
                    {editColor === hex && <Check size={14} color="#fff" />}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <Button title="Cancel" onPress={() => setEditModalVisible(false)} variant="outline" disabled={editSubmitting} style={{ flex: 1 }} />
            <Button
              title={editSubmitting ? 'Saving...' : 'Save Changes'}
              onPress={handleUpdateStaff}
              variant="primary"
              loading={editSubmitting}
              disabled={editSubmitting}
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
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: spacing.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  name: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  role: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  codeBadge: {
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: spacing.borderRadius.xs,
  },
  codeBadgeText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  shiftDetailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },
  shiftMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  shiftMetaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
  },
  emailText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    flex: 1,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: spacing.borderRadius.sm,
  },
  callBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  loaderWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  loaderText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  roleStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: spacing.borderRadius.xs,
    borderWidth: 0.5,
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
  statusBadgeTextAvailable: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: '#065f46',
  },
  statusBadgeTextBusy: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: '#92400e',
  },
  statusBadgeTextBreak: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: '#075985',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: spacing.borderRadius.sm,
    gap: 4,
  },
  addBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
    flex: 1,
  },
  formContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  avatarPickerWrapper: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatarCircleBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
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
  rowGroup: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  daysChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  dayChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  dayChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayChipText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  dayChipTextActive: {
    color: colors.textInverted,
  },
  routingCard: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
    ...spacing.shadows.sm,
  },
  routingHeading: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: '#312e81',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  routingSub: {
    fontSize: 9,
    color: '#4f46e5',
    marginBottom: spacing.md,
  },
  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  gpsLinkText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  ampmButton: {
    backgroundColor: colors.surfaceHighlight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 50,
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
  },
  ampmButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  ampmButtonText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  ampmButtonTextActive: {
    color: colors.textInverted,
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
  modalFooter: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: spacing.xl,
  },
  addressMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },
  addressMetaText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    flex: 1,
  },
  mapIconLink: {
    padding: 2,
    marginLeft: 4,
  },
  createFormContent: {
    padding: spacing.base,
    paddingBottom: spacing.xxl,
  },
  roleChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  roleChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: spacing.borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  roleChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  roleChipTextActive: {
    color: colors.textInverted,
    fontWeight: typography.weights.bold,
  },
  colorPaletteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorCircleActive: {
    borderWidth: 2.5,
    borderColor: colors.textPrimary,
    transform: [{ scale: 1.1 }],
  },
});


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
import { User, Phone, MapPin, Navigation, Plus, X, ChevronDown, Check, ExternalLink, Pencil, Trash2 } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { tenantApi } from '../../api/tenantApi';
import { API_BASE_URL } from '../../api/apiClient';
import { Tenant } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, Button, EmptyState, ErrorView } from '../../components/common';
import { makePhoneCall, openMapsNavigation } from '../../utils/nativeActions';

const getMediaUrl = (path?: string | null) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const baseUrl = API_BASE_URL.replace('/api/v1', '');
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
};

interface TenantDirectoryScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const TenantDirectoryScreen: React.FC<TenantDirectoryScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Create Resident Modal State
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [avatar, setAvatar] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [document, setDocument] = useState<{ uri: string; name: string; type: string } | null>(null);

  // Address Suggestions State
  const [addressSuggestions, setAddressSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Edit Resident Modal State
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editTenant, setEditTenant] = useState<Tenant | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editAvatar, setEditAvatar] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [editDocument, setEditDocument] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [editExistingAvatar, setEditExistingAvatar] = useState<string | null>(null);
  const [editExistingDoc, setEditExistingDoc] = useState<string | null>(null);
  const [editAddressSuggestions, setEditAddressSuggestions] = useState<any[]>([]);
  const [editShowSuggestions, setEditShowSuggestions] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);

  const openEditModal = (tenant: Tenant) => {
    setEditTenant(tenant);
    setEditFullName(tenant.full_name);
    setEditPhone(tenant.phone);
    setEditEmail(tenant.email || '');
    setEditAddress(tenant.address || '');
    setEditNotes(tenant.notes || '');
    setEditExistingAvatar(tenant.avatar_url || null);
    setEditExistingDoc(tenant.document_url || null);
    setEditAvatar(null);
    setEditDocument(null);
    setEditAddressSuggestions([]);
    setEditShowSuggestions(false);
    setEditModalVisible(true);
  };

  const handlePickEditAvatar = async () => {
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

  const handlePickEditDocument = async () => {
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
        setEditDocument({
          uri: asset.uri,
          name: asset.fileName || `document_${Date.now()}.jpg`,
          type: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handleEditAddressChange = async (val: string) => {
    setEditAddress(val);
    if (!val || val.length < 3) {
      setEditAddressSuggestions([]);
      setEditShowSuggestions(false);
      return;
    }
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5`, {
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
        setEditAddress(data.display_name);
      } else {
        Alert.alert('Reverse Geocode Error', 'Failed to detect address details for current location.');
      }
    } catch (err: any) {
      Alert.alert('GPS Error', err.message || 'Could not get device coordinates.');
    }
  };

  const handleUpdateTenant = async () => {
    if (!editTenant) return;
    if (!editFullName.trim()) {
      Alert.alert('Validation', 'Full Name is required.');
      return;
    }
    if (!editPhone.trim()) {
      Alert.alert('Validation', 'Phone is required.');
      return;
    }
    setEditSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('full_name', editFullName.trim());
      formData.append('phone', editPhone.trim());
      formData.append('email', editEmail.trim());
      formData.append('address', editAddress.trim());
      formData.append('notes', editNotes.trim());

      if (editAvatar) {
        formData.append('avatar', {
          uri: editAvatar.uri,
          name: editAvatar.name || `avatar_${Date.now()}.jpg`,
          type: editAvatar.type || 'image/jpeg',
        } as any);
      }

      if (editDocument) {
        formData.append('document', {
          uri: editDocument.uri,
          name: editDocument.name || `doc_${Date.now()}.jpg`,
          type: editDocument.type || 'image/jpeg',
        } as any);
      }

      await tenantApi.updateTenant(editTenant.id, formData);
      Alert.alert('Updated', 'Resident details updated successfully.');
      setEditModalVisible(false);
      loadTenants();
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not update resident.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteTenant = (tenant: Tenant) => {
    Alert.alert(
      'Delete Resident',
      `Are you sure you want to delete "${tenant.full_name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await tenantApi.deleteTenant(tenant.id);
              Alert.alert('Deleted', `"${tenant.full_name}" has been removed.`);
              loadTenants();
            } catch (err: any) {
              Alert.alert('Delete Failed', err.message || 'Could not delete resident.');
            }
          },
        },
      ]
    );
  };

  const handleAddressChange = async (val: string) => {
    setAddress(val);
    if (!val || val.length < 3) {
      setAddressSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5`, {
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
        setAddress(data.display_name);
      } else {
        Alert.alert('Reverse Geocode Error', 'Failed to detect address details for current location.');
      }
    } catch (err: any) {
      Alert.alert('GPS Error', err.message || 'Could not get device coordinates. Please type address manually.');
    }
  };

  const handleOpenMapPicker = () => {
    const baseUrl = API_BASE_URL.replace('/api/v1', '');
    const pickerUrl = `${baseUrl}/uploads/map-picker.html`;
    Linking.openURL(pickerUrl).catch((err) => {
      Alert.alert('Error', 'Could not open map selection page: ' + err.message);
    });
  };

  // Listen for coordinates deep link redirect
  useEffect(() => {
    const handleDeepLink = async (event: { url: string }) => {
      if (event.url && event.url.includes('nexusfms://map-picker')) {
        const coordsPart = event.url.split('?')[1];
        if (coordsPart) {
          const params = coordsPart.split('&').reduce((acc, curr) => {
            const [k, v] = curr.split('=');
            acc[k] = v;
            return acc;
          }, {} as Record<string, string>);
          
          if (params.lat && params.lng) {
            const lat = parseFloat(params.lat);
            const lng = parseFloat(params.lng);
            try {
              const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`, {
                headers: { 'User-Agent': 'NexusFMSMobileApp/1.0 (contact@nexusfms.com)' }
              });
              const data = await res.json();
              if (data && data.display_name) {
                setAddress(data.display_name);
              }
            } catch (err) {
              console.warn('[TenantDirectoryScreen] Deep link geocode error:', err);
            }
          }
        }
      }
    };

    const subscription = Linking.addEventListener('url', handleDeepLink);
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink({ url });
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handlePickAvatar = async () => {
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
        setAvatar({
          uri: asset.uri,
          name: asset.fileName || `avatar_${Date.now()}.jpg`,
          type: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handlePickDocument = async () => {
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
        setDocument({
          uri: asset.uri,
          name: asset.fileName || `document_${Date.now()}.jpg`,
          type: asset.mimeType || 'image/jpeg',
        });
      }
    } catch (err) {
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handleCreateResident = async () => {
    if (!fullName.trim()) {
      Alert.alert('Validation Error', 'Full Name is required.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Validation Error', 'Phone Number is required.');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Validation Error', 'Property Address is required.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('full_name', fullName.trim());
      formData.append('phone', phone.trim());
      formData.append('email', email.trim());
      formData.append('address', address.trim());
      formData.append('notes', notes.trim());

      if (avatar) {
        formData.append('avatar', {
          uri: avatar.uri,
          name: avatar.name,
          type: avatar.type,
        } as any);
      }
      if (document) {
        formData.append('document', {
          uri: document.uri,
          name: document.name,
          type: document.type,
        } as any);
      }

      await tenantApi.createTenant(formData);
      Alert.alert('Success', 'New Resident created successfully!');
      
      // Reset form
      setFullName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setNotes('');
      setAvatar(null);
      setDocument(null);

      setCreateModalVisible(false);
      loadTenants();
    } catch (err: any) {
      Alert.alert('Creation Failed', err.message || 'Could not create resident contact.');
    } finally {
      setSubmitting(false);
    }
  };

  const loadTenants = useCallback(async () => {
    setError(null);
    try {
      const data = await tenantApi.getTenants();
      setTenants(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load residents directory.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTenants();
  }, [loadTenants]);

  const onRefresh = () => {
    setRefreshing(true);
    loadTenants();
  };

  const filtered = tenants.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.full_name.toLowerCase().includes(q) ||
      (t.address && t.address.toLowerCase().includes(q)) ||
      (t.phone && t.phone.toLowerCase().includes(q))
    );
  });

  return (
    <View style={styles.container}>
      <Header
        title="Residents Directory"
        subtitle={`${tenants.length} registered residents`}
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
            <Text style={styles.addBtnText}>Add Resident</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        <Input
          placeholder="Search resident by name or address..."
          value={search}
          onChangeText={setSearch}
          isSearch
          containerStyle={styles.searchContainer}
        />

        {loading ? (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loaderText}>Loading resident directory...</Text>
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadTenants} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={[styles.avatar, { overflow: 'hidden' }]}>
                    {item.avatar_url ? (
                      <Image source={{ uri: getMediaUrl(item.avatar_url) }} style={{ width: '100%', height: '100%' }} />
                    ) : (
                      <User size={18} color={colors.primary} />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.full_name}</Text>
                    {item.email ? <Text style={styles.email}>{item.email}</Text> : null}
                  </View>
                </View>

                {item.address ? (
                  <View style={styles.addressRow}>
                    <MapPin size={14} color={colors.accent} style={{ marginRight: 6 }} />
                    <Text style={styles.addressText}>{item.address}</Text>
                  </View>
                ) : null}

                {item.document_url ? (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(getMediaUrl(item.document_url!))}
                    style={styles.docBadgeRow}
                    activeOpacity={0.7}
                  >
                    <ExternalLink size={12} color={colors.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.docBadgeText}>View Agreement / ID Document</Text>
                  </TouchableOpacity>
                ) : null}

                {/* Direct Actions: Call / Map */}
                <View style={styles.cardFooter}>
                  {item.phone ? (
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => makePhoneCall(item.phone)}
                      activeOpacity={0.7}
                    >
                      <Phone size={13} color={colors.primary} />
                      <Text style={styles.actionBtnText}>{item.phone}</Text>
                    </TouchableOpacity>
                  ) : null}

                  {item.address ? (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: colors.accentLight }]}
                      onPress={() => openMapsNavigation(item.address)}
                      activeOpacity={0.7}
                    >
                      <Navigation size={13} color={colors.primary} />
                      <Text style={styles.actionBtnText}>Maps</Text>
                    </TouchableOpacity>
                  ) : null}

                  {/* Edit Button */}
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.surfaceHighlight }]}
                    onPress={() => openEditModal(item)}
                    activeOpacity={0.7}
                  >
                    <Pencil size={13} color={colors.primary} />
                    <Text style={styles.actionBtnText}>Edit</Text>
                  </TouchableOpacity>

                  {/* Delete Button */}
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: '#fee2e2' }]}
                    onPress={() => handleDeleteTenant(item)}
                    activeOpacity={0.7}
                  >
                    <Trash2 size={13} color="#dc2626" />
                    <Text style={[styles.actionBtnText, { color: '#dc2626' }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              <EmptyState
                title="No residents found"
                message={
                  search ? `No resident matches "${search}".` : 'No residents in the directory yet.'
                }
              />
            }
          />
        )}
      </View>

      {/* Create New Resident Modal */}
      <Modal visible={createModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Resident</Text>
            <TouchableOpacity onPress={() => setCreateModalVisible(false)} disabled={submitting}>
              <X size={24} color={colors.textInverted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
            <View style={styles.avatarPickerWrapper}>
              <TouchableOpacity style={styles.avatarCircleBtn} onPress={handlePickAvatar} activeOpacity={0.8}>
                {avatar ? (
                  <Image source={{ uri: avatar.uri }} style={styles.avatarImg} />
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
              <Input
                value={fullName}
                onChangeText={setFullName}
                placeholder="e.g. John Doe"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Phone Number *</Text>
              <Input
                value={phone}
                onChangeText={setPhone}
                placeholder="e.g. 9876543210"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email Address</Text>
              <Input
                value={email}
                onChangeText={setEmail}
                placeholder="e.g. resident@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <View style={styles.addressLabelRow}>
                <Text style={styles.formLabel}>Property Address *</Text>
                <TouchableOpacity onPress={handleUseCurrentLocation} activeOpacity={0.7}>
                  <Text style={styles.gpsLinkText}>📍 Use GPS</Text>
                </TouchableOpacity>
              </View>
              <Input
                value={address}
                onChangeText={handleAddressChange}
                placeholder="e.g. Flat 4B, Baker St, London"
              />

              {showSuggestions && addressSuggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  {addressSuggestions.map((item, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.suggestionItem}
                      onPress={() => {
                        setAddress(item.display_name);
                        setShowSuggestions(false);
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
              <Text style={styles.formLabel}>Notes & Access Info</Text>
              <Input
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. gate code first meet security card"
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Agreement / ID Document</Text>
              <TouchableOpacity
                style={styles.docPickerBox}
                onPress={handlePickDocument}
                activeOpacity={0.8}
              >
                {document ? (
                  <View style={styles.pickedDocRow}>
                    <Check size={16} color="#059669" />
                    <Text style={styles.pickedDocName} numberOfLines={1}>
                      {document.name}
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

          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={() => setCreateModalVisible(false)}
              variant="outline"
              disabled={submitting}
              style={{ flex: 1 }}
            />
            <Button
              title={submitting ? "Saving..." : "Save Resident"}
              onPress={handleCreateResident}
              variant="primary"
              loading={submitting}
              disabled={submitting}
              style={{ flex: 1, marginLeft: spacing.sm }}
            />
          </View>
        </View>
      </Modal>

      {/* Edit Resident Modal */}
      <Modal visible={editModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Resident</Text>
            <TouchableOpacity onPress={() => setEditModalVisible(false)} disabled={editSubmitting}>
              <X size={24} color={colors.textInverted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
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
              <Input
                value={editFullName}
                onChangeText={setEditFullName}
                placeholder="Resident full name"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Phone Number *</Text>
              <Input
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="Phone number"
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Email Address</Text>
              <Input
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="Email (optional)"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <View style={styles.addressLabelRow}>
                <Text style={styles.formLabel}>Property Address *</Text>
                <TouchableOpacity onPress={handleEditUseCurrentLocation} activeOpacity={0.7}>
                  <Text style={styles.gpsLinkText}>📍 Use GPS</Text>
                </TouchableOpacity>
              </View>
              <Input
                value={editAddress}
                onChangeText={handleEditAddressChange}
                placeholder="Property address"
              />

              {editShowSuggestions && editAddressSuggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  {editAddressSuggestions.map((item, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={styles.suggestionItem}
                      onPress={() => {
                        setEditAddress(item.display_name);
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
              <Text style={styles.formLabel}>Notes & Access Info</Text>
              <Input
                value={editNotes}
                onChangeText={setEditNotes}
                placeholder="Access notes, gate codes, etc."
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Agreement / ID Document</Text>
              <TouchableOpacity
                style={styles.docPickerBox}
                onPress={handlePickEditDocument}
                activeOpacity={0.8}
              >
                {editDocument ? (
                  <View style={styles.pickedDocRow}>
                    <Check size={16} color="#059669" />
                    <Text style={styles.pickedDocName} numberOfLines={1}>
                      {editDocument.name}
                    </Text>
                  </View>
                ) : editExistingDoc ? (
                  <View style={styles.pickedDocRow}>
                    <Check size={16} color="#059669" />
                    <Text style={styles.pickedDocName} numberOfLines={1}>
                      Current Document (Tap to replace)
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

          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={() => setEditModalVisible(false)}
              variant="outline"
              disabled={editSubmitting}
              style={{ flex: 1 }}
            />
            <Button
              title={editSubmitting ? 'Saving...' : 'Save Changes'}
              onPress={handleUpdateTenant}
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
    marginBottom: spacing.xs,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: spacing.borderRadius.full,
    backgroundColor: colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  name: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  email: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: spacing.xs,
  },
  addressText: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
    marginTop: spacing.xs,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: spacing.borderRadius.sm,
  },
  actionBtnText: {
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
  formGroup: {
    marginBottom: spacing.md,
  },
  formLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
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
  modalFooter: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: spacing.xl,
  },
  docBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#f8fafc',
    borderRadius: spacing.borderRadius.sm,
    borderWidth: 0.5,
    borderColor: '#e2e8f0',
    marginVertical: spacing.xs,
  },
  docBadgeText: {
    fontSize: typography.sizes.xs - 1,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
});


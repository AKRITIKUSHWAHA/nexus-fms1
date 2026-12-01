import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera, Share2, Plus, X, User } from 'lucide-react-native';
import { quoteRequestApi } from '../../api/quoteRequestApi';
import { tenantApi } from '../../api/tenantApi';
import { QuoteRequestItem, Tenant } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, Button, EmptyState, ErrorView } from '../../components/common';
import { formatDate } from '../../utils/formatters';
import { shareLink } from '../../utils/nativeActions';
import { resolveMediaUrl } from '../../utils/mediaResolver';

interface QuoteRequestsScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const QuoteRequestsScreen: React.FC<QuoteRequestsScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [requests, setRequests] = useState<QuoteRequestItem[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
  const [selectedTenantId, setSelectedTenantId] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [photoInstructions, setPhotoInstructions] = useState('');
  const [maxPhotos, setMaxPhotos] = useState('5');
  const [generating, setGenerating] = useState(false);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [quoteData, tenantsData] = await Promise.all([
        quoteRequestApi.getQuoteRequests(),
        tenantApi.getTenants().catch(() => []),
      ]);
      setRequests(quoteData);
      setTenants(tenantsData);
    } catch (err: any) {
      setError(err.message || 'Failed to load quote photo requests.');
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

  const openGenerateModal = () => {
    if (tenants.length > 0) setSelectedTenantId(tenants[0].id);
    setDescription('');
    setPhotoInstructions('Please upload 2-3 clear photos showing the issue and surrounding area.');
    setMaxPhotos('5');
    setModalVisible(true);
  };

  const handleGenerate = async () => {
    if (!selectedTenantId) {
      Alert.alert('Tenant Required', 'Please select a resident.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Description Required', 'Please enter a description for the quote request.');
      return;
    }

    setGenerating(true);
    try {
      const res = await quoteRequestApi.generateQuoteRequest({
        tenantId: selectedTenantId,
        description: description.trim(),
        photoInstructions: photoInstructions.trim(),
        maxPhotos: parseInt(maxPhotos, 10) || 5,
      });

      Alert.alert('Link Created 🎉', 'Photo upload link is ready to share with tenant.', [
        {
          text: 'Share Link',
          onPress: () => {
            const cleanUrl = res.uploadUrl
              ? res.uploadUrl.replace('https://nexusfms-frontend.vercel.app/quote-upload/', 'https://nexus-fms.netlify.app/quote-upload/')
              : '';
            shareLink(
              'Upload Photos for Repair Quote',
              cleanUrl,
              'Hi, please upload photos of the maintenance issue using the secure link below:'
            );
          },
        },
        { text: 'Done' },
      ]);

      setModalVisible(false);
      loadData();
    } catch (err: any) {
      Alert.alert('Failed', err.message || 'Could not generate quote request.');
    } finally {
      setGenerating(false);
    }
  };

  const handleShareExisting = (item: QuoteRequestItem) => {
    const url = `https://nexus-fms.netlify.app/quote-upload/${item.secureToken}`;
    shareLink(
      'Upload Photos for Repair Quote',
      url,
      `Hi ${item.tenantName}, please upload photos of the issue for your repair quote:`
    );
  };

  return (
    <View style={styles.container}>
      <Header
        title="Quote Photo Requests"
        subtitle="Resident condition photo upload links"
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
            <Text style={styles.newLinkHeaderBtnText}>New Request</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        {loading ? (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loaderText}>Loading photo requests...</Text>
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadData} />
        ) : (
          <FlatList
            data={requests}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => {
              const isSubmitted = item.status === 'SUBMITTED';
              const photoList = item.photos || [];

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
                        isSubmitted ? styles.statusPillSubmitted : styles.statusPillPending,
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>

                  <Text style={styles.title}>{item.description}</Text>
                  <Text style={styles.addressText}>{item.address}</Text>

                  {/* Photo Thumbnails Preview */}
                  {photoList.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoStrip}>
                      {photoList.map((p) => {
                        const resolvedUrl = resolveMediaUrl(p.previewUrl);
                        return (
                          <TouchableOpacity
                            key={p.id}
                            onPress={() => setPreviewPhotoUrl(resolvedUrl)}
                            activeOpacity={0.8}
                          >
                            <Image
                              source={{ uri: resolvedUrl }}
                              style={styles.photoThumb}
                            />
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  )}

                  {item.residentComments ? (
                    <View style={styles.commentsBox}>
                      <Text style={styles.commentsLabel}>Tenant Notes:</Text>
                      <Text style={styles.commentsText}>{item.residentComments}</Text>
                    </View>
                  ) : null}

                  <View style={styles.cardFooter}>
                    <Text style={styles.expiresText}>Expires: {formatDate(item.expiresAt)}</Text>

                    <TouchableOpacity
                      style={styles.shareBtn}
                      onPress={() => handleShareExisting(item)}
                      activeOpacity={0.7}
                    >
                      <Share2 size={13} color={colors.accent} />
                      <Text style={styles.shareBtnText}>Share Link</Text>
                    </TouchableOpacity>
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
                title="No Quote Requests"
                message="Send a photo request link to tenants to inspect repairs before dispatching."
                actionTitle="Create Photo Request"
                onAction={openGenerateModal}
              />
            }
          />
        )}
      </View>

      {/* Generate Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Resident Photos</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Select Resident *</Text>
            <ScrollView style={{ maxHeight: 110, marginBottom: spacing.sm }}>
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

            <Input
              label="Repair / Job Title *"
              placeholder="e.g. Bathroom ceiling water leak"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
            />

            <Input
              label="Photo Instructions"
              placeholder="e.g. Please take close-up and wide photos..."
              value={photoInstructions}
              onChangeText={setPhotoInstructions}
              multiline
              numberOfLines={2}
            />

            <Button
              title="Generate & Copy Link"
              onPress={handleGenerate}
              loading={generating}
              variant="primary"
              style={{ marginTop: spacing.md }}
            />
          </View>
        </View>
      </Modal>

      {/* Full Size Photo Preview Modal */}
      <Modal visible={!!previewPhotoUrl} transparent animationType="fade">
        <View style={styles.previewModalOverlay}>
          <TouchableOpacity
            style={styles.previewCloseBtn}
            onPress={() => setPreviewPhotoUrl(null)}
            activeOpacity={0.8}
          >
            <X size={26} color="#fff" />
          </TouchableOpacity>
          {previewPhotoUrl && (
            <Image
              source={{ uri: previewPhotoUrl }}
              style={styles.fullPreviewImage}
              resizeMode="contain"
            />
          )}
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
  statusPillSubmitted: {
    backgroundColor: colors.successLight,
    color: colors.successDark,
  },
  statusPillPending: {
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
  photoStrip: {
    flexDirection: 'row',
    marginVertical: spacing.xs,
  },
  photoThumb: {
    width: 64,
    height: 64,
    borderRadius: spacing.borderRadius.sm,
    marginRight: spacing.xs,
    backgroundColor: colors.surfaceHighlight,
  },
  commentsBox: {
    backgroundColor: colors.surfaceSubtle,
    padding: spacing.sm,
    borderRadius: spacing.borderRadius.xs,
    marginVertical: spacing.xs,
  },
  commentsLabel: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  commentsText: {
    fontSize: typography.sizes.xs,
    color: colors.textPrimary,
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
  previewModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  previewCloseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    padding: 8,
  },
  fullPreviewImage: {
    width: '100%',
    height: '80%',
    borderRadius: spacing.borderRadius.md,
  },
});

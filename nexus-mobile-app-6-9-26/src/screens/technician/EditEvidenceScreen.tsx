import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { Trash2, Save } from 'lucide-react-native';
import { staffApi } from '../../api/staffApi';
import { TechStackParamList, CompletionMedia, MaterialItem, TechInventoryPickerItem } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Button, Input, ErrorView } from '../../components/common';
import { CameraPicker, PickedPhoto } from '../../components/completion/CameraPicker';
import { MaterialsPicker } from '../../components/completion/MaterialsPicker';
import { resolveMediaUrl } from '../../utils/mediaResolver';

type EditEvidenceRouteProp = RouteProp<TechStackParamList, 'EditEvidence'>;

export const EditEvidenceScreen: React.FC = () => {
  const route = useRoute<EditEvidenceRouteProp>();
  const navigation = useNavigation();
  const { jobId, jobTitle } = route.params;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reportText, setReportText] = useState('');
  const [existingPhotos, setExistingPhotos] = useState<CompletionMedia[]>([]);
  const [newAfterPhotos, setNewAfterPhotos] = useState<PickedPhoto[]>([]);
  const [newBeforePhotos, setNewBeforePhotos] = useState<PickedPhoto[]>([]);
  const [newReceipts, setNewReceipts] = useState<PickedPhoto[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [materialsUsed, setMaterialsUsed] = useState<boolean | null>(true);
  const [inventoryItems, setInventoryItems] = useState<TechInventoryPickerItem[]>([]);
  const [saving, setSaving] = useState(false);

  const loadEvidence = useCallback(async () => {
    setError(null);
    try {
      const [evidenceData, invData] = await Promise.all([
        staffApi.getCompletionEvidence(jobId),
        staffApi.getStaffInventoryItems().catch(() => []),
      ]);

      setInventoryItems(invData);

      if (evidenceData) {
        if (evidenceData.report?.workReportSummary) {
          setReportText(evidenceData.report.workReportSummary);
        }
        if (Array.isArray(evidenceData.photos)) {
          setExistingPhotos(evidenceData.photos);
        }
        if (Array.isArray(evidenceData.materials)) {
          setMaterials(
            evidenceData.materials.map((m) => ({
              id: m.id,
              inventory_item_id: m.inventoryItemId,
              material_name: m.materialName,
              quantity: m.quantity,
              unit_cost: m.unitCost || 0,
            }))
          );
          setMaterialsUsed(evidenceData.materials.length > 0);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load existing evidence.');
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadEvidence();
  }, [loadEvidence]);

  const handleDeleteExistingPhoto = (mediaId: number) => {
    Alert.alert(
      'Delete Photo Proof?',
      'Are you sure you want to delete this completion photo from the server?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await staffApi.deleteCompletionMedia(mediaId);
              setExistingPhotos((prev) => prev.filter((p) => p.id !== mediaId));
              Alert.alert('Deleted', 'Photo removed successfully.');
            } catch (err: any) {
              Alert.alert('Delete Failed', err.message || 'Could not delete photo.');
            }
          },
        },
      ]
    );
  };

  const handleSaveEvidence = async () => {
    if (!reportText.trim()) {
      Alert.alert('Report Required', 'Please enter a work report summary.');
      return;
    }

    setSaving(true);
    try {
      const formattedMaterials = materialsUsed === true
        ? materials.map((m) => ({
            material_name: (m.material_name || '').trim(),
            quantity: 1,
            unit_cost: Number(m.unit_cost) || 0,
            total_cost: Number(m.unit_cost) || 0,
            inventory_item_id: null,
          }))
        : [];

      await staffApi.updateCompletedJobEvidence(jobId, {
        completion_report: reportText.trim(),
        materials: formattedMaterials,
        afterPhotos: newAfterPhotos,
        beforePhotos: newBeforePhotos,
        receipts: newReceipts,
      });

      Alert.alert('Success 🎉', 'Completion report & evidence updated successfully.', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (err: any) {
      Alert.alert('Save Failed', err.message || 'Could not update evidence.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Header title="Edit Evidence" showBack onBack={() => navigation.goBack()} />
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Header title="Edit Evidence" showBack onBack={() => navigation.goBack()} />
        <ErrorView message={error} onRetry={loadEvidence} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header
        title="Edit Evidence"
        subtitle={jobTitle}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Work Report Summary */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Work Completion Report Notes</Text>
          <Input
            placeholder="Edit work report..."
            value={reportText}
            onChangeText={setReportText}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />
        </View>

        {/* Existing Uploaded Proof Photos */}
        {existingPhotos.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionHeading}>
              Existing Proof Photos ({existingPhotos.length})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoGrid}>
              {existingPhotos.map((item) => (
                <View key={item.id} style={styles.photoItemWrapper}>
                  <Image source={{ uri: resolveMediaUrl(item.filePath) }} style={styles.photoThumb} />
                  <View style={styles.photoTag}>
                    <Text style={styles.photoTagText}>{item.mediaType}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deletePhotoBtn}
                    onPress={() => handleDeleteExistingPhoto(item.id)}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    <Trash2 size={12} color={colors.textInverted} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Add Additional After Photos */}
        <View style={styles.card}>
          <CameraPicker
            label="Upload Additional After Photos"
            description="Attach new photos showing completed work"
            photos={newAfterPhotos}
            onPhotosChange={setNewAfterPhotos}
            maxPhotos={3}
          />
        </View>

        {/* Reconcile Materials & Parts */}
        <View style={styles.card}>
          <MaterialsPicker
            materials={materials}
            onMaterialsChange={setMaterials}
            inventoryItems={inventoryItems}
            materialsUsed={materialsUsed}
            onMaterialsUsedChange={setMaterialsUsed}
          />
        </View>

        {/* Save Button */}
        <Button
          title="Save Evidence Changes"
          onPress={handleSaveEvidence}
          loading={saving}
          variant="primary"
          size="lg"
          icon={<Save size={18} color={colors.textInverted} />}
          style={styles.saveBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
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
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  photoGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  photoItemWrapper: {
    position: 'relative',
    marginRight: spacing.sm,
  },
  photoThumb: {
    width: 80,
    height: 80,
    borderRadius: spacing.borderRadius.md,
    backgroundColor: colors.surfaceHighlight,
  },
  photoTag: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  photoTagText: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  deletePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.danger,
    borderRadius: spacing.borderRadius.full,
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
});

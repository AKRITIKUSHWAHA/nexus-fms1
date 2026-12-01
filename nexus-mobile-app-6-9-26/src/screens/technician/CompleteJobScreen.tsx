import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CheckCircle2 } from 'lucide-react-native';
import { staffApi } from '../../api/staffApi';
import { TechStackParamList, MaterialItem, TechInventoryPickerItem } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Button, Input } from '../../components/common';
import { CameraPicker, PickedPhoto } from '../../components/completion/CameraPicker';
import { MaterialsPicker } from '../../components/completion/MaterialsPicker';

type CompleteJobRouteProp = RouteProp<TechStackParamList, 'CompleteJob'>;

export const CompleteJobScreen: React.FC = () => {
  const route = useRoute<CompleteJobRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<TechStackParamList>>();
  const { job } = route.params;

  const [reportText, setReportText] = useState('');
  const [afterPhotos, setAfterPhotos] = useState<PickedPhoto[]>([]);
  const [beforePhotos, setBeforePhotos] = useState<PickedPhoto[]>([]);
  const [receipts, setReceipts] = useState<PickedPhoto[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [materialsUsed, setMaterialsUsed] = useState<boolean | null>(null);
  const [inventoryItems, setInventoryItems] = useState<TechInventoryPickerItem[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Load warehouse stock items for the materials picker
    staffApi
      .getStaffInventoryItems()
      .then(setInventoryItems)
      .catch(() => setInventoryItems([]));
  }, []);

  const handleSubmitCompletion = async () => {
    if (!reportText.trim()) {
      Alert.alert('Report Required', 'Section 1: please write a summary of the repair work performed before submitting.');
      return;
    }

    // Accept a photo from either section — a contractor who attached the completion
    // proof under "Before / Issue" (Section 3) by mistake shouldn't be blocked; the
    // server applies this same any-section fallback when verifying completion.
    if (afterPhotos.length === 0 && beforePhotos.length === 0) {
      Alert.alert(
        'Photo Required',
        'Section 2 or 3: please attach at least 1 completion photo before submitting.'
      );
      return;
    }

    if (materialsUsed === null) {
      Alert.alert(
        'Materials Selection',
        'Section 4: please select Yes or No for whether parts/materials were used.'
      );
      return;
    }

    if (materialsUsed === true && materials.length === 0) {
      Alert.alert(
        'Add Parts',
        'You indicated parts were used. Please add at least one part entry or toggle "No Parts Used".'
      );
      return;
    }

    if (materialsUsed === true) {
      for (const m of materials) {
        if (!m.material_name || !m.material_name.trim()) {
          Alert.alert('Missing Description', 'Please provide a description for all entered materials.');
          return;
        }
        const price = Number(m.unit_cost);
        if (isNaN(price) || price < 0) {
          Alert.alert('Invalid Price', 'All materials must have a valid price (£0.00 or greater).');
          return;
        }
      }
    }

    setSubmitting(true);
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

      await staffApi.completeJobAtomic(job.id, {
        completion_report: reportText.trim(),
        materials: formattedMaterials,
        afterPhotos,
        beforePhotos,
        receipts,
      });

      Alert.alert(
        'Job Completed! 🎉',
        `Work order ${job.jobNumber} has been finalized and moved to Completed Jobs.`,
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{ name: 'TechTabs' }],
              });
            },
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Completion Failed', err.message || 'Could not submit completion to server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Header
        title={`Complete ${job.jobNumber}`}
        subtitle={job.title}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Section 1: Work Report Notes */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Technician Work Report *</Text>
          <Text style={styles.sectionSubtitle}>
            Describe the root cause, repair steps, and tests performed.
          </Text>
          <Input
            placeholder="e.g. Replaced faulty washer under the sink, tested water pressure. Zero leaks observed."
            value={reportText}
            onChangeText={setReportText}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />
        </View>

        {/* Section 2: After Photos (Mandatory) */}
        <View style={styles.card}>
          <CameraPicker
            label="2. Proof Photos (After Completion)"
            description="Clear photos showing the completed work (Required min 1)"
            photos={afterPhotos}
            onPhotosChange={setAfterPhotos}
            maxPhotos={5}
            required
          />
        </View>

        {/* Section 3: Before Condition Photos (Optional) */}
        <View style={styles.card}>
          <CameraPicker
            label="3. Condition Photos (Before / Issue)"
            description="Photos of the damage or defect before starting work"
            photos={beforePhotos}
            onPhotosChange={setBeforePhotos}
            maxPhotos={3}
          />
        </View>

        {/* Section 4: Materials / Parts Used */}
        <View style={styles.card}>
          <MaterialsPicker
            materials={materials}
            onMaterialsChange={setMaterials}
            inventoryItems={inventoryItems}
            materialsUsed={materialsUsed}
            onMaterialsUsedChange={setMaterialsUsed}
          />
        </View>

        {/* Section 5: Receipts & Invoices (Optional) */}
        <View style={styles.card}>
          <CameraPicker
            label="5. Store Receipts / Invoices"
            description="Photos of receipts if materials were bought locally"
            photos={receipts}
            onPhotosChange={setReceipts}
            maxPhotos={3}
          />
        </View>

        {/* Submit Button */}
        <Button
          title="Finalize & Submit Job Completion"
          onPress={handleSubmitCompletion}
          loading={submitting}
          variant="success"
          size="lg"
          icon={<CheckCircle2 size={20} color={colors.textInverted} />}
          style={styles.submitButton}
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
  sectionTitle: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  sectionSubtitle: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: colors.success,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
});

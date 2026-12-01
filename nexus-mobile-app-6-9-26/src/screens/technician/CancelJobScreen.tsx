import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AlertTriangle, UserX, XCircle, Wrench } from 'lucide-react-native';
import { staffApi } from '../../api/staffApi';
import { TechStackParamList, CancellationType } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Button, Input } from '../../components/common';
import { CameraPicker, PickedPhoto } from '../../components/completion/CameraPicker';

type CancelJobRouteProp = RouteProp<TechStackParamList, 'CancelJob'>;

export const CancelJobScreen: React.FC = () => {
  const route = useRoute<CancelJobRouteProp>();
  const navigation = useNavigation<NativeStackNavigationProp<TechStackParamList>>();
  const { job } = route.params;

  const [cancelType, setCancelType] = useState<CancellationType>('TENANT_CANCELLED');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [proofPhotos, setProofPhotos] = useState<PickedPhoto[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitCancellation = async () => {
    if (cancelType === 'TECHNICIAN_CANCELLED' && !reason.trim()) {
      Alert.alert('Reason Required', 'Technician cancellation: a written reason is always required.');
      return;
    }

    if (cancelType === 'TENANT_CANCELLED' && !reason.trim() && proofPhotos.length === 0) {
      Alert.alert(
        'Reason or Proof Required',
        'Tenant cancellation: please provide either a written reason or a proof screenshot.'
      );
      return;
    }

    setSubmitting(true);
    try {
      await staffApi.cancelJob(job.id, {
        cancellationType: cancelType,
        reason: reason.trim(),
        notes: notes.trim(),
        proof: proofPhotos.length > 0 ? proofPhotos[0] : null,
      });

      Alert.alert(
        'Job Cancelled / Rescheduled',
        `Work order ${job.jobNumber} has been returned to the booking queue for re-assignment.`,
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
      Alert.alert('Cancellation Error', err.message || 'Could not cancel job.');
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
        title={`Cancel ${job.jobNumber}`}
        subtitle={job.title}
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Warning Banner */}
        <View style={styles.warningBox}>
          <AlertTriangle size={20} color={colors.warningDark} style={{ marginRight: 8 }} />
          <Text style={styles.warningText}>
            Cancelling will remove this appointment from your calendar and prompt the Office Team &
            Resident to re-schedule.
          </Text>
        </View>

        {/* Cancellation Type Selector */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Select Cancellation Reason Type *</Text>
          <View style={styles.typeSelectorRow}>
            <TouchableOpacity
              style={[
                styles.typeOption,
                cancelType === 'TENANT_CANCELLED' && styles.typeOptionActive,
              ]}
              onPress={() => setCancelType('TENANT_CANCELLED')}
              activeOpacity={0.7}
            >
              <UserX
                size={18}
                color={cancelType === 'TENANT_CANCELLED' ? colors.primary : colors.textMuted}
              />
              <Text
                style={[
                  styles.typeOptionText,
                  cancelType === 'TENANT_CANCELLED' && styles.typeOptionTextActive,
                ]}
              >
                Tenant Cancelled
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeOption,
                cancelType === 'TECHNICIAN_CANCELLED' && styles.typeOptionActiveDanger,
              ]}
              onPress={() => setCancelType('TECHNICIAN_CANCELLED')}
              activeOpacity={0.7}
            >
              <Wrench
                size={18}
                color={cancelType === 'TECHNICIAN_CANCELLED' ? colors.danger : colors.textMuted}
              />
              <Text
                style={[
                  styles.typeOptionText,
                  cancelType === 'TECHNICIAN_CANCELLED' && styles.typeOptionTextDangerActive,
                ]}
              >
                Technician Cancelled
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Written Reason */}
        <View style={styles.card}>
          <Text style={styles.sectionHeading}>Reason for Cancellation *</Text>
          <Input
            placeholder={
              cancelType === 'TENANT_CANCELLED'
                ? 'e.g. Resident called: requested postponement due to work travel.'
                : 'e.g. Parts delay / Emergency re-assignment.'
            }
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={3}
            style={styles.textArea}
          />

          <Text style={[styles.sectionHeading, { marginTop: spacing.md }]}>
            Additional Internal Notes
          </Text>
          <Input
            placeholder="Any extra context for the office team..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={2}
            style={styles.textAreaSmall}
          />
        </View>

        {/* Screenshot Proof (SMS / Message / Note) */}
        <View style={styles.card}>
          <CameraPicker
            label="Proof / Screenshot (Optional for Tenant Cancellation)"
            description="Attach screenshot of resident text message or email if available"
            photos={proofPhotos}
            onPhotosChange={setProofPhotos}
            maxPhotos={1}
          />
        </View>

        {/* Submit Cancellation Button */}
        <Button
          title="Confirm Job Cancellation"
          onPress={handleSubmitCancellation}
          loading={submitting}
          variant="danger"
          size="lg"
          icon={<XCircle size={18} color={colors.textInverted} />}
          style={styles.cancelButton}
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
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warningLight,
    borderRadius: spacing.borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: '#fde68a',
    marginBottom: spacing.md,
  },
  warningText: {
    fontSize: typography.sizes.xs,
    color: colors.warningDark,
    lineHeight: 18,
    flex: 1,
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
  typeSelectorRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    gap: spacing.xs,
  },
  typeOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.accentLight,
  },
  typeOptionActiveDanger: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerLight,
  },
  typeOptionText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  typeOptionTextActive: {
    color: colors.primary,
  },
  typeOptionTextDangerActive: {
    color: colors.danger,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  textAreaSmall: {
    minHeight: 50,
    textAlignVertical: 'top',
  },
  cancelButton: {
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
});

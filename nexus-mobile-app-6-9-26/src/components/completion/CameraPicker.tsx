import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, ImagePlus, Trash2 } from 'lucide-react-native';
import { colors, typography, spacing } from '../../theme';

export interface PickedPhoto {
  uri: string;
  name: string;
  type: string;
}

interface CameraPickerProps {
  label: string;
  description?: string;
  photos: PickedPhoto[];
  onPhotosChange: (photos: PickedPhoto[]) => void;
  maxPhotos?: number;
  required?: boolean;
}

export const CameraPicker: React.FC<CameraPickerProps> = ({
  label,
  description,
  photos,
  onPhotosChange,
  maxPhotos = 5,
  required = false,
}) => {
  const handleTakePhoto = async () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Limit Reached', `You can only upload a maximum of ${maxPhotos} photos.`);
      return;
    }

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission Required',
        'Please grant camera permissions in your device settings to take completion proof photos.'
      );
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        let fileName = asset.fileName || `photo_${Date.now()}.jpg`;
        if (!fileName.includes('.')) {
          fileName = `${fileName}.jpg`;
        }
        const newPhoto: PickedPhoto = {
          uri: asset.uri,
          name: fileName,
          type: asset.mimeType || 'image/jpeg',
        };
        onPhotosChange([...photos, newPhoto]);
      }
    } catch (err) {
      console.warn('[CameraPicker] Camera capture error:', err);
      Alert.alert('Camera Error', 'Could not open camera.');
    }
  };

  const handlePickFromGallery = async () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Limit Reached', `You can only upload a maximum of ${maxPhotos} photos.`);
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Gallery Permission Required',
        'Please grant photo library permissions in your device settings to upload photos.'
      );
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsMultipleSelection: true,
        selectionLimit: maxPhotos - photos.length,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newPicked: PickedPhoto[] = result.assets.map((asset, idx) => {
          let fileName = asset.fileName || `gallery_${Date.now()}_${idx}.jpg`;
          if (!fileName.includes('.')) {
            fileName = `${fileName}.jpg`;
          }
          return {
            uri: asset.uri,
            name: fileName,
            type: asset.mimeType || 'image/jpeg',
          };
        });
        onPhotosChange([...photos, ...newPicked]);
      }
    } catch (err) {
      console.warn('[CameraPicker] Gallery pick error:', err);
      Alert.alert('Gallery Error', 'Could not access photo gallery.');
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    const updated = photos.filter((_, idx) => idx !== indexToRemove);
    onPhotosChange(updated);
  };

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label} {required ? <Text style={styles.requiredStar}>*</Text> : null}
        </Text>
        <Text style={styles.counterText}>
          {photos.length}/{maxPhotos}
        </Text>
      </View>

      {description && <Text style={styles.descriptionText}>{description}</Text>}

      {/* Action Buttons: Camera & Gallery */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, photos.length >= maxPhotos && styles.disabledBtn]}
          onPress={handleTakePhoto}
          disabled={photos.length >= maxPhotos}
          activeOpacity={0.7}
        >
          <Camera size={18} color={colors.primary} />
          <Text style={styles.actionBtnText}>Take Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, photos.length >= maxPhotos && styles.disabledBtn]}
          onPress={handlePickFromGallery}
          disabled={photos.length >= maxPhotos}
          activeOpacity={0.7}
        >
          <ImagePlus size={18} color={colors.accent} />
          <Text style={[styles.actionBtnText, { color: colors.accent }]}>Gallery</Text>
        </TouchableOpacity>
      </View>

      {/* Thumbnails Horizontal Scroll View */}
      {photos.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbnailsContainer}
        >
          {photos.map((photo, index) => (
            <View key={`${photo.uri}-${index}`} style={styles.thumbnailWrapper}>
              <Image source={{ uri: photo.uri }} style={styles.thumbnail} />
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleRemovePhoto(index)}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Trash2 size={12} color={colors.textInverted} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  label: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  requiredStar: {
    color: colors.danger,
  },
  counterText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    fontWeight: typography.weights.bold,
  },
  descriptionText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    gap: spacing.xs,
    ...spacing.shadows.sm,
  },
  disabledBtn: {
    opacity: 0.4,
  },
  actionBtnText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  thumbnailsContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  thumbnailWrapper: {
    position: 'relative',
    borderRadius: spacing.borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderDark,
  },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: spacing.borderRadius.md,
  },
  deleteButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.danger,
    borderRadius: spacing.borderRadius.full,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

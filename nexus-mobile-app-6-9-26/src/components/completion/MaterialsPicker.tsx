import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Plus, Trash2, PackageCheck, Ban } from 'lucide-react-native';
import { MaterialItem, TechInventoryPickerItem } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { formatCurrency } from '../../utils/formatters';

interface MaterialsPickerProps {
  materials: MaterialItem[];
  onMaterialsChange: (materials: MaterialItem[]) => void;
  inventoryItems?: TechInventoryPickerItem[];
  materialsUsed: boolean | null; // null = unanswered, true = yes, false = no
  onMaterialsUsedChange: (used: boolean) => void;
}

export const MaterialsPicker: React.FC<MaterialsPickerProps> = ({
  materials,
  onMaterialsChange,
  materialsUsed,
  onMaterialsUsedChange,
}) => {
  const handleAddMaterialRow = () => {
    const newRow: MaterialItem = {
      material_name: '',
      quantity: 1,
      unit_cost: 0,
      total_cost: 0,
      inventory_item_id: null,
    };
    onMaterialsChange([...materials, newRow]);
  };

  const handleRemoveMaterialRow = (index: number) => {
    const updated = materials.filter((_, idx) => idx !== index);
    onMaterialsChange(updated);
  };

  const handleUpdateDescription = (index: number, text: string) => {
    const updated = [...materials];
    updated[index] = {
      ...updated[index],
      material_name: text,
      quantity: 1,
      inventory_item_id: null,
    };
    onMaterialsChange(updated);
  };

  const handleUpdatePrice = (index: number, text: string) => {
    // Allow empty string or numeric value
    const cleanText = text.replace(/[^0-9.]/g, '');
    const parsed = parseFloat(cleanText);
    const price = isNaN(parsed) ? 0 : parsed;
    const updated = [...materials];
    updated[index] = {
      ...updated[index],
      unit_cost: price,
      total_cost: price,
      quantity: 1,
      inventory_item_id: null,
    };
    onMaterialsChange(updated);
  };

  const calculateTotal = () => {
    return materials.reduce((sum, item) => {
      const c = Number(item.unit_cost) || 0;
      return sum + c;
    }, 0);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionLabel}>Materials & Parts Used *</Text>
      <Text style={styles.helperText}>
        Enter description and price for parts or materials used on this repair.
      </Text>

      {/* Materials Used Toggle Selection (Yes / No) */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[
            styles.toggleBtn,
            materialsUsed === false && styles.toggleBtnActiveNo,
          ]}
          onPress={() => {
            onMaterialsUsedChange(false);
            onMaterialsChange([]);
          }}
          activeOpacity={0.7}
        >
          <Ban size={16} color={materialsUsed === false ? colors.textInverted : colors.textMuted} />
          <Text
            style={[
              styles.toggleBtnText,
              materialsUsed === false && styles.toggleBtnTextActive,
            ]}
          >
            No Parts Used
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.toggleBtn,
            materialsUsed === true && styles.toggleBtnActiveYes,
          ]}
          onPress={() => {
            onMaterialsUsedChange(true);
            if (materials.length === 0) {
              handleAddMaterialRow();
            }
          }}
          activeOpacity={0.7}
        >
          <PackageCheck size={16} color={materialsUsed === true ? colors.textInverted : colors.textMuted} />
          <Text
            style={[
              styles.toggleBtnText,
              materialsUsed === true && styles.toggleBtnTextActive,
            ]}
          >
            Parts Were Used
          </Text>
        </TouchableOpacity>
      </View>

      {/* Materials Form Table */}
      {materialsUsed === true && (
        <View style={styles.materialsCard}>
          {materials.map((item, index) => (
            <View key={index} style={styles.materialRowContainer}>
              {/* Row Header with index and delete button */}
              <View style={styles.rowHeader}>
                <Text style={styles.rowNumberLabel}>Item #{index + 1}</Text>
                <TouchableOpacity
                  style={styles.deleteRowBtn}
                  onPress={() => handleRemoveMaterialRow(index)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Trash2 size={16} color={colors.danger} />
                </TouchableOpacity>
              </View>

              {/* Material Description Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.fieldLabel}>Material Description *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. 15mm Copper Pipe / Mixer tap replacement"
                  placeholderTextColor={colors.textMuted}
                  value={item.material_name || ''}
                  onChangeText={(text) => handleUpdateDescription(index, text)}
                />
              </View>

              {/* Price (£) Input */}
              <View style={styles.inputGroup}>
                <Text style={styles.fieldLabel}>Price (£) *</Text>
                <TextInput
                  style={styles.textInput}
                  keyboardType="decimal-pad"
                  value={item.unit_cost !== undefined && item.unit_cost !== null && item.unit_cost !== 0 ? String(item.unit_cost) : ''}
                  onChangeText={(val) => handleUpdatePrice(index, val)}
                  placeholder="0.00"
                  placeholderTextColor={colors.textMuted}
                />
              </View>
            </View>
          ))}

          {/* Add Another Material Button */}
          <TouchableOpacity
            style={styles.addMaterialBtn}
            onPress={handleAddMaterialRow}
            activeOpacity={0.7}
          >
            <Plus size={16} color={colors.accent} />
            <Text style={styles.addMaterialText}>+ Add Material</Text>
          </TouchableOpacity>

          {/* Total Cost Summary */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Materials Cost:</Text>
            <Text style={styles.totalValue}>{formatCurrency(calculateTotal())}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.base,
  },
  sectionLabel: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  helperText: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: spacing.borderRadius.md,
    gap: spacing.xs,
  },
  toggleBtnActiveNo: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  toggleBtnActiveYes: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  toggleBtnText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  toggleBtnTextActive: {
    color: colors.textInverted,
  },
  materialsCard: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  materialRowContainer: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: spacing.borderRadius.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  rowNumberLabel: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  deleteRowBtn: {
    padding: 4,
  },
  inputGroup: {
    marginBottom: 4,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderDark,
    borderRadius: spacing.borderRadius.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
    fontSize: typography.sizes.sm,
    color: colors.textPrimary,
  },
  addMaterialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.accent,
    borderRadius: spacing.borderRadius.sm,
    gap: spacing.xs,
  },
  addMaterialText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.accent,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  totalValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.black,
    color: colors.primary,
  },
});

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Boxes, AlertTriangle, Plus, PlusCircle, X, PackagePlus, Pencil, Trash2 } from 'lucide-react-native';
import { inventoryApi } from '../../api/inventoryApi';
import { InventoryItem } from '../../types';
import { colors, typography, spacing } from '../../theme';
import { Header, Input, Button, EmptyState, ErrorView } from '../../components/common';

interface WarehouseInventoryScreenProps {
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
}

export const WarehouseInventoryScreen: React.FC<WarehouseInventoryScreenProps> = ({
  onMenuPress,
  onNotificationPress,
  onProfilePress,
}) => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);

  // Restock Modal
  const [restockModalVisible, setRestockModalVisible] = useState(false);
  const [targetItem, setTargetItem] = useState<InventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState('');
  const [restockNotes, setRestockNotes] = useState('');
  const [restocking, setRestocking] = useState(false);

  // Create Item Modal
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('pcs');
  const [newItemMinThreshold, setNewItemMinThreshold] = useState('5');
  const [creating, setCreating] = useState(false);

  // Edit Item Modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editUnit, setEditUnit] = useState('pcs');
  const [editMinThreshold, setEditMinThreshold] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);

  const openEditItem = (item: InventoryItem) => {
    setEditItem(item);
    setEditName(item.itemName);
    setEditCategory(item.category || '');
    setEditUnit(item.unit || 'pcs');
    setEditMinThreshold(String(item.minThreshold || 5));
    setEditModalVisible(true);
  };

  const handleUpdateItem = async () => {
    if (!editItem) return;
    if (!editName.trim()) {
      Alert.alert('Validation', 'Item name is required.');
      return;
    }
    setEditSubmitting(true);
    try {
      await inventoryApi.updateInventoryItem(editItem.id, {
        itemName: editName.trim(),
        category: editCategory.trim(),
        unit: editUnit.trim(),
        minThreshold: parseInt(editMinThreshold, 10) || 5,
      });
      Alert.alert('Updated', `"${editName}" has been updated.`);
      setEditModalVisible(false);
      loadInventory();
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Could not update item.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDeleteItem = (item: InventoryItem) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${item.itemName}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await inventoryApi.deleteInventoryItem(item.id);
              Alert.alert('Deleted', `"${item.itemName}" has been removed.`);
              loadInventory();
            } catch (err: any) {
              Alert.alert('Delete Failed', err.message || 'Could not delete item.');
            }
          },
        },
      ]
    );
  };

  const loadInventory = useCallback(async () => {
    setError(null);
    try {
      const data = await inventoryApi.getInventory({
        lowStock: showLowStockOnly ? true : undefined,
      });
      setItems(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load warehouse inventory.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [showLowStockOnly]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const onRefresh = () => {
    setRefreshing(true);
    loadInventory();
  };

  const openRestockModal = (item: InventoryItem) => {
    setTargetItem(item);
    setRestockQty('');
    setRestockNotes('Warehouse intake');
    setRestockModalVisible(true);
  };

  const handleRestock = async () => {
    if (!targetItem) return;
    const qty = parseInt(restockQty, 10);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Invalid Quantity', 'Please enter a valid positive quantity to add to stock.');
      return;
    }

    setRestocking(true);
    try {
      await inventoryApi.restockItem(targetItem.id, {
        quantity: qty,
        notes: restockNotes.trim(),
      });

      Alert.alert('Stock Updated', `Added ${qty} ${targetItem.unit} to "${targetItem.itemName}".`);
      setRestockModalVisible(false);
      loadInventory();
    } catch (err: any) {
      Alert.alert('Restock Failed', err.message || 'Could not update inventory.');
    } finally {
      setRestocking(false);
    }
  };

  const handleCreateItem = async () => {
    if (!newItemName.trim()) {
      Alert.alert('Name Required', 'Please enter an item name.');
      return;
    }

    setCreating(true);
    try {
      await inventoryApi.createInventoryItem({
        itemName: newItemName.trim(),
        category: newItemCategory.trim() || 'General',
        currentQuantity: parseInt(newItemQty, 10) || 0,
        unit: newItemUnit.trim() || 'pcs',
        minThreshold: parseInt(newItemMinThreshold, 10) || 5,
        status: 'ACTIVE',
      });

      Alert.alert('Item Added 🎉', `Created "${newItemName}" in inventory.`);
      setCreateModalVisible(false);
      setNewItemName('');
      setNewItemQty('');
      loadInventory();
    } catch (err: any) {
      Alert.alert('Creation Failed', err.message || 'Could not create item.');
    } finally {
      setCreating(false);
    }
  };

  const filtered = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.itemName.toLowerCase().includes(q) ||
      (item.category && item.category.toLowerCase().includes(q)) ||
      (item.sku && item.sku.toLowerCase().includes(q))
    );
  });

  return (
    <View style={styles.container}>
      <Header
        title="Warehouse Inventory"
        subtitle={`${items.length} items in catalogue`}
        showNotificationBell
        showMenuToggle={!!onMenuPress}
        onMenuTogglePress={onMenuPress}
        onNotificationPress={onNotificationPress}
        onProfilePress={onProfilePress}
        rightAction={
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={() => setCreateModalVisible(true)}
            activeOpacity={0.7}
          >
            <Plus size={16} color={colors.textInverted} />
            <Text style={styles.headerActionBtnText}>Add Item</Text>
          </TouchableOpacity>
        }
      />

      <View style={styles.content}>
        <View style={styles.filterRow}>
          <Input
            placeholder="Search parts & materials..."
            value={search}
            onChangeText={setSearch}
            isSearch
            containerStyle={{ flex: 1, marginBottom: 0 }}
          />

          <TouchableOpacity
            style={[styles.lowStockToggle, showLowStockOnly && styles.lowStockToggleActive]}
            onPress={() => setShowLowStockOnly(!showLowStockOnly)}
          >
            <AlertTriangle
              size={14}
              color={showLowStockOnly ? colors.textInverted : colors.warningDark}
            />
            <Text
              style={[styles.lowStockToggleText, showLowStockOnly && styles.lowStockToggleTextActive]}
            >
              Low Stock
            </Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loaderWrapper}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loaderText}>Loading inventory catalogue...</Text>
          </View>
        ) : error ? (
          <ErrorView message={error} onRetry={loadInventory} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => {
              const isLowStock = item.currentQuantity <= item.minThreshold;
              return (
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <View style={styles.itemTitleGroup}>
                      <Text style={styles.itemName}>{item.itemName}</Text>
                      {item.category && <Text style={styles.itemCategory}>{item.category}</Text>}
                    </View>

                    {isLowStock && (
                      <View style={styles.lowStockBadge}>
                        <AlertTriangle size={11} color={colors.warningDark} />
                        <Text style={styles.lowStockBadgeText}>LOW STOCK</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.qtyRow}>
                    <View style={styles.qtyItem}>
                      <Text style={styles.qtyLabel}>In Stock</Text>
                      <Text
                        style={[
                          styles.qtyValue,
                          isLowStock && { color: colors.danger },
                        ]}
                      >
                        {item.currentQuantity} {item.unit}
                      </Text>
                    </View>

                    <View style={styles.qtyItem}>
                      <Text style={styles.qtyLabel}>Min Threshold</Text>
                      <Text style={styles.qtyValueSecondary}>
                        {item.minThreshold} {item.unit}
                      </Text>
                    </View>

                  </View>

                  <View style={styles.cardActions}>
                    <TouchableOpacity
                      style={styles.restockBtn}
                      onPress={() => openRestockModal(item)}
                      activeOpacity={0.7}
                    >
                      <PackagePlus size={14} color={colors.primary} />
                      <Text style={styles.restockBtnText}>Restock</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.restockBtn, { backgroundColor: '#eff6ff' }]}
                      onPress={() => openEditItem(item)}
                      activeOpacity={0.7}
                    >
                      <Pencil size={13} color="#2563eb" />
                      <Text style={[styles.restockBtnText, { color: '#2563eb' }]}>Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.restockBtn, { backgroundColor: '#fef2f2' }]}
                      onPress={() => handleDeleteItem(item)}
                      activeOpacity={0.7}
                    >
                      <Trash2 size={13} color={colors.danger} />
                      <Text style={[styles.restockBtnText, { color: colors.danger }]}>Delete</Text>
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
                title="No Inventory Items Found"
                message={
                  showLowStockOnly
                    ? 'All inventory items are currently above their minimum threshold.'
                    : 'No warehouse materials match your search query.'
                }
                actionTitle="Add New Item"
                onAction={() => setCreateModalVisible(true)}
              />
            }
          />
        )}
      </View>

      {/* Restock Modal */}
      <Modal visible={restockModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Restock {targetItem?.itemName}</Text>
              <TouchableOpacity onPress={() => setRestockModalVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.restockCurrentStock}>
              Current Stock: {targetItem?.currentQuantity} {targetItem?.unit}
            </Text>

            <Input
              label={`Quantity to Add (${targetItem?.unit || 'pcs'}) *`}
              placeholder="e.g. 10"
              value={restockQty}
              onChangeText={setRestockQty}
              keyboardType="numeric"
            />

            <Input
              label="Intake Notes / PO #"
              placeholder="e.g. Purchase Order #4928"
              value={restockNotes}
              onChangeText={setRestockNotes}
            />

            <Button
              title="Add Quantity to Stock"
              onPress={handleRestock}
              loading={restocking}
              variant="primary"
              style={{ marginTop: spacing.md }}
            />
          </View>
        </View>
      </Modal>

      {/* Create Item Modal */}
      <Modal visible={createModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Inventory Item</Text>
              <TouchableOpacity onPress={() => setCreateModalVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Input
              label="Item Name *"
              placeholder="e.g. 15mm Copper Pipe Elbow"
              value={newItemName}
              onChangeText={setNewItemName}
            />

            <Input
              label="Category"
              placeholder="e.g. Plumbing / Electrical"
              value={newItemCategory}
              onChangeText={setNewItemCategory}
            />

            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Input
                label="Initial Quantity"
                placeholder="20"
                value={newItemQty}
                onChangeText={setNewItemQty}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Unit"
                placeholder="pcs / meters"
                value={newItemUnit}
                onChangeText={setNewItemUnit}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <Input
              label="Minimum Alert Threshold"
              placeholder="5"
              value={newItemMinThreshold}
              onChangeText={setNewItemMinThreshold}
              keyboardType="numeric"
            />

            <Button
              title="Save to Warehouse"
              onPress={handleCreateItem}
              loading={creating}
              variant="primary"
              style={{ marginTop: spacing.md }}
            />
          </View>
        </View>
      </Modal>

      {/* Edit Item Modal */}
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit: {editItem?.itemName}</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <X size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <Input
                label="Item Name *"
                placeholder="e.g. 18mm Copper Pipe"
                value={editName}
                onChangeText={setEditName}
              />
              <Input
                label="Category"
                placeholder="e.g. Plumbing"
                value={editCategory}
                onChangeText={setEditCategory}
              />
              <Input
                label="Unit of Measurement"
                placeholder="pcs / m / kg / L"
                value={editUnit}
                onChangeText={setEditUnit}
              />
              <Input
                label="Minimum Alert Threshold"
                placeholder="5"
                value={editMinThreshold}
                onChangeText={setEditMinThreshold}
                keyboardType="numeric"
              />
            </ScrollView>

            <Button
              title={editSubmitting ? 'Saving...' : 'Save Changes'}
              onPress={handleUpdateItem}
              loading={editSubmitting}
              variant="primary"
              style={{ marginTop: spacing.md }}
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
  headerActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: spacing.borderRadius.sm,
    gap: 4,
  },
  headerActionBtnText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textInverted,
  },
  content: {
    flex: 1,
    paddingTop: spacing.md,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  lowStockToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningLight,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: spacing.borderRadius.md,
    gap: 4,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  lowStockToggleActive: {
    backgroundColor: colors.warning,
    borderColor: colors.warningDark,
  },
  lowStockToggleText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.warningDark,
  },
  lowStockToggleTextActive: {
    color: colors.textInverted,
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  itemTitleGroup: {
    flex: 1,
  },
  itemName: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
  },
  itemCategory: {
    fontSize: typography.sizes.xs,
    color: colors.textMuted,
    marginTop: 1,
  },
  lowStockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warningLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: spacing.borderRadius.full,
    gap: 4,
  },
  lowStockBadgeText: {
    fontSize: 9,
    fontWeight: typography.weights.bold,
    color: colors.warningDark,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.surfaceHighlight,
  },
  qtyItem: {
    gap: 2,
  },
  qtyLabel: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  qtyValue: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.black,
    color: colors.textPrimary,
  },
  qtyValueSecondary: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  restockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceHighlight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: spacing.borderRadius.sm,
    gap: 4,
  },
  restockBtnText: {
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
  restockCurrentStock: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.md,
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
});

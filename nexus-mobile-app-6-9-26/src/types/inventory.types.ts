export interface InventoryItem {
  id: number;
  itemName: string;
  sku?: string;
  description?: string;
  category?: string;
  currentQuantity: number;
  minThreshold: number;
  unit: string;
  supplier?: string;
  status: 'ACTIVE' | 'INACTIVE';
  stockStatus?: 'LOW STOCK' | 'NORMAL';
  createdAt?: string;
  updatedAt?: string;
}

export interface RestockPayload {
  quantity: number;
  notes?: string;
}

export interface TechInventoryPickerItem {
  id: number;
  itemName: string;
  unit: string;
}

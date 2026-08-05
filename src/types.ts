export interface Category {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface Branch {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  contactPerson: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  unit: string;
  costPrice: number;
  sellingPrice: number;
  currentStock: number;
  minStock: number;
  maxStock: number;
  supplierId: string;
  supplierName?: string;
  location?: string;
  updatedAt: string;
}

export interface StockInboundItem {
  productId: string;
  productSku: string;
  productName: string;
  quantity: number;
  costPrice: number;
  unit: string;
}

export interface StockInbound {
  id: string;
  docNo: string;
  poNo?: string;
  date: string;
  supplierId: string;
  supplierName: string;
  items: StockInboundItem[];
  totalAmount: number;
  note?: string;
  createdBy: string;
}

export interface RequisitionItem {
  productId: string;
  productSku: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  currentStockAtRequest?: number;
}

export interface BranchRequisition {
  id: string;
  docNo: string;
  date: string; // ISO or YYYY-MM-DD
  branchId: string;
  branchName: string;
  items: RequisitionItem[];
  totalItems: number;
  totalAmount: number;
  status: 'completed' | 'pending' | 'cancelled';
  note?: string;
  requestedBy: string;
  approvedBy?: string;
}

export interface POItem {
  productId: string;
  productSku: string;
  productName: string;
  currentStock: number;
  minStock: number;
  suggestedQty: number;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface AttachedDriveFile {
  id: string;
  name: string;
  url: string;
  mimeType?: string;
}

export interface PurchaseOrder {
  id: string;
  poNo: string;
  date: string;
  supplierId: string;
  supplierName: string;
  items: POItem[];
  totalAmount: number;
  status: 'draft' | 'ordered' | 'received';
  expectedDeliveryDate?: string;
  note?: string;
  createdBy: string;
  attachedFiles?: AttachedDriveFile[];
  sentViaGmailAt?: string;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  sheetTitle: string;
  lastSyncedAt: string | null;
  isConnected: boolean;
  userEmail?: string;
}

export type ActiveTab = 
  | 'products'
  | 'requisition'
  | 'inbound'
  | 'balance_report'
  | 'daily_branch_print'
  | 'low_stock_po'
  | 'master_data'
  | 'sheets_sync';

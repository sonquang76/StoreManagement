export type RoleType = 'Admin' | 'Staff' | 'Accountant';

export type TabId =
  | 'dashboard'
  | 'orders'
  | 'progress'
  | 'catalog'
  | 'customers'
  | 'debt'
  | 'reports'
  | 'payroll'
  | 'settings';

export type CatalogSubTab = 'items' | 'ledger' | 'scrap';

export type TaxGroupCode =
  | 'Goods_1_5'
  | 'Service_WithMaterial_4_5'
  | 'Service_NoMaterial_7';

export type WorkStatusCode = 'Received' | 'Processing' | 'Completed' | 'Delivered';
export type PaymentStatusCode = 'Paid' | 'Partial' | 'Unpaid';
export type PartIconType = 'piston' | 'rings' | 'sleeve' | 'valve' | 'cylinder' | 'service';

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  shortGreeting: string;
  role: RoleType;
  roleTitle: string;
  breadcrumb: string;
  eyebrow: string;
  subtitle: string;
}

export interface TaxGroupMeta {
  code: TaxGroupCode;
  name: string;
  short: string;
  rateText: string;
  vat: number;
  pit: number;
  total: number;
  desc: string;
  badge: string;
}

export interface CompatibleVehicle {
  id: string;
  brand: string;
  modelName: string;
  yearRange?: string | null;
}

export interface CategoryOption {
  id: string;
  name: string;
  type: 'Product' | 'Service';
}

export interface VehicleModelOption {
  id: string;
  brand: string;
  modelName: string;
  yearRange?: string | null;
}

export interface CatalogItem {
  id: string;
  sku: string;
  name: string;
  itemType: 'Product' | 'Service';
  iconType: PartIconType;
  defaultTaxGroup: TaxGroupCode;
  brand: string;
  model: string;
  yearRange: string;
  spec: string;
  supplierBrand: string;
  shelfLocation: string;
  costPrice?: number;
  mechanicPrice: number;
  retailPrice: number;
  stockQuantity: number;
  minStockAlert: number;
  categoryId?: string;
  categoryName?: string;
  isLowStock?: boolean;
  isActive?: boolean;
  imageUrl?: string | null;
  compatibleVehicles?: CompatibleVehicle[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  type: 'Mechanic' | 'Retail';
  totalDebt: number;
  overdueDays: number;
}

export interface OrderDetail {
  itemId: string;
  sku: string;
  name: string;
  itemType: 'Product' | 'Service';
  taxGroup: TaxGroupCode;
  quantity: number;
  unitPrice: number;
  costPrice?: number;
}

export interface Order {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  customerType: 'Mechanic' | 'Retail';
  assignedMechanic: string;
  orderDate: string;
  isOverdue: boolean;
  workStatus: WorkStatusCode;
  paymentStatus: PaymentStatusCode;
  totalAmount: number;
  paidAmount: number;
  debtAmount: number;
  note: string;
  isCancelled: boolean;
  details: OrderDetail[];
}

export interface ScrapRecord {
  id: string;
  scrapCode: string;
  date: string;
  orderCode: string;
  mechanic: string;
  itemId: string;
  sku: string;
  itemName: string;
  quantity: number;
  unitCost: number;
  reason: string;
  status: 'Pending' | 'Approved';
}

export interface InventoryTransaction {
  id: string;
  date: string;
  sku: string;
  itemName: string;
  type: 'Sale' | 'ScrapInternal' | 'Import' | 'SaleReturn' | 'StockTakeAdjustment';
  refCode: string;
  qtyChange: number;
  balanceAfter: number;
  unitCost: number;
  note: string;
}

export interface StockImportDetail {
  id: string;
  catalogItemId: string;
  sku: string;
  itemName: string;
  quantity: number;
  remainingQuantity: number;
  unitImportPrice: number;
}

export interface StockImport {
  id: string;
  importCode: string;
  supplierName: string;
  invoiceNumber?: string | null;
  invoiceDate?: string | null;
  importDate: string;
  totalAmount: number;
  status: 'Draft' | 'Completed' | 'Cancelled';
  note?: string | null;
  createdByUserId: string;
  details: StockImportDetail[];
}

export interface DebtPayment {
  id: string;
  code: string;
  customerName: string;
  date: string;
  amount: number;
  method: string;
  bankRef: string;
  allocations: string;
}

export interface Expense {
  id: string;
  date: string;
  ref: string;
  category: string;
  amount: number;
  desc: string;
}

export interface PayrollRecord {
  id: string;
  name: string;
  role: string;
  days: number;
  base: number;
  commission: number;
  bonus: number;
  deduction: number;
}

export interface RevenueDay {
  date: string;
  parts: number;
  service: number;
  isToday?: boolean;
}

export interface CatalogFilter {
  keyword: string;
  brand: string;
  spec: string;
  lowOnly: boolean;
}

export interface AccountingPeriod {
  label: string;
  isClosed: boolean;
  closedAt: string | null;
  closedBy: string | null;
}

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

export type ActiveModal =
  | { type: 'login' }
  | { type: 'new-order' }
  | { type: 'order-slip'; orderId: string }
  | { type: 'debt-payment'; custId?: string }
  | { type: 'scrap'; mode: 'create' | 'approve' }
  | { type: 'quick-import' }
  | { type: 'create-catalog-item' }
  | null;

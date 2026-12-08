import type { InventoryTransaction, StockImport } from '../types';
import { apiRequest } from './client';

interface BackendInventoryTransactionDto {
  id: string;
  catalogItemId: string;
  sku: string;
  itemName: string;
  transactionDate: string;
  transactionType: InventoryTransaction['type'];
  referenceId?: string | null;
  referenceCode?: string | null;
  quantityChange: number;
  balanceAfter: number;
  unitCost: number;
  note?: string | null;
  createdByUserId: string;
}

export interface CreateStockImportPayload {
  importCode?: string;
  supplierName: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  note?: string;
  completeImmediately: boolean;
  items: {
    catalogItemId: string;
    quantity: number;
    unitImportPrice: number;
  }[];
}

function formatIsoDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function mapBackendTransaction(dto: BackendInventoryTransactionDto): InventoryTransaction {
  return {
    id: dto.id,
    date: formatIsoDateTime(dto.transactionDate),
    sku: dto.sku,
    itemName: dto.itemName,
    type: dto.transactionType,
    refCode: dto.referenceCode || '—',
    qtyChange: dto.quantityChange,
    balanceAfter: dto.balanceAfter,
    unitCost: dto.unitCost,
    note: dto.note || '',
  };
}

export async function fetchInventoryTransactionsApi(
  signal?: AbortSignal
): Promise<InventoryTransaction[]> {
  const data = await apiRequest<BackendInventoryTransactionDto[]>(
    '/api/v1/inventory/transactions',
    { signal }
  );
  return data.map(mapBackendTransaction);
}

export async function fetchStockImportsApi(signal?: AbortSignal): Promise<StockImport[]> {
  const data = await apiRequest<StockImport[]>('/api/v1/inventory/imports', { signal });
  return data.map((imp) => ({
    ...imp,
    importDate: formatIsoDateTime(imp.importDate),
  }));
}

export async function createStockImportApi(
  payload: CreateStockImportPayload
): Promise<{ id: string; importCode: string; status: string }> {
  return apiRequest<{ id: string; importCode: string; status: string }>(
    '/api/v1/inventory/imports',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function completeStockImportApi(
  id: string
): Promise<{ id: string; importCode: string; status: string }> {
  return apiRequest<{ id: string; importCode: string; status: string }>(
    `/api/v1/inventory/imports/${id}/complete`,
    { method: 'POST' }
  );
}

export async function cancelStockImportApi(id: string): Promise<void> {
  return apiRequest<void>(`/api/v1/inventory/imports/${id}/cancel`, {
    method: 'POST',
  });
}

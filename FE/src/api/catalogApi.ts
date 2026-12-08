import type {
  CatalogItem,
  CategoryOption,
  CompatibleVehicle,
  PartIconType,
  TaxGroupCode,
  VehicleModelOption,
} from '../types';
import { apiRequest } from './client';

interface BackendCatalogItemDto {
  id: string;
  sku: string;
  name: string;
  categoryId: string;
  categoryName: string;
  itemType: 'Product' | 'Service';
  defaultTaxGroup: TaxGroupCode;
  specification?: string | null;
  supplierBrand?: string | null;
  shelfLocation?: string | null;
  costPrice?: number;
  mechanicPrice: number;
  retailPrice: number;
  stockQuantity: number;
  minStockAlert: number;
  isLowStock: boolean;
  imageUrl?: string | null;
  isActive: boolean;
  compatibleVehicles: CompatibleVehicle[];
}

export interface CatalogQueryParams {
  keyword?: string;
  brand?: string;
  model?: string;
  spec?: string;
  categoryId?: string;
  itemType?: 'Product' | 'Service';
  lowStockOnly?: boolean;
}

export interface CreateCatalogItemPayload {
  sku: string;
  name: string;
  categoryId: string;
  itemType: 1 | 2; // 1 = Product, 2 = Service (Shared.Kernel.Enums.ItemType)
  defaultTaxGroup: 1 | 2 | 3; // 1 = Goods_1_5, 2 = Service_WithMaterial_4_5, 3 = Service_NoMaterial_7
  specification?: string;
  supplierBrand?: string;
  shelfLocation?: string;
  costPrice: number;
  mechanicPrice: number;
  retailPrice: number;
  minStockAlert: number;
  imageUrl?: string;
  vehicleModelIds?: string[];
}

function inferIconType(item: BackendCatalogItemDto): PartIconType {
  if (item.itemType === 'Service') return 'service';
  const text = `${item.name} ${item.sku}`.toLowerCase();
  if (text.includes('piston') || text.includes('trái')) return 'piston';
  if (text.includes('bạc') || text.includes('xéc')) return 'rings';
  if (text.includes('sơ-mi') || text.includes('nòng') || text.includes('lòng')) return 'sleeve';
  if (text.includes('xupap') || text.includes('sú-pắp') || text.includes('bugi')) return 'valve';
  return 'cylinder';
}

export function mapBackendCatalogItem(dto: BackendCatalogItemDto): CatalogItem {
  const vehicles = dto.compatibleVehicles ?? [];
  const primary = vehicles[0];
  const uniqueBrands = Array.from(new Set(vehicles.map((v) => v.brand)));

  return {
    id: dto.id,
    sku: dto.sku,
    name: dto.name,
    itemType: dto.itemType,
    iconType: inferIconType(dto),
    defaultTaxGroup: dto.defaultTaxGroup,
    brand:
      uniqueBrands.length > 0
        ? uniqueBrands.join(' / ')
        : dto.itemType === 'Service'
          ? 'Dịch vụ'
          : 'Phổ thông',
    model:
      vehicles.length > 0
        ? vehicles.map((v) => v.modelName).join(', ')
        : dto.categoryName,
    yearRange: primary?.yearRange || '—',
    spec: dto.specification || '—',
    supplierBrand: dto.supplierBrand || '—',
    shelfLocation: dto.shelfLocation || '—',
    ...(dto.costPrice !== undefined ? { costPrice: dto.costPrice } : {}),
    mechanicPrice: dto.mechanicPrice,
    retailPrice: dto.retailPrice,
    stockQuantity: dto.stockQuantity,
    minStockAlert: dto.minStockAlert,
    categoryId: dto.categoryId,
    categoryName: dto.categoryName,
    isLowStock: dto.isLowStock,
    isActive: dto.isActive,
    imageUrl: dto.imageUrl ?? null,
    compatibleVehicles: vehicles,
  };
}

export async function fetchCategoriesApi(signal?: AbortSignal): Promise<CategoryOption[]> {
  return apiRequest<CategoryOption[]>('/api/v1/catalog/categories', { signal });
}

export async function fetchVehicleModelsApi(
  brand?: string,
  signal?: AbortSignal
): Promise<VehicleModelOption[]> {
  const qs = brand ? `?brand=${encodeURIComponent(brand)}` : '';
  return apiRequest<VehicleModelOption[]>(`/api/v1/catalog/vehicle-models${qs}`, { signal });
}

export async function fetchCatalogItemsApi(
  params: CatalogQueryParams = {},
  signal?: AbortSignal
): Promise<CatalogItem[]> {
  const search = new URLSearchParams();
  if (params.keyword?.trim()) search.set('keyword', params.keyword.trim());
  if (params.brand && params.brand !== 'ALL') search.set('brand', params.brand);
  if (params.model?.trim()) search.set('model', params.model.trim());
  if (params.spec && params.spec !== 'ALL') search.set('spec', params.spec);
  if (params.categoryId) search.set('categoryId', params.categoryId);
  if (params.itemType) search.set('itemType', params.itemType);
  if (params.lowStockOnly) search.set('lowStockOnly', 'true');

  const query = search.toString();
  const data = await apiRequest<BackendCatalogItemDto[]>(
    `/api/v1/catalog/items${query ? `?${query}` : ''}`,
    { signal }
  );
  return data.map(mapBackendCatalogItem);
}

export async function createCatalogItemApi(
  payload: CreateCatalogItemPayload
): Promise<{ id: string; sku: string }> {
  return apiRequest<{ id: string; sku: string }>('/api/v1/catalog/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

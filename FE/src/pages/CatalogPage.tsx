import { useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { CatalogChipFilters } from '../components/common/Filters';
import { useApp } from '../context/AppContext';
import type { CatalogItem } from '../types';
import { formatVND, PartThumb } from '../utils/formatters';

export function CatalogPage() {
  const {
    isApiMode,
    isCatalogLoading,
    currentUser,
    catalogSubTab,
    catalogFilter,
    safeCatalog,
    inventoryTransactions,
    stockImports,
    scrapRecords,
    setCatalogSubTab,
    setCatalogFilter,
    openModal,
    approveScrap,
    refreshCatalogData,
    completeStockImport,
    cancelStockImport,
  } = useApp();

  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);

  const role = currentUser.role;
  const showCost = role !== 'Staff';
  const kw = catalogFilter.keyword.toLowerCase();

  const items = safeCatalog.filter((i) => {
    if (catalogFilter.brand !== 'ALL') {
      const targetBrand = catalogFilter.brand.toLowerCase();
      const matchesPrimary = i.brand.toLowerCase().includes(targetBrand);
      const matchesCompat = i.compatibleVehicles?.some((v) =>
        v.brand.toLowerCase().includes(targetBrand)
      );
      if (!matchesPrimary && !matchesCompat) return false;
    }
    if (
      catalogFilter.spec !== 'ALL' &&
      !i.spec.toLowerCase().includes(catalogFilter.spec.toLowerCase())
    ) {
      return false;
    }
    if (catalogFilter.lowOnly && !(i.itemType === 'Product' && i.stockQuantity <= i.minStockAlert)) {
      return false;
    }
    if (
      kw &&
      !(
        i.name.toLowerCase().includes(kw) ||
        i.sku.toLowerCase().includes(kw) ||
        i.shelfLocation.toLowerCase().includes(kw) ||
        i.brand.toLowerCase().includes(kw) ||
        i.model.toLowerCase().includes(kw) ||
        i.spec.toLowerCase().includes(kw)
      )
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2C221E]">Phụ tùng &amp; Kho xưởng</h1>
          <p className="text-sm text-[#78675B] mt-0.5">
            {isApiMode
              ? 'Dữ liệu đồng bộ PostgreSQL (ẩn CostPrice với Staff ở tầng API)'
              : 'Danh mục đa thuộc tính kèm ảnh thực tế, Thẻ kho S2-HKD và Phiếu xuất hủy phôi'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isApiMode && (
            <button
              onClick={() => void refreshCatalogData()}
              disabled={isCatalogLoading}
              className="px-3 py-2 rounded-[10px] bg-white border border-[#E0D7CD] text-[#2C221E] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#FAF8F5]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCatalogLoading ? 'animate-spin' : ''}`} />
              Làm mới
            </button>
          )}
          {isApiMode && role === 'Admin' && (
            <button
              onClick={() => openModal({ type: 'create-catalog-item' })}
              className="px-3.5 py-2 rounded-[10px] bg-[#2C221E] hover:bg-[#3D302B] text-white text-xs font-semibold"
            >
              + Thêm phụ tùng
            </button>
          )}
          {(role === 'Admin' || (isApiMode && role === 'Staff')) && (
            <button
              onClick={() => openModal({ type: 'quick-import' })}
              className="px-3.5 py-2 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-xs font-semibold"
            >
              {role === 'Admin' ? '+ Tạo phiếu nhập' : '+ Tạo phiếu nhập nháp'}
            </button>
          )}
          <button
            onClick={() => openModal({ type: 'scrap', mode: 'create' })}
            className="px-3.5 py-2 rounded-[10px] bg-white border border-[#E0D7CD] text-[#2C221E] text-xs font-semibold"
          >
            + Báo hỏng phôi
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-[#EAE3DA] w-fit">
        <button
          onClick={() => setCatalogSubTab('items')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
            catalogSubTab === 'items' ? 'bg-[#2C221E] text-white' : 'text-[#6B594D]'
          }`}
        >
          Danh mục phụ tùng
        </button>
        {showCost && (
          <button
            onClick={() => setCatalogSubTab('ledger')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              catalogSubTab === 'ledger' ? 'bg-[#2C221E] text-white' : 'text-[#6B594D]'
            }`}
          >
            Thẻ kho (S2-HKD)
          </button>
        )}
        <button
          onClick={() => setCatalogSubTab('scrap')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
            catalogSubTab === 'scrap' ? 'bg-[#2C221E] text-white' : 'text-[#6B594D]'
          }`}
        >
          Xuất hủy phôi ({scrapRecords.filter((s) => s.status === 'Pending').length})
        </button>
      </div>

      {catalogSubTab === 'items' ? (
        <div className="bg-white rounded-2xl border border-[#EAE3DA] shadow-card overflow-hidden">
          <div className="p-4 border-b border-[#F2ECE4] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={catalogFilter.keyword}
                onChange={(e) => setCatalogFilter((prev) => ({ ...prev, keyword: e.target.value }))}
                placeholder="Lọc theo tên phụ tùng, dòng xe, đời xe, SKU, vị trí kệ..."
                className="w-full sm:w-96 px-3.5 py-2.5 bg-[#F3EEE8] rounded-xl text-xs outline-none focus:bg-white focus:border focus:border-[#B85D38]"
              />
              <span className="text-xs text-[#78675B]">
                Hiển thị <strong>{items.length}</strong> mã hàng
              </span>
            </div>
            <CatalogChipFilters />
          </div>

          {/* Mobile Card View (< 640px) */}
          <div className="sm:hidden divide-y divide-[#F2ECE4] tabular-nums">
            {items.map((i) => (
              <div
                key={i.id}
                onClick={() => setSelectedItem(i)}
                className="p-4 flex items-start gap-3 cursor-pointer active:bg-[#FAF8F5]"
              >
                <PartThumb iconType={i.iconType} sizeClass="w-12 h-12" />
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-sm text-[#2C221E]">{i.name}</div>
                  <div className="flex items-center gap-1.5 flex-wrap text-xs text-[#78675B] mt-1">
                    <span className="px-2 py-0.5 rounded bg-[#2C221E] text-[#E3B266] font-bold">
                      {i.shelfLocation}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[#F3EEE8] font-semibold text-[#2C221E]">
                      {i.brand} · {i.model}
                    </span>
                    <span
                      className={`font-bold ${
                        i.itemType === 'Product' && i.stockQuantity <= i.minStockAlert
                          ? 'text-[#9A6B2F]'
                          : 'text-[#2C221E]'
                      }`}
                    >
                      Tồn: {i.itemType === 'Service' ? 'DV' : `${i.stockQuantity}/${i.minStockAlert}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs mt-2">
                    <span className="font-bold text-[#9A6324]">Thợ: {formatVND(i.mechanicPrice)}</span>
                    <span className="text-[#78675B]">Lẻ: {formatVND(i.retailPrice)}</span>
                    {showCost && i.costPrice ? (
                      <span className="text-[#9A6B2F] font-semibold">Vốn: {formatVND(i.costPrice)}</span>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table (>= 640px) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FCFAF7] text-[#8A786B] text-xs font-semibold border-b border-[#EFE9E1]">
                <tr>
                  <th className="py-3 px-5">Hình ảnh / Tên phụ tùng &amp; Đời xe</th>
                  <th className="py-3 px-3">Vị trí kệ</th>
                  {showCost && <th className="py-3 px-3 text-right">Giá vốn</th>}
                  <th className="py-3 px-3 text-right">Giá thợ (B2B)</th>
                  <th className="py-3 px-3 text-right">Giá lẻ</th>
                  <th className="py-3 px-5 text-right">Tồn kho</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECE4] tabular-nums">
                {items.map((i) => (
                  <tr
                    key={i.id}
                    onClick={() => setSelectedItem(i)}
                    className="hover:bg-[#FAF8F5] cursor-pointer transition"
                  >
                    <td className="py-3 px-5">
                      <div className="flex items-center gap-3">
                        <PartThumb iconType={i.iconType} sizeClass="w-11 h-11" />
                        <div>
                          <div className="font-semibold text-[#2C221E]">{i.name}</div>
                          <div className="flex items-center gap-1.5 flex-wrap text-xs text-[#78675B] mt-0.5">
                            <span className="px-1.5 py-0.5 rounded bg-[#F3EEE8] font-semibold text-[#2C221E]">
                              {i.brand} · {i.model} ({i.yearRange})
                            </span>
                            <span>
                              {i.sku} · {i.supplierBrand}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-md bg-[#2C221E] text-[#E3B266] text-xs font-bold">
                        {i.shelfLocation}
                      </span>
                    </td>
                    {showCost && (
                      <td className="py-3 px-3 text-right font-semibold text-[#9A6B2F]">
                        {i.costPrice ? formatVND(i.costPrice) : '—'}
                      </td>
                    )}
                    <td className="py-3 px-3 text-right font-semibold text-[#9A6324]">
                      {formatVND(i.mechanicPrice)}
                    </td>
                    <td className="py-3 px-3 text-right">{formatVND(i.retailPrice)}</td>
                    <td
                      className={`py-3 px-5 text-right font-bold ${
                        i.itemType === 'Product' && i.stockQuantity <= i.minStockAlert
                          ? 'text-[#9A6B2F]'
                          : 'text-[#2C221E]'
                      }`}
                    >
                      {i.itemType === 'Service' ? 'Dịch vụ' : `${i.stockQuantity} / ${i.minStockAlert}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : catalogSubTab === 'ledger' ? (
        <div className="space-y-5">
          {isApiMode && (
            <div className="bg-white rounded-2xl border border-[#EAE3DA] shadow-card overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#EFE9E1] flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-[#2C221E]">
                    Phiếu nhập kho ({stockImports.length})
                  </div>
                  <div className="text-xs text-[#78675B]">
                    Admin duyệt phiếu Draft để cộng tồn, tính lại giá vốn bình quân &amp; ghi Thẻ kho
                  </div>
                </div>
              </div>
              {stockImports.length === 0 ? (
                <div className="p-5 text-xs text-[#8A786B]">Chưa có phiếu nhập kho nào.</div>
              ) : (
                <div className="divide-y divide-[#F2ECE4]">
                  {stockImports.map((imp) => (
                    <div
                      key={imp.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[#B85D38] tabular-nums">
                            {imp.importCode}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              imp.status === 'Completed'
                                ? 'bg-[#EEF6EE] text-[#2E6B3E]'
                                : imp.status === 'Draft'
                                  ? 'bg-[#FBF3E4] text-[#9A6B2F]'
                                  : 'bg-[#F9EAEA] text-[#A83A3A]'
                            }`}
                          >
                            {imp.status}
                          </span>
                          <span className="text-[#78675B]">{imp.importDate}</span>
                        </div>
                        <div className="font-semibold text-[#2C221E] mt-1">
                          {imp.supplierName}
                          {imp.invoiceNumber ? ` · HĐ ${imp.invoiceNumber}` : ''}
                        </div>
                        <div className="text-[#78675B] mt-0.5">
                          {imp.details
                            .map(
                              (d) =>
                                `${d.itemName} (+${d.quantity} × ${formatVND(d.unitImportPrice)})`
                            )
                            .join(', ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-bold text-[#2C221E] tabular-nums">
                          {formatVND(imp.totalAmount)}
                        </span>
                        {imp.status === 'Draft' && role === 'Admin' && (
                          <>
                            <button
                              onClick={() => void completeStockImport(imp.id)}
                              className="px-3 py-1.5 rounded-lg bg-[#B85D38] hover:bg-[#9D4C2B] text-white font-semibold"
                            >
                              Duyệt nhập
                            </button>
                            <button
                              onClick={() => void cancelStockImport(imp.id)}
                              className="px-3 py-1.5 rounded-lg border border-[#EAC7C7] text-[#A83A3A] font-semibold"
                            >
                              Hủy
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="bg-white rounded-2xl border border-[#EAE3DA] shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FCFAF7] text-[#8A786B] font-semibold border-b border-[#EFE9E1]">
                  <tr>
                    <th className="py-3 px-5">Thời gian</th>
                    <th className="py-3 px-3">Phụ tùng</th>
                    <th className="py-3 px-3">Chứng từ</th>
                    <th className="py-3 px-3 text-right">Biến động</th>
                    <th className="py-3 px-3 text-right">Tồn sau GD</th>
                    <th className="py-3 px-5 text-right">Giá vốn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2ECE4] tabular-nums">
                  {inventoryTransactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="py-3 px-5 text-[#78675B]">{tx.date}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[#2C221E]">{tx.itemName}</div>
                        <div className="text-xs text-[#8A786B]">{tx.note}</div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#B85D38]">{tx.refCode}</td>
                      <td
                        className={`py-3 px-3 text-right font-bold ${
                          tx.qtyChange > 0 ? 'text-[#9A6324]' : 'text-[#9A6B2F]'
                        }`}
                      >
                        {tx.qtyChange > 0 ? `+${tx.qtyChange}` : tx.qtyChange}
                      </td>
                      <td className="py-3 px-3 text-right font-bold">{tx.balanceAfter}</td>
                      <td className="py-3 px-5 text-right">{formatVND(tx.unitCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-5 shadow-card space-y-3">
          {scrapRecords.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-xl bg-[#FCFAF7] border border-[#EAE3DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-bold text-[#B85D38]">
                  {s.scrapCode} · Đơn {s.orderCode} · {s.date}
                </div>
                <div className="text-sm font-semibold text-[#2C221E] mt-0.5">
                  {s.itemName} (SL: {s.quantity})
                </div>
                <div className="text-xs text-[#78675B]">{s.reason}</div>
              </div>
              <div className="flex items-center gap-3">
                {showCost && (
                  <span className="text-xs font-bold text-[#9A6B2F] tabular-nums">
                    {formatVND(s.unitCost * s.quantity)}
                  </span>
                )}
                {s.status === 'Pending' && role === 'Admin' ? (
                  <button
                    onClick={() => approveScrap(s.id)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#B85D38] text-white text-xs font-semibold"
                  >
                    Duyệt
                  </button>
                ) : (
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      s.status === 'Pending'
                        ? 'bg-[#FBF3E4] text-[#9A6B2F]'
                        : 'bg-[#F5EFE6] text-[#9A6324]'
                    }`}
                  >
                    {s.status === 'Pending' ? 'Chờ duyệt' : 'Đã duyệt'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 bg-[#2C221E]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedItem(null);
          }}
        >
          <div className="animate-modal-enter bg-white rounded-2xl border border-[#EAE3DA] shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EDE6DD] flex items-center justify-between">
              <div className="text-sm font-bold text-[#2C221E]">Chi tiết kỹ thuật phụ tùng</div>
              <button
                onClick={() => setSelectedItem(null)}
                aria-label="Đóng chi tiết"
                className="p-1 text-[#8A786B] hover:text-[#2C221E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3.5">
                <PartThumb iconType={selectedItem.iconType} sizeClass="w-14 h-14" />
                <div>
                  <div className="text-xs font-bold text-[#B85D38] tabular-nums">{selectedItem.sku}</div>
                  <div className="text-base font-bold text-[#2C221E] mt-0.5">{selectedItem.name}</div>
                  <div className="text-xs text-[#78675B] mt-0.5">
                    Thương hiệu: <strong>{selectedItem.supplierBrand}</strong>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF8F5] p-3.5 rounded-xl border border-[#EAE3DA]">
                <div>
                  <span className="text-[#8A786B]">Dòng xe / Đời xe:</span>
                  <div className="font-semibold text-[#2C221E] mt-0.5">
                    {selectedItem.brand} · {selectedItem.model} ({selectedItem.yearRange})
                  </div>
                </div>
                <div>
                  <span className="text-[#8A786B]">Thông số / Vị trí:</span>
                  <div className="font-semibold text-[#2C221E] mt-0.5">
                    {selectedItem.spec} · {selectedItem.shelfLocation}
                  </div>
                </div>
                <div>
                  <span className="text-[#8A786B]">Tồn kho / Định mức:</span>
                  <div className="font-bold text-[#2C221E] mt-0.5 tabular-nums">
                    {selectedItem.itemType === 'Service'
                      ? 'Dịch vụ'
                      : `${selectedItem.stockQuantity} / ${selectedItem.minStockAlert}`}
                  </div>
                </div>
                <div>
                  <span className="text-[#8A786B]">Giá bán (Thợ / Lẻ):</span>
                  <div className="font-bold text-[#9A6324] mt-0.5 tabular-nums">
                    {formatVND(selectedItem.mechanicPrice)} / {formatVND(selectedItem.retailPrice)}
                  </div>
                </div>
                {showCost && selectedItem.costPrice !== undefined && (
                  <div className="col-span-2 pt-2 border-t border-[#EAE3DA]">
                    <span className="text-[#8A786B]">Giá vốn nhập kho:</span>{' '}
                    <strong className="text-[#9A6B2F] tabular-nums">
                      {formatVND(selectedItem.costPrice)}
                    </strong>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/formatters';
import { ModalWrapper } from './ModalWrapper';

interface ScrapModalProps {
  mode: 'create' | 'approve';
}

export function ScrapModal({ mode }: ScrapModalProps) {
  const { currentUser, scrapRecords, safeCatalog, orders, closeModal, approveScrap, submitScrap } = useApp();

  const products = safeCatalog.filter((i) => i.itemType === 'Product' && i.stockQuantity > 0);
  const activeOrders = orders.filter((o) => !o.isCancelled);

  const [itemId, setItemId] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(1);
  const [ordCode, setOrdCode] = useState(activeOrders[0]?.orderCode || 'DH-0286');
  const [reason, setReason] = useState('Xoáy lố Cos khi test lòng, xuất bù phụ tùng mới');

  if (mode === 'approve' && currentUser.role === 'Admin') {
    const pending = scrapRecords.filter((s) => s.status === 'Pending');
    return (
      <ModalWrapper maxWidth="max-w-xl">
        <div className="px-6 py-4 border-b border-[#EDE6DD] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#2C221E]">
              Đề xuất xuất hủy chờ duyệt ({pending.length})
            </h3>
            <p className="text-xs text-[#78675B]">
              Kiểm tra vật tư hỏng khi gia công và ghi nhận chi phí tổn thất
            </p>
          </div>
          <button onClick={closeModal} className="text-[#8A786B] hover:text-[#2C221E] p-1">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-3 max-h-[75vh] overflow-y-auto">
          {pending.length ? (
            pending.map((s) => (
              <div
                key={s.id}
                className="p-4 rounded-xl border border-[#EAE3DA] bg-[#FAF8F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#2C221E]">{s.scrapCode}</span>
                    <span className="text-xs text-[#78675B]">
                      · Đơn {s.orderCode} · Thợ: {s.mechanic}
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-[#2C221E] mt-1">
                    {s.itemName} (SL: {s.quantity})
                  </div>
                  <div className="text-xs text-[#6B594D] mt-0.5">{s.reason}</div>
                  <div className="text-xs font-semibold text-[#9A6B2F] tabular-nums mt-1">
                    Giá vốn tổn thất: {formatVND(s.unitCost * s.quantity)}
                  </div>
                </div>
                <button
                  onClick={() => approveScrap(s.id)}
                  className="px-4 py-2 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-xs font-semibold shrink-0"
                >
                  Duyệt phiếu
                </button>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-sm text-[#78675B]">
              Không còn phiếu xuất hủy nào chờ duyệt.
            </div>
          )}
        </div>
      </ModalWrapper>
    );
  }

  return (
    <ModalWrapper maxWidth="max-w-md">
      <div className="px-6 py-4 border-b border-[#EDE6DD] flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#2C221E]">Báo hỏng phôi / Xuất hủy vật tư</h3>
          <p className="text-xs text-[#78675B]">Trừ kho thực tế và gửi Admin duyệt tổn thất gia công</p>
        </div>
        <button onClick={closeModal} className="text-[#8A786B] hover:text-[#2C221E] p-1">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Phụ tùng bị hỏng</label>
          <select
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (Tồn: {p.stockQuantity} · {p.shelfLocation})
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Số lượng</label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(parseInt(e.target.value, 10) || 1)}
              className="w-full px-3 py-2.5 border border-[#E0D7CD] rounded-xl text-sm font-semibold tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Gắn đơn gia công</label>
            <select
              value={ordCode}
              onChange={(e) => setOrdCode(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
            >
              {activeOrders.map((o) => (
                <option key={o.id} value={o.orderCode}>
                  {o.orderCode} · {o.customerName}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Nguyên nhân kỹ thuật</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3 py-2.5 border border-[#E0D7CD] rounded-xl text-sm outline-none"
          />
        </div>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            onClick={closeModal}
            className="px-4 py-2.5 rounded-[10px] border border-[#E0D7CD] text-sm font-semibold text-[#5C4B40]"
          >
            Hủy
          </button>
          <button
            onClick={() => submitScrap(itemId, qty, ordCode, reason)}
            className="px-5 py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold"
          >
            Gửi phiếu xuất hủy
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function QuickImportModal() {
  const { isApiMode, currentUser, catalogItems, closeModal, submitQuickImport } = useApp();
  const products = catalogItems.filter((i) => i.itemType === 'Product');

  const [itemId, setItemId] = useState(products[0]?.id || '');
  const [qty, setQty] = useState(10);
  const [supplier, setSupplier] = useState('Đại lý Phụ tùng Tân Thành');
  const [unitImportPrice, setUnitImportPrice] = useState<number>(
    products[0]?.costPrice ?? products[0]?.mechanicPrice ?? 0
  );
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [completeImmediately, setCompleteImmediately] = useState(currentUser.role === 'Admin');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSelectItem = (nextId: string) => {
    setItemId(nextId);
    const found = products.find((p) => p.id === nextId);
    if (found) {
      setUnitImportPrice(found.costPrice ?? found.mechanicPrice ?? 0);
    }
  };

  const handleSubmit = async () => {
    if (!itemId || qty <= 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await submitQuickImport({
        itemId,
        qty,
        supplier,
        unitImportPrice,
        invoiceNumber,
        completeImmediately: currentUser.role === 'Admin' ? completeImmediately : false,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper maxWidth="max-w-md">
      <div className="px-6 py-4 border-b border-[#EDE6DD] flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#2C221E]">
            {currentUser.role === 'Admin'
              ? 'Tạo phiếu nhập kho bổ sung'
              : 'Lập phiếu nhập nháp (Draft)'}
          </h3>
          <p className="text-xs text-[#78675B]">
            Cộng tồn kho, tính giá vốn bình quân &amp; ghi Thẻ kho S2-HKD
          </p>
        </div>
        <button onClick={closeModal} className="text-[#8A786B] hover:text-[#2C221E] p-1">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#5C4B40] mb-1">
            Chọn mã phụ tùng nhập
          </label>
          <select
            value={itemId}
            onChange={(e) => handleSelectItem(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
          >
            {products.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} (Tồn: {i.stockQuantity} / Tối thiểu: {i.minStockAlert})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">
              Số lượng nhập thêm
            </label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(parseInt(e.target.value, 10) || 1)}
              className="w-full px-3 py-2.5 border border-[#E0D7CD] rounded-xl text-sm font-bold tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">
              Đơn giá nhập (VNĐ)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={unitImportPrice}
              onChange={(e) => setUnitImportPrice(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2.5 border border-[#E0D7CD] rounded-xl text-sm font-bold tabular-nums outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Nhà cung cấp</label>
            <input
              type="text"
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="w-full px-3 py-2.5 border border-[#E0D7CD] rounded-xl text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">
              Số hóa đơn (tuỳ chọn)
            </label>
            <input
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              placeholder="VD: HD-001234"
              className="w-full px-3 py-2.5 border border-[#E0D7CD] rounded-xl text-sm outline-none"
            />
          </div>
        </div>

        {isApiMode && (
          <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA]">
            {currentUser.role === 'Admin' ? (
              <label className="flex items-center gap-2.5 text-xs font-semibold text-[#2C221E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={completeImmediately}
                  onChange={(e) => setCompleteImmediately(e.target.checked)}
                  className="rounded border-[#C9B5A6] text-[#B85D38]"
                />
                <span>Duyệt hoàn tất ngay (cộng tồn &amp; ghi Thẻ kho)</span>
              </label>
            ) : (
              <div className="text-xs text-[#78675B]">
                Tài khoản <strong>Staff</strong> chỉ tạo phiếu nháp (<code>Draft</code>), chờ{' '}
                <strong>Admin</strong> duyệt hoàn tất.
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            onClick={closeModal}
            className="px-4 py-2.5 rounded-[10px] border border-[#E0D7CD] text-sm font-semibold text-[#5C4B40]"
          >
            Đóng
          </button>
          <button
            onClick={() => void handleSubmit()}
            disabled={isSubmitting || !itemId}
            className="px-5 py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] disabled:opacity-60 text-white text-sm font-semibold"
          >
            {isSubmitting
              ? 'Đang lưu...'
              : currentUser.role === 'Admin' && completeImmediately
                ? 'Xác nhận nhập kho'
                : 'Lưu phiếu nháp'}
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

export function CreateCatalogItemModal() {
  const { categories, vehicleModels, closeModal, createCatalogItem } = useApp();

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [itemType, setItemType] = useState<1 | 2>(1);
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [defaultTaxGroup, setDefaultTaxGroup] = useState<1 | 2 | 3>(1);
  const [specification, setSpecification] = useState('');
  const [supplierBrand, setSupplierBrand] = useState('');
  const [shelfLocation, setShelfLocation] = useState('');
  const [costPrice, setCostPrice] = useState(0);
  const [mechanicPrice, setMechanicPrice] = useState(0);
  const [retailPrice, setRetailPrice] = useState(0);
  const [minStockAlert, setMinStockAlert] = useState(3);
  const [selectedVehicleIds, setSelectedVehicleIds] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleVehicle = (id: string) => {
    setSelectedVehicleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim() || !categoryId || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await createCatalogItem({
        sku: sku.trim().toUpperCase(),
        name: name.trim(),
        categoryId,
        itemType,
        defaultTaxGroup,
        specification: specification.trim() || undefined,
        supplierBrand: supplierBrand.trim() || undefined,
        shelfLocation: shelfLocation.trim() || undefined,
        costPrice,
        mechanicPrice,
        retailPrice,
        minStockAlert: itemType === 2 ? 0 : minStockAlert,
        vehicleModelIds: selectedVehicleIds,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalWrapper maxWidth="max-w-lg">
      <div className="px-6 py-4 border-b border-[#EDE6DD] flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#2C221E]">Thêm phụ tùng / Dịch vụ mới</h3>
          <p className="text-xs text-[#78675B]">
            Tồn kho khởi tạo bằng 0 — chỉ tăng tồn qua Phiếu nhập kho
          </p>
        </div>
        <button onClick={closeModal} className="text-[#8A786B] hover:text-[#2C221E] p-1">
          <X className="w-5 h-5" />
        </button>
      </div>
      <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-3.5 max-h-[80vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Mã SKU *</label>
            <input
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="VD: PT-XUPAP-EX150"
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm uppercase outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Loại mặt hàng</label>
            <select
              value={itemType}
              onChange={(e) => {
                const nextType = Number(e.target.value) as 1 | 2;
                setItemType(nextType);
                setDefaultTaxGroup(nextType === 1 ? 1 : 3);
              }}
              className="w-full px-3 py-2 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
            >
              <option value={1}>Phụ tùng / Vật tư (Product)</option>
              <option value={2}>Công gia công (Service)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Tên mặt hàng *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: Bộ Xupap Exciter 150 UMA"
            className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Nhóm danh mục</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Nhóm thuế TT40</label>
            <select
              value={defaultTaxGroup}
              onChange={(e) => setDefaultTaxGroup(Number(e.target.value) as 1 | 2 | 3)}
              className="w-full px-3 py-2 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
            >
              <option value={1}>Hàng hóa 1,5%</option>
              <option value={2}>Gia công bao thầu 4,5%</option>
              <option value={3}>Công gia công 7%</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Thông số / Cos</label>
            <input
              type="text"
              value={specification}
              onChange={(e) => setSpecification(e.target.value)}
              placeholder="VD: Cos 1"
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Thương hiệu</label>
            <input
              type="text"
              value={supplierBrand}
              onChange={(e) => setSupplierBrand(e.target.value)}
              placeholder="VD: UMA / Zin"
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Vị trí kệ</label>
            <input
              type="text"
              value={shelfLocation}
              onChange={(e) => setShelfLocation(e.target.value)}
              placeholder="VD: Kệ A1-02"
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Giá vốn</label>
            <input
              type="number"
              min={0}
              step={1000}
              value={costPrice}
              onChange={(e) => setCostPrice(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Giá thợ</label>
            <input
              type="number"
              min={0}
              step={1000}
              value={mechanicPrice}
              onChange={(e) => setMechanicPrice(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Giá lẻ</label>
            <input
              type="number"
              min={0}
              step={1000}
              value={retailPrice}
              onChange={(e) => setRetailPrice(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm tabular-nums outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Tồn tối thiểu</label>
            <input
              type="number"
              min={0}
              disabled={itemType === 2}
              value={itemType === 2 ? 0 : minStockAlert}
              onChange={(e) => setMinStockAlert(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 border border-[#E0D7CD] rounded-xl text-sm tabular-nums outline-none disabled:bg-[#F3EEE8]"
            />
          </div>
        </div>

        {vehicleModels.length > 0 && (
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1.5">
              Dòng xe tương thích
            </label>
            <div className="flex flex-wrap gap-2">
              {vehicleModels.map((v) => {
                const checked = selectedVehicleIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => toggleVehicle(v.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                      checked
                        ? 'bg-[#2C221E] text-white border-[#2C221E]'
                        : 'bg-[#FAF8F5] text-[#5C4B40] border-[#E0D7CD]'
                    }`}
                  >
                    {v.brand} · {v.modelName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2.5 rounded-[10px] border border-[#E0D7CD] text-sm font-semibold text-[#5C4B40]"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !categoryId}
            className="px-5 py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] disabled:opacity-60 text-white text-sm font-semibold"
          >
            {isSubmitting ? 'Đang tạo...' : 'Lưu mặt hàng mới'}
          </button>
        </div>
      </form>
    </ModalWrapper>
  );
}

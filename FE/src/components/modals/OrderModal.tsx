import { useState } from 'react';
import { AlertCircle, Tag, Trash2, X } from 'lucide-react';
import { useApp, type OrderDraftItem } from '../../context/AppContext';
import { TAX_GROUPS } from '../../data/mockData';
import { formatVND, PartThumb } from '../../utils/formatters';
import { ModalWrapper } from './ModalWrapper';

export function OrderModal() {
  const { customers, safeCatalog, closeModal, showToast, submitNewOrder } = useApp();

  const [custId, setCustId] = useState('CUS-01');
  const [taxMode, setTaxMode] = useState<'SPLIT' | 'BUNDLE'>('SPLIT');
  const [payType, setPayType] = useState<'DEBT' | 'PAID'>('DEBT');
  const [note, setNote] = useState('');
  const [quickFilter, setQuickFilter] = useState('ALL');
  const [draft, setDraft] = useState<OrderDraftItem[]>([
    { itemId: 'IT-07', qty: 1 },
    { itemId: 'IT-01', qty: 1 },
  ]);

  const cust = customers.find((c) => c.id === custId) || customers[0];
  const isMech = cust.type === 'Mechanic';

  const filteredSelectItems = safeCatalog.filter((i) => {
    if (quickFilter === 'Honda') return i.brand === 'Honda';
    if (quickFilter === 'Yamaha') return i.brand === 'Yamaha';
    if (quickFilter === 'Cos 1') return i.spec === 'Cos 1';
    if (quickFilter === 'Service') return i.itemType === 'Service';
    return true;
  });

  const [selectedItemId, setSelectedItemId] = useState(filteredSelectItems[0]?.id || 'IT-01');

  const currentSelectId = filteredSelectItems.some((i) => i.id === selectedItemId)
    ? selectedItemId
    : filteredSelectItems[0]?.id || '';

  const handleCustChange = (newCustId: string) => {
    setCustId(newCustId);
    const nextCust = customers.find((c) => c.id === newCustId);
    if (nextCust && nextCust.type !== 'Mechanic') {
      setPayType('PAID');
    }
  };

  const handleAddRow = () => {
    const item = safeCatalog.find((i) => i.id === currentSelectId);
    if (!item) return;
    const ex = draft.find((r) => r.itemId === currentSelectId);
    const nextQty = (ex ? ex.qty : 0) + 1;
    if (item.itemType === 'Product' && nextQty > item.stockQuantity) {
      showToast(
        `Không đủ tồn kho cho <strong>${item.name}</strong> (hiện còn ${item.stockQuantity}).`,
        'warning'
      );
      return;
    }
    if (ex) {
      setDraft((prev) => prev.map((r) => (r.itemId === currentSelectId ? { ...r, qty: nextQty } : r)));
    } else {
      setDraft((prev) => [...prev, { itemId: currentSelectId, qty: 1 }]);
    }
  };

  const handleChangeQty = (idx: number, delta: number) => {
    const r = draft[idx];
    if (!r) return;
    const it = safeCatalog.find((i) => i.id === r.itemId);
    const nq = r.qty + delta;
    if (nq <= 0) {
      setDraft((prev) => prev.filter((_, i) => i !== idx));
    } else if (it && it.itemType === 'Product' && nq > it.stockQuantity) {
      showToast(`Vượt quá tồn kho hiện có (${it.stockQuantity}).`, 'warning');
    } else {
      setDraft((prev) => prev.map((row, i) => (i === idx ? { ...row, qty: nq } : row)));
    }
  };

  const handleRemoveRow = (idx: number) => {
    setDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  let total = 0;
  let estimatedTax = 0;

  return (
    <ModalWrapper maxWidth="max-w-3xl">
      <div className="px-6 py-4 border-b border-[#EDE6DD] flex items-center justify-between bg-white">
        <div>
          <h3 className="text-base font-bold text-[#2C221E]">
            Tạo đơn hàng hỗn hợp (Phụ tùng &amp; Gia công)
          </h3>
          <p className="text-xs text-[#78675B]">
            Trừ kho nguyên tử ACID &amp; phân loại thuế Thông tư 40 ngay lúc chốt
          </p>
        </div>
        <button onClick={closeModal} aria-label="Đóng cửa sổ" className="text-[#8A786B] hover:text-[#2C221E] p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
        <div
          className={`p-3.5 rounded-xl border ${
            isMech ? 'bg-[#FAF8F5] border-[#EAE3DA]' : 'bg-[#FBF3E4]/60 border-[#EADBC0]'
          } space-y-2.5`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-bold text-[#2C221E]">Khách hàng / Tiệm sửa xe</label>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                isMech ? 'bg-[#EFE9E1] text-[#5C4B40]' : 'bg-[#FBF3E4] text-[#9A6B2F]'
              }`}
            >
              <Tag className="w-3 h-3" />
              {isMech ? 'Đang áp dụng: BẢNG GIÁ THỢ MỐI (B2B)' : 'Đang áp dụng: BẢNG GIÁ KHÁCH LẺ'}
            </span>
          </div>
          <select
            value={custId}
            onChange={(e) => handleCustChange(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm font-medium outline-none focus:border-[#B85D38]"
          >
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.type === 'Mechanic' ? 'Thợ mối B2B' : 'Khách lẻ'}
                {c.totalDebt > 0 ? ` (Nợ: ${formatVND(c.totalDebt)})` : ''}
              </option>
            ))}
          </select>
          {cust.overdueDays > 30 && (
            <div className="flex items-center gap-2 text-xs text-[#A83A3A] bg-[#F9EAEA] border border-[#EAC7C7] px-3 py-2 rounded-lg font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>
                Cảnh báo: Khách đang có khoản nợ quá hạn <strong>{cust.overdueDays} ngày</strong> (
                {formatVND(cust.totalDebt)}). Vui lòng nhắc thanh toán!
              </span>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-[#5C4B40] mb-1.5">
            Chế độ tính thuế Thông tư 40/2021/TT-BTC cho đơn hỗn hợp
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setTaxMode('SPLIT')}
              className={`p-3 rounded-xl border text-left transition ${
                taxMode === 'SPLIT'
                  ? 'bg-[#F7ECE6] text-[#2C221E] border-[#B85D38]'
                  : 'bg-white text-[#2C221E] border-[#E0D7CD] hover:bg-[#FAF8F5]'
              }`}
            >
              <div className="text-xs font-bold flex items-center justify-between gap-2">
                <span>Tách riêng bán hàng + công máy</span>
                <span
                  className={`px-2 py-0.5 rounded text-xs shrink-0 ${
                    taxMode === 'SPLIT' ? 'bg-[#B85D38] text-white' : 'bg-[#F3EEE8] text-[#5C4B40]'
                  }`}
                >
                  1,5% + 7%
                </span>
              </div>
              <div className="text-xs mt-1 text-[#78675B]">
                Phụ tùng chịu 1,5%, tiền công máy chịu 7%
              </div>
            </button>
            <button
              type="button"
              onClick={() => setTaxMode('BUNDLE')}
              className={`p-3 rounded-xl border text-left transition ${
                taxMode === 'BUNDLE'
                  ? 'bg-[#F7ECE6] text-[#2C221E] border-[#B85D38]'
                  : 'bg-white text-[#2C221E] border-[#E0D7CD] hover:bg-[#FAF8F5]'
              }`}
            >
              <div className="text-xs font-bold flex items-center justify-between gap-2">
                <span>Gộp gói bao thầu vật tư</span>
                <span
                  className={`px-2 py-0.5 rounded text-xs shrink-0 ${
                    taxMode === 'BUNDLE' ? 'bg-[#B85D38] text-white' : 'bg-[#FBF3E4] text-[#9A6B2F]'
                  }`}
                >
                  Trọn gói 4,5%
                </span>
              </div>
              <div className="text-xs mt-1 text-[#78675B]">
                Áp dụng 4,5% toàn đơn khi làm trọn gói đầu lòng
              </div>
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA] space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="text-xs font-bold text-[#8C4224]">Thêm phụ tùng hoặc công gia công</label>
            <div className="flex items-center gap-1 flex-wrap">
              {['ALL', 'Honda', 'Yamaha', 'Cos 1', 'Service'].map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setQuickFilter(chip)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    quickFilter === chip
                      ? 'bg-[#B85D38] text-white border-[#B85D38]'
                      : 'bg-white text-[#6B594D] border-[#E0D7CD]'
                  }`}
                >
                  {chip === 'ALL' ? 'Tất cả' : chip === 'Service' ? 'Công máy' : chip}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              value={currentSelectId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="w-full min-w-0 flex-1 px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-xs sm:text-sm outline-none"
            >
              {filteredSelectItems.map((i) => (
                <option key={i.id} value={i.id}>
                  [{i.itemType === 'Service' ? 'CÔNG' : `${i.shelfLocation} · Tồn ${i.stockQuantity}`}] {i.name} (
                  {i.brand}) — {formatVND(isMech ? i.mechanicPrice : i.retailPrice)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddRow}
              className="px-4 py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-xs sm:text-sm font-semibold shrink-0 whitespace-nowrap"
            >
              + Thêm
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {draft.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#8A786B] border border-dashed border-[#E0D7CD] rounded-xl">
              Chưa có hạng mục nào
            </div>
          ) : (
            draft.map((r, idx) => {
              const it = safeCatalog.find((x) => x.id === r.itemId);
              if (!it) return null;
              const price = isMech ? it.mechanicPrice : it.retailPrice;
              const line = price * r.qty;
              total += line;
              const taxKey = taxMode === 'BUNDLE' ? 'Service_WithMaterial_4_5' : it.defaultTaxGroup;
              const tax = TAX_GROUPS[taxKey];
              estimatedTax += line * tax.total;

              return (
                <div
                  key={`${r.itemId}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA]"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <PartThumb iconType={it.iconType} sizeClass="w-10 h-10" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                            it.itemType === 'Service'
                              ? 'bg-[#F7ECE6] text-[#9B4A28]'
                              : 'bg-[#F5EFE6] text-[#9A6324]'
                          }`}
                        >
                          {it.itemType === 'Service' ? 'Gia công' : `${it.brand} · ${it.spec}`}
                        </span>
                        <span className="text-xs font-medium text-[#78675B]">{it.shelfLocation}</span>
                        <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${tax.badge}`}>
                          {tax.short}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-[#2C221E] mt-1 truncate">{it.name}</div>
                      <div className="text-xs text-[#78675B] tabular-nums">
                        Đơn giá ({isMech ? 'Giá thợ B2B' : 'Giá lẻ'}):{' '}
                        <strong className="text-[#2C221E]">{formatVND(price)}</strong>
                        {it.itemType === 'Product' ? (
                          <>
                            {' '}
                            · Tồn kệ: <strong>{it.stockQuantity}</strong>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EAE3DA]">
                    <div className="flex items-center bg-white border border-[#E0D7CD] rounded-lg overflow-hidden">
                      <button
                        type="button"
                        aria-label="Giảm số lượng"
                        onClick={() => handleChangeQty(idx, -1)}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center text-xs font-bold hover:bg-[#FAF8F5]"
                      >
                        −
                      </button>
                      <span className="px-3 py-1.5 text-xs font-semibold tabular-nums">{r.qty}</span>
                      <button
                        type="button"
                        aria-label="Tăng số lượng"
                        onClick={() => handleChangeQty(idx, 1)}
                        className="min-w-[38px] min-h-[38px] flex items-center justify-center text-xs font-bold hover:bg-[#FAF8F5]"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-sm font-bold text-[#2C221E] tabular-nums w-24 text-right">
                      {formatVND(line)}
                    </div>
                    <button
                      type="button"
                      aria-label="Xóa dòng"
                      onClick={() => handleRemoveRow(idx)}
                      className="min-w-[38px] min-h-[38px] flex items-center justify-center text-[#99877A] hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Hình thức thanh toán</label>
            <select
              value={isMech ? payType : 'PAID'}
              onChange={(e) => setPayType(e.target.value as 'DEBT' | 'PAID')}
              className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
            >
              <option value="DEBT" disabled={!isMech}>
                Ghi công nợ phiếu (Thợ mối B2B)
              </option>
              <option value="PAID">Thanh toán đủ ngay</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Ghi chú kỹ thuật</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Đầu lòng Wave Cos 1, giao chiều..."
              className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38]"
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs text-[#5C4B40]">
              Tổng giá trị đơn hàng · Thuế TT40 dự kiến:{' '}
              <strong className="text-[#9A6B2F] tabular-nums">{formatVND(estimatedTax)}</strong>
            </div>
            <div className="text-xs text-[#78675B] mt-0.5">
              Giao dịch nguyên tử ACID • Tự động xuất phiếu gửi Zalo
            </div>
          </div>
          <div className="text-xl font-bold tabular-nums text-[#B85D38]">{formatVND(total)}</div>
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2.5 rounded-[10px] border border-[#E0D7CD] text-sm font-semibold text-[#5C4B40] hover:bg-[#FAF8F5]"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={() => submitNewOrder({ custId, taxMode, payType: isMech ? payType : 'PAID', note, draft })}
            className="px-5 py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold"
          >
            Chốt đơn &amp; Trừ kho
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}

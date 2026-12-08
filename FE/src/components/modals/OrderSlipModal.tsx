import { Copy, FileText, Printer, RotateCcw, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/formatters';
import { ModalWrapper } from './ModalWrapper';

interface OrderSlipModalProps {
  orderId: string;
}

export function OrderSlipModal({ orderId }: OrderSlipModalProps) {
  const { safeOrders, customers, currentUser, accountingPeriod, closeModal, showToast, executeSoftCancel } =
    useApp();

  const order = safeOrders.find((o) => o.id === orderId);
  if (!order) return null;

  const cust = customers.find((c) => c.id === order.customerId);
  const canCancel = currentUser.role === 'Admin' && !order.isCancelled && !accountingPeriod.isClosed;

  const handleCopyZalo = () => {
    const text = [
      `[XƯỞNG 360] PHIẾU GIAO NHẬN ${order.orderCode}`,
      `Khách hàng: ${order.customerName}`,
      ...order.details.map((d) => `- ${d.name} (x${d.quantity}): ${formatVND(d.unitPrice * d.quantity)}`),
      `Tổng tiền: ${formatVND(order.totalAmount)} | Còn nợ: ${formatVND(order.debtAmount)}`,
      `VCB: 0071000360888 (PHAM TY)`,
    ].join('\n');

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast(`Đã sao chép phiếu <strong>${order.orderCode}</strong> để dán gửi Zalo.`, 'success');
  };

  return (
    <ModalWrapper maxWidth="max-w-3xl">
      <div className="px-6 py-4 border-b border-[#EDE6DD] flex items-center justify-between bg-white">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#B85D38]" />
          <span className="text-sm font-bold text-[#2C221E]">
            Phiếu Giao Nhận / Tính Tiền Nội Bộ — {order.orderCode}
          </span>
        </div>
        <button onClick={closeModal} className="text-[#8A786B] hover:text-[#2C221E] p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-5 bg-[#FAF8F5] max-h-[82vh] overflow-y-auto">
        <div id="printable-slip" className="bg-white border border-[#EAE3DA] rounded-2xl p-6 max-w-xl mx-auto shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#2C221E]">
            <div>
              <div className="text-base font-extrabold tracking-tight text-[#2C221E]">
                XƯỞNG 360 — PHỤ TÙNG &amp; GIA CÔNG
              </div>
              <div className="text-xs text-[#6B594D] mt-0.5">
                Xoáy nòng · Làm sú-pắp · Ép dên · Phụ tùng xe máy chính hãng
              </div>
              <div className="text-xs text-[#6B594D]">
                Chi nhánh chính · ĐT/Zalo: <strong>0909.360.888</strong>
              </div>
            </div>
            <div className="sm:text-right">
              <span className="inline-block px-2.5 py-1 rounded-lg bg-[#2C221E] text-white text-xs font-bold tabular-nums">
                {order.orderCode}
              </span>
              <div className="text-xs text-[#78675B] mt-1">{order.orderDate}</div>
            </div>
          </div>

          <div className="text-center my-4">
            <h2 className="text-base font-extrabold uppercase tracking-wide text-[#2C221E]">
              PHIẾU GIAO NHẬN / PHIẾU TÍNH TIỀN
            </h2>
            <p className="text-xs text-[#78675B] mt-0.5">
              (Chứng từ đối chiếu nội bộ theo Nghị định 123/2020/NĐ-CP — Không phải hóa đơn GTGT)
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA] text-xs space-y-1 mb-4">
            <div className="flex justify-between gap-2">
              <span>
                Khách hàng: <strong className="text-[#2C221E]">{order.customerName}</strong>
              </span>
              <span>
                SĐT: <strong>{cust?.phone || '—'}</strong>
              </span>
            </div>
            <div className="text-[#6B594D]">Ghi chú: {order.note}</div>
          </div>

          <table className="w-full text-xs border-collapse mb-4">
            <thead>
              <tr className="border-y border-[#E0D7CD] bg-[#FAF8F5] text-[#5C4B40]">
                <th className="py-2 px-2 text-left">Hạng mục</th>
                <th className="py-2 px-2 text-center">SL</th>
                <th className="py-2 px-2 text-right">Đơn giá</th>
                <th className="py-2 px-2 text-right">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9E1]">
              {order.details.map((d, idx) => (
                <tr key={`${d.sku}-${idx}`}>
                  <td className="py-2.5 px-2">
                    <div className="font-semibold text-[#2C221E]">{d.name}</div>
                    <div className="text-xs text-[#8A786B]">
                      {d.sku} · {d.itemType === 'Service' ? 'Dịch vụ gia công' : 'Phụ tùng'}
                    </div>
                  </td>
                  <td className="py-2.5 px-2 text-center font-semibold tabular-nums">{d.quantity}</td>
                  <td className="py-2.5 px-2 text-right tabular-nums">{formatVND(d.unitPrice)}</td>
                  <td className="py-2.5 px-2 text-right font-semibold tabular-nums">
                    {formatVND(d.unitPrice * d.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-[#E0D7CD] pt-3 flex flex-col sm:flex-row justify-between gap-4 text-xs">
            <div className="text-[#6B594D] space-y-0.5">
              <div className="font-semibold text-[#2C221E]">Chuyển khoản thanh toán:</div>
              <div>
                Vietcombank · STK: <strong className="tabular-nums text-[#2C221E]">0071000360888</strong>
              </div>
              <div>
                Chủ TK: <strong>PHAM TY</strong> · ND: <strong>{order.orderCode}</strong>
              </div>
            </div>
            <div className="sm:w-52 space-y-1 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#78675B]">Tổng cộng:</span>
                <strong className="text-[#2C221E]">{formatVND(order.totalAmount)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#78675B]">Đã thanh toán:</span>
                <span className="font-semibold text-[#9A6324]">{formatVND(order.paidAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#EAE3DA] pt-1 text-sm">
                <span className="font-bold text-[#2C221E]">Còn nợ:</span>
                <span className={`font-bold ${order.debtAmount > 0 ? 'text-[#9A6B2F]' : 'text-[#9A6324]'}`}>
                  {formatVND(order.debtAmount)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 mt-4 max-w-xl mx-auto">
          <div>
            {canCancel ? (
              <button
                onClick={() => executeSoftCancel(order.id)}
                className="px-3.5 py-2 rounded-[10px] border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Hủy mềm &amp; Hoàn kho
              </button>
            ) : order.isCancelled ? (
              <span className="text-xs font-semibold text-rose-600">Đơn đã hủy mềm &amp; hoàn kho</span>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyZalo}
              className="px-3.5 py-2 rounded-[10px] border border-[#E0D7CD] bg-white hover:bg-[#FAF8F5] text-[#2C221E] text-xs font-semibold flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5 text-[#B85D38]" /> Copy gửi Zalo
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> In phiếu (A5)
            </button>
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
}

import { FileText, RotateCcw, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PAYMENT_STATUS, WORK_STATUS } from '../data/mockData';
import { formatVND } from '../utils/formatters';

export function OrdersPage() {
  const {
    currentUser,
    safeOrders,
    accountingPeriod,
    openModal,
    executeSoftCancel,
    setTab,
    showToast,
  } = useApp();

  const role = currentUser.role;

  const handleOpenNewOrder = () => {
    if (accountingPeriod.isClosed) {
      showToast('Kỳ kế toán 11/2026 đã khóa sổ. Không thể tạo chứng từ mới!', 'error');
      return;
    }
    openModal({ type: 'new-order' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2C221E]">Quản lý đơn hàng</h1>
          <p className="text-sm text-[#78675B] mt-1">
            Tập trung giao dịch, thanh toán, gửi phiếu Zalo A5 và hủy mềm hoàn kho
          </p>
        </div>
        {role !== 'Accountant' && (
          <button
            onClick={handleOpenNewOrder}
            className="px-4 py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold self-start"
          >
            + Tạo đơn hàng
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE3DA] shadow-card overflow-hidden">
        {/* Mobile Card View (< 640px) */}
        <div className="sm:hidden divide-y divide-[#F2ECE4]">
          {safeOrders.map((o) => {
            const ws = WORK_STATUS[o.workStatus];
            const ps = PAYMENT_STATUS[o.paymentStatus];
            const canCancel = role === 'Admin' && !o.isCancelled && !accountingPeriod.isClosed;
            return (
              <div key={o.id} className={`p-4 space-y-3 ${o.isCancelled ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-sm text-[#B85D38] tabular-nums">{o.orderCode}</div>
                    <div className="text-xs font-semibold text-[#2C221E] mt-0.5">{o.customerName}</div>
                  </div>
                  <div className="text-sm font-bold tabular-nums text-[#2C221E]">
                    {formatVND(o.totalAmount)}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${ps.badge}`}>
                    {ps.label}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${ws.badge}`}>
                    {ws.label}
                  </span>
                  {o.debtAmount > 0 && role !== 'Staff' && !o.isCancelled && (
                    <button
                      onClick={() => setTab('debt')}
                      className="text-xs font-semibold text-[#B85D38] underline ml-1"
                    >
                      Thu nợ →
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => openModal({ type: 'order-slip', orderId: o.id })}
                    className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F7ECE6] text-[#8C4224] text-xs font-semibold"
                  >
                    <Send className="w-3.5 h-3.5" /> Xem phiếu / Zalo
                  </button>
                  {canCancel && (
                    <button
                      onClick={() => executeSoftCancel(o.id)}
                      className="min-h-[42px] px-3 py-2 rounded-xl border border-[#EAC7C7] bg-[#F9EAEA] text-[#A83A3A] text-xs font-semibold"
                    >
                      Hủy đơn
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table (>= 640px) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FCFAF7] text-[#8A786B] text-xs font-semibold border-b border-[#EFE9E1]">
              <tr>
                <th className="py-3.5 px-6">Mã đơn</th>
                <th className="py-3.5 px-4">Khách hàng</th>
                <th className="py-3.5 px-4 text-right">Tổng tiền</th>
                <th className="py-3.5 px-4">Thanh toán</th>
                <th className="py-3.5 px-4">Gia công (chỉ đọc)</th>
                <th className="py-3.5 px-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE4]">
              {safeOrders.map((o) => {
                const ws = WORK_STATUS[o.workStatus];
                const ps = PAYMENT_STATUS[o.paymentStatus];
                const canCancel = role === 'Admin' && !o.isCancelled && !accountingPeriod.isClosed;
                return (
                  <tr key={o.id} className={`hover:bg-[#FAF8F5] ${o.isCancelled ? 'opacity-50 line-through' : ''}`}>
                    <td className="py-4 px-6 font-bold text-[#B85D38] tabular-nums whitespace-nowrap">
                      {o.orderCode}
                    </td>
                    <td className="py-4 px-4 font-medium text-[#2C221E]">{o.customerName}</td>
                    <td className="py-4 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                      {formatVND(o.totalAmount)}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${ps.badge}`}>
                          {ps.label}
                        </span>
                        {o.debtAmount > 0 && role !== 'Staff' && !o.isCancelled && (
                          <button
                            onClick={() => setTab('debt')}
                            className="text-xs font-semibold text-[#B85D38] hover:underline"
                          >
                            Công nợ →
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${ws.badge}`}>
                        {ws.label}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openModal({ type: 'order-slip', orderId: o.id })}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F7ECE6] text-[#8C4224] text-xs font-semibold hover:bg-[#EFE0D6]"
                      >
                        <FileText className="w-3.5 h-3.5" /> Phiếu / Zalo
                      </button>
                      {canCancel && (
                        <button
                          onClick={() => executeSoftCancel(o.id)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#EAC7C7] bg-[#F9EAEA] hover:bg-[#F5DADA] text-[#A83A3A] text-xs font-semibold"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Hủy
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { Clock, User, Wrench } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WORK_STATUS } from '../data/mockData';

export function ProgressPage() {
  const { safeOrders, advanceWorkStatus } = useApp();

  const list = safeOrders.filter((o) => !o.isCancelled && o.workStatus !== 'Delivered');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#2C221E]">Tiến độ gia công tại xưởng</h1>
        <p className="text-sm text-[#78675B] mt-1">
          Màn hình tối giản cho thợ đứng máy — chỉ hiển thị hạng mục gia công và nút chuyển trạng thái
        </p>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-12 text-center text-sm text-[#78675B]">
          Hiện không có cụm máy nào đang chờ hoặc đang gia công.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {list.map((o) => {
            const ws = WORK_STATUS[o.workStatus];
            const serviceItems = o.details.filter((d) => d.itemType === 'Service');
            return (
              <div
                key={o.id}
                className={`bg-white rounded-2xl border p-6 shadow-card flex flex-col justify-between gap-5 ${
                  o.isOverdue ? 'border-[#E5BABA] bg-[#FFFDFD]' : 'border-[#EAE3DA]'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-[#B85D38] tabular-nums">
                        {o.orderCode}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${ws.badge}`}>
                        {ws.label}
                      </span>
                    </div>
                    {o.isOverdue && (
                      <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#F9EAEA] text-[#A83A3A]">
                        Trễ hẹn giao
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="text-base font-bold text-[#2C221E]">{o.customerName}</div>
                    <div className="text-xs text-[#6B594D] mt-1">{o.note}</div>
                  </div>

                  {serviceItems.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA] space-y-1.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#8A786B] flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-[#B85D38]" /> Hạng mục gia công
                      </div>
                      <ul className="space-y-1 text-xs font-medium text-[#2C221E]">
                        {serviceItems.map((s, idx) => (
                          <li key={`${s.sku}-${idx}`}>
                            • {s.name} <span className="text-[#78675B]">(x{s.quantity})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 text-xs text-[#6B594D] pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#8A786B]" />
                      Thợ phụ trách: <strong className="text-[#2C221E]">{o.assignedMechanic}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#8A786B]" />
                      Nhận: <strong className="text-[#2C221E]">{o.orderDate}</strong>
                    </span>
                  </div>
                </div>

                {ws.next && (
                  <button
                    onClick={() => advanceWorkStatus(o.id)}
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] active:scale-[0.99] text-white text-sm font-bold transition shadow-xs"
                  >
                    {ws.nextLabel} →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

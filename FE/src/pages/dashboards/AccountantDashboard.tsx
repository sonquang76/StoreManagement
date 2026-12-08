import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/formatters';

export function AccountantDashboard() {
  const { currentUser, accountingPeriod, customers, orders, setTab } = useApp();

  const isClosed = accountingPeriod.isClosed;
  const totalDebt = customers
    .filter((c) => c.type === 'Mechanic')
    .reduce((s, c) => s + c.totalDebt, 0);
  const overdueCustomers = customers.filter((c) => c.type === 'Mechanic' && c.overdueDays > 30).length;

  let g15 = 186400000;
  let s45 = 58200000;
  let s70 = 49100000;
  orders
    .filter((o) => !o.isCancelled)
    .forEach((o) => {
      o.details.forEach((d) => {
        const val = d.unitPrice * d.quantity;
        if (d.taxGroup === 'Goods_1_5') g15 += val;
        else if (d.taxGroup === 'Service_WithMaterial_4_5') s45 += val;
        else s70 += val;
      });
    });
  const totalRev = g15 + s45 + s70;
  const totalTax = g15 * 0.015 + s45 * 0.045 + s70 * 0.07;

  return (
    <div className="space-y-7">
      <div>
        <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#B85D38]">
          {currentUser.eyebrow}
        </div>
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#2C221E] tracking-tight mt-1">
          Chào buổi sáng, {currentUser.shortGreeting}
        </h1>
        <p className="text-sm text-[#78675B] mt-1">{currentUser.subtitle}</p>
      </div>

      {/* 4 Thẻ KPI Kế toán */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Tổng doanh thu kỳ 11/2026</div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#2C221E] tabular-nums mt-2.5">
            {formatVND(totalRev)}
          </div>
          <div className="text-xs text-[#9A6324] font-medium mt-2.5">Đã loại trừ chứng từ hủy mềm</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Thuế tạm tính TT40</div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#2C221E] tabular-nums mt-2.5">
            {formatVND(totalTax)}
          </div>
          <div className="text-xs text-[#78675B] mt-2.5">Tổng hợp 3 mức 1,5% · 4,5% · 7%</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Tổng công nợ B2B phải thu</div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#2C221E] tabular-nums mt-2.5">
            {formatVND(totalDebt)}
          </div>
          <div className="text-xs text-[#A83A3A] font-semibold mt-2.5">
            {overdueCustomers} khách quá hạn &gt;30 ngày
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Trạng thái khóa sổ kỳ</div>
          <div className={`text-2xl font-bold mt-2.5 ${isClosed ? 'text-[#9A6B2F]' : 'text-[#9A6324]'}`}>
            11/2026 {isClosed ? 'Đã khóa' : 'Đang mở'}
          </div>
          <div className="text-xs text-[#78675B] mt-2.5">
            {isClosed ? 'Chứng từ ở chế độ chỉ đọc' : 'Cho phép ghi nhận chứng từ mới'}
          </div>
        </div>
      </div>

      {/* Tín hiệu tỷ trọng thuế + Cần xử lý ngay */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card flex flex-col justify-between">
          <div>
            <h2 className="text-[16px] font-bold text-[#2C221E]">Tỷ trọng doanh thu Thông tư 40</h2>
            <p className="text-xs text-[#8A786B] mt-0.5">
              Phân bổ theo 3 mức thuế suất trong kỳ 11/2026
            </p>
            <div className="h-3.5 w-full rounded-full overflow-hidden flex my-6 bg-[#F2ECE4]">
              <div className="bg-[#B85D38]" style={{ width: `${(g15 / totalRev) * 100}%` }} title="Phụ tùng 1,5%" />
              <div className="bg-[#E0B882]" style={{ width: `${(s45 / totalRev) * 100}%` }} title="Bao thầu 4,5%" />
              <div className="bg-[#8E3B3B]" style={{ width: `${(s70 / totalRev) * 100}%` }} title="Công máy 7%" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs tabular-nums">
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA]">
                <div className="text-[#78675B]">Phụ tùng (1,5%)</div>
                <div className="font-bold text-[#2C221E] text-sm mt-1">{formatVND(g15)}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA]">
                <div className="text-[#78675B]">Bao thầu (4,5%)</div>
                <div className="font-bold text-[#2C221E] text-sm mt-1">{formatVND(s45)}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE3DA]">
                <div className="text-[#78675B]">Công máy (7,0%)</div>
                <div className="font-bold text-[#2C221E] text-sm mt-1">{formatVND(s70)}</div>
              </div>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[#F2ECE4] flex justify-end">
            <button
              onClick={() => setTab('reports')}
              className="text-xs font-semibold text-[#B85D38] hover:underline"
            >
              Mở Sổ sách &amp; Thuế TT88 →
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card flex flex-col">
          <h2 className="text-[16px] font-bold text-[#2C221E] mb-4">Cần xử lý kỳ kế toán</h2>
          <div className="divide-y divide-[#F2ECE4] flex-1 flex flex-col justify-center">
            <button
              onClick={() => setTab('debt')}
              className="py-4 flex items-center justify-between text-left group"
            >
              <div>
                <div className="text-sm font-semibold text-[#2C221E] group-hover:text-[#B85D38]">
                  {overdueCustomers} tiệm thợ có nợ quá hạn &gt;30 ngày
                </div>
                <div className="text-xs font-medium text-[#B85D38] mt-0.5">
                  Xem Công nợ &amp; Thu FIFO →
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C9B5A6]" />
            </button>
            <button
              onClick={() => setTab('reports')}
              className="py-4 flex items-center justify-between text-left group"
            >
              <div>
                <div className="text-sm font-semibold text-[#2C221E] group-hover:text-[#B85D38]">
                  Xuất 4 mẫu sổ Thông tư 88 &amp; Khóa sổ kỳ
                </div>
                <div className="text-xs font-medium text-[#B85D38] mt-0.5">
                  Đi tới Sổ sách &amp; Thuế →
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C9B5A6]" />
            </button>
            <button
              onClick={() => setTab('catalog', 'ledger')}
              className="py-4 flex items-center justify-between text-left group"
            >
              <div>
                <div className="text-sm font-semibold text-[#2C221E] group-hover:text-[#B85D38]">
                  Đối chiếu biến động Thẻ kho (S2-HKD)
                </div>
                <div className="text-xs font-medium text-[#B85D38] mt-0.5">
                  Mở Thẻ kho →
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C9B5A6]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

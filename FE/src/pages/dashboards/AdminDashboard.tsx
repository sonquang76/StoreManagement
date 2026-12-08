import { ChevronRight, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/formatters';

export function AdminDashboard() {
  const {
    currentUser,
    scrapRecords,
    catalogItems,
    orders,
    customers,
    revenue7Days,
    chartRange,
    accountingPeriod,
    setChartRange,
    setTab,
    setDebtOverdueOnly,
    setCatalogFilter,
    openModal,
    showToast,
  } = useApp();

  const pendingScraps = scrapRecords.filter((s) => s.status === 'Pending').length;
  const lowStockCount = catalogItems.filter(
    (i) => i.itemType === 'Product' && i.stockQuantity <= i.minStockAlert
  ).length;
  const overdueCount = orders.filter((o) => !o.isCancelled && o.isOverdue).length;
  const totalActionNeeded = pendingScraps + lowStockCount + overdueCount;
  const totalDebt = customers
    .filter((c) => c.type === 'Mechanic')
    .reduce((s, c) => s + c.totalDebt, 0);

  const addedOrders = orders
    .slice(0, Math.max(0, orders.length - 6))
    .filter((o) => !o.isCancelled);
  const addedRev = addedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const addedProfit = addedOrders.reduce(
    (s, o) => s + (o.totalAmount - o.details.reduce((c, d) => c + (d.costPrice || 0) * d.quantity, 0)),
    0
  );
  const todayRev = 18450000 + addedRev;
  const todayProfit = 5620000 + addedProfit;
  const todayOrderCount = 32 + addedOrders.length;
  const marginPct = ((todayProfit / todayRev) * 100).toFixed(1).replace('.', ',');

  const maxVal = 24;

  const handleOpenNewOrder = () => {
    if (accountingPeriod.isClosed) {
      showToast('Kỳ kế toán 11/2026 đã khóa sổ. Không thể tạo chứng từ mới!', 'error');
      return;
    }
    openModal({ type: 'new-order' });
  };

  return (
    <div className="space-y-7">
      {/* Header chào buổi sáng */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#B85D38]">
            {currentUser.eyebrow}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#2C221E] tracking-tight mt-1">
            Chào buổi sáng, {currentUser.shortGreeting}
          </h1>
          <p className="text-sm text-[#78675B] mt-1">{currentUser.subtitle}</p>
        </div>
        <button
          onClick={handleOpenNewOrder}
          className="px-5 py-3 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-xs transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Tạo đơn hàng
        </button>
      </div>

      {/* 4 Thẻ KPI tổng hợp */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Doanh thu hôm nay</div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#2C221E] tabular-nums tracking-tight mt-2.5">
            {formatVND(todayRev)}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-[#9A6324]">↗ 12,8%</span>
            <span className="text-[#99877A]">so với hôm qua</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Đơn hàng hôm nay</div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#2C221E] tabular-nums tracking-tight mt-2.5">
            {todayOrderCount}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-[#9A6324]">↑ 5 đơn</span>
            <span className="text-[#99877A]">so với hôm qua</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Lãi gộp hôm nay</div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#2C221E] tabular-nums tracking-tight mt-2.5">
            {formatVND(todayProfit)}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-[#9A6324] tabular-nums">{marginPct}%</span>
            <span className="text-[#99877A]">biên lãi gộp</span>
          </div>
        </div>

        <div
          onClick={() => {
            setDebtOverdueOnly(true);
            setTab('debt');
          }}
          className="bg-white rounded-2xl border border-[#EAE3DA] hover:border-[#A83A3A]/50 p-7 shadow-card cursor-pointer transition"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-medium text-[#78675B]">Công nợ phải thu</div>
            <span className="px-2 py-0.5 rounded-full bg-[#F9EAEA] text-[#A83A3A] text-xs font-bold">
              3 quá hạn &gt;30n
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-bold text-[#2C221E] tabular-nums tracking-tight mt-2.5">
            {formatVND(totalDebt)}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-[#99877A]">Xem chi tiết công nợ</span>
            <span className="font-semibold text-[#A83A3A]">Xem chi tiết →</span>
          </div>
        </div>
      </div>

      {/* Biểu đồ xu hướng 7 ngày + Khối Cần xử lý ngay */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-6">
            <div>
              <h2 className="text-[16px] font-bold text-[#2C221E]">Xu hướng doanh thu 7 ngày</h2>
              <p className="text-xs text-[#8A786B] mt-0.5">Tách riêng nguồn thu Phụ tùng &amp; Gia công</p>
            </div>
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-3.5 text-xs text-[#6B594D]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-[#B85D38]" /> Phụ tùng
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[3px] bg-[#E0B882]" /> Gia công
                </span>
              </div>
              <select
                value={chartRange}
                onChange={(e) => {
                  const val = e.target.value as '7d' | '14d';
                  setChartRange(val);
                  showToast(`Đang hiển thị biểu đồ ${val === '7d' ? '7 ngày qua' : '14 ngày qua'}`, 'info');
                }}
                className="px-2.5 py-1.5 bg-[#FAF8F5] border border-[#EAE3DA] rounded-lg text-xs font-medium text-[#5C4B40] outline-none"
              >
                <option value="7d">7 ngày qua</option>
                <option value="14d">14 ngày qua</option>
              </select>
            </div>
          </div>

          <div className="relative h-72 flex">
            <div className="flex flex-col justify-between text-xs text-[#99877A] pr-3 pb-7 tabular-nums select-none">
              <span>24 tr</span>
              <span>16 tr</span>
              <span>8 tr</span>
              <span>0 tr</span>
            </div>
            <div className="flex-1 relative flex items-end pb-7">
              <div className="absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between pointer-events-none">
                <div className="border-t border-[#F2ECE4]" />
                <div className="border-t border-[#F2ECE4]" />
                <div className="border-t border-[#F2ECE4]" />
                <div className="border-t border-[#EAE3DA]" />
              </div>
              <div className="relative z-10 w-full h-full flex items-end gap-1.5 sm:gap-2.5">
                {revenue7Days.map((d) => {
                  const hParts = Math.min(100, (d.parts / maxVal) * 100);
                  const hService = Math.min(100, (d.service / maxVal) * 100);
                  return (
                    <div
                      key={d.date}
                      className="chart-group relative flex-1 flex flex-col items-center h-full justify-end"
                    >
                      <div className="chart-tooltip opacity-0 pointer-events-none transition-all duration-150 absolute -top-12 left-1/2 -translate-x-1/2 z-20 bg-[#2C221E] text-white text-xs rounded-lg px-2.5 py-1.5 shadow-lg whitespace-nowrap">
                        <div className="font-semibold text-[#E3B266] mb-0.5">{d.date}/2026</div>
                        <div className="tabular-nums">
                          Phụ tùng: <strong>{d.parts} tr</strong> · Gia công: <strong>{d.service} tr</strong>
                        </div>
                      </div>
                      <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full px-1">
                        <div
                          className="chart-bar w-3.5 sm:w-5 rounded-t-[6px] bg-[#B85D38] hover:opacity-90"
                          style={{ height: `${hParts}%` }}
                        />
                        <div
                          className="chart-bar w-3.5 sm:w-5 rounded-t-[6px] bg-[#E0B882] hover:opacity-90"
                          style={{ height: `${hService}%` }}
                        />
                      </div>
                      <div
                        className={`mt-2.5 text-xs tabular-nums ${
                          d.isToday ? 'font-bold text-[#2C221E]' : 'text-[#8A786B]'
                        }`}
                      >
                        {d.date}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Khối Cần xử lý ngay (chỉ báo tín hiệu & điều hướng) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[16px] font-bold text-[#2C221E]">Cần xử lý ngay</h2>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#FBF3E4] text-[#9A6B2F] text-xs font-bold tabular-nums">
              {String(totalActionNeeded).padStart(2, '0')}
            </span>
          </div>

          <div className="divide-y divide-[#F2ECE4] flex-1 flex flex-col justify-center">
            <button
              onClick={() => {
                setCatalogFilter((prev) => ({ ...prev, lowOnly: true }));
                setTab('catalog', 'items');
              }}
              className="py-4 flex items-center justify-between gap-3 text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FBF3E4] text-[#9A6B2F] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {String(lowStockCount).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#2C221E] group-hover:text-[#B85D38]">
                    Hàng dưới định mức
                  </div>
                  <div className="text-xs font-medium text-[#B85D38] mt-0.5">Xem chi tiết →</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C9B5A6] group-hover:text-[#2C221E] shrink-0" />
            </button>

            <button
              onClick={() => setTab('catalog', 'scrap')}
              className="py-4 flex items-center justify-between gap-3 text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FBF3E4] text-[#9A6B2F] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {String(pendingScraps).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#2C221E] group-hover:text-[#B85D38]">
                    Phiếu hủy chờ duyệt
                  </div>
                  <div className="text-xs font-medium text-[#B85D38] mt-0.5">Xem chi tiết →</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C9B5A6] group-hover:text-[#2C221E] shrink-0" />
            </button>

            <button
              onClick={() => setTab('progress')}
              className="py-4 flex items-center justify-between gap-3 text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#F9EAEA] text-[#A83A3A] font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {String(overdueCount).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#2C221E] group-hover:text-[#B85D38]">
                    Đơn gia công trễ hẹn
                  </div>
                  <div className="text-xs font-medium text-[#B85D38] mt-0.5">Xem chi tiết →</div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#C9B5A6] group-hover:text-[#2C221E] shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

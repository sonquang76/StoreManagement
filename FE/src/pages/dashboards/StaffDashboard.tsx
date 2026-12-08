import { ChevronRight, Plus, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function StaffDashboard() {
  const {
    currentUser,
    safeOrders,
    safeCatalog,
    scrapRecords,
    accountingPeriod,
    setTab,
    setCatalogFilter,
    openModal,
    showToast,
  } = useApp();

  const activeOrders = safeOrders.filter((o) => !o.isCancelled);
  const processing = activeOrders.filter((o) => o.workStatus === 'Processing').length;
  const completed = activeOrders.filter((o) => o.workStatus === 'Completed').length;
  const received = activeOrders.filter((o) => o.workStatus === 'Received').length;
  const overdue = activeOrders.filter((o) => o.isOverdue).length;
  const lowStock = safeCatalog.filter(
    (i) => i.itemType === 'Product' && i.stockQuantity <= i.minStockAlert
  ).length;
  const pendingScrap = scrapRecords.filter((s) => s.status === 'Pending').length;

  const handleOpenNewOrder = () => {
    if (accountingPeriod.isClosed) {
      showToast('Kỳ kế toán 11/2026 đã khóa sổ. Không thể tạo chứng từ mới!', 'error');
      return;
    }
    openModal({ type: 'new-order' });
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#B85D38]">
            {currentUser.eyebrow}
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#2C221E] tracking-tight mt-1">
            Chào buổi sáng, {currentUser.shortGreeting}
          </h1>
          <p className="text-sm text-[#78675B] mt-1">{currentUser.subtitle}</p>
        </div>
        <button
          onClick={handleOpenNewOrder}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Tạo đơn hàng
        </button>
      </div>

      <div className="px-4 py-3 rounded-xl bg-[#F7ECE6] flex items-center gap-2.5 text-sm text-[#8C4224]">
        <ShieldCheck className="w-4 h-4 text-[#B85D38] shrink-0" />
        <span>
          Chế độ <strong>Thợ máy &amp; Bán hàng</strong>: Chỉ hiển thị tiến độ xưởng và vị trí kệ kho (ẩn Giá vốn và Kế toán).
        </span>
      </div>

      {/* 4 Thẻ KPI Bàn việc */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Đang gia công</div>
          <div className="text-2xl sm:text-3xl font-bold text-[#2C221E] tabular-nums mt-2.5">{processing}</div>
          <div className="text-xs text-[#9B4A28] font-medium mt-2.5">Đang trên máy doa / tiện</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Sẵn sàng giao thợ</div>
          <div className="text-2xl sm:text-3xl font-bold text-[#2C221E] tabular-nums mt-2.5">{completed}</div>
          <div className="text-xs text-[#9A6324] font-medium mt-2.5">Đã kiểm tra xong</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Đơn mới tiếp nhận</div>
          <div className="text-2xl sm:text-3xl font-bold text-[#2C221E] tabular-nums mt-2.5">{received}</div>
          <div className="text-xs text-[#9A6B2F] font-medium mt-2.5">Chờ đưa lên máy</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
          <div className="text-sm font-medium text-[#78675B]">Phụ tùng dưới định mức</div>
          <div className="text-2xl sm:text-3xl font-bold text-[#2C221E] tabular-nums mt-2.5">{lowStock} mã</div>
          <div className="text-xs text-[#78675B] mt-2.5">Cần báo nhập bổ sung</div>
        </div>
      </div>

      {/* Khối Cần xử lý ngay (chỉ điều hướng, không lặp bảng chi tiết) */}
      <div className="bg-white rounded-2xl border border-[#EAE3DA] p-7 shadow-card">
        <h2 className="text-[16px] font-bold text-[#2C221E] mb-4">Cần xử lý ngay tại xưởng</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setTab('progress')}
            className="p-4 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] bg-[#FAF8F5] flex items-center justify-between text-left transition group"
          >
            <div>
              <div className="text-sm font-bold text-[#2C221E] group-hover:text-[#B85D38]">
                {processing + received} đơn cần gia công ({overdue} trễ hẹn)
              </div>
              <div className="text-xs font-semibold text-[#B85D38] mt-1">Mở Tiến độ gia công →</div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B85D38] shrink-0" />
          </button>

          <button
            onClick={() => {
              setCatalogFilter((prev) => ({ ...prev, lowOnly: true }));
              setTab('catalog', 'items');
            }}
            className="p-4 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] bg-[#FAF8F5] flex items-center justify-between text-left transition group"
          >
            <div>
              <div className="text-sm font-bold text-[#2C221E] group-hover:text-[#B85D38]">
                {lowStock} mã phụ tùng sắp hết
              </div>
              <div className="text-xs font-semibold text-[#B85D38] mt-1">Tra cứu Phụ tùng &amp; Kho →</div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B85D38] shrink-0" />
          </button>

          <button
            onClick={() => setTab('catalog', 'scrap')}
            className="p-4 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] bg-[#FAF8F5] flex items-center justify-between text-left transition group"
          >
            <div>
              <div className="text-sm font-bold text-[#2C221E] group-hover:text-[#B85D38]">
                {pendingScrap} phiếu báo hỏng phôi chờ duyệt
              </div>
              <div className="text-xs font-semibold text-[#B85D38] mt-1">Xem Xuất hủy phôi →</div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#B85D38] shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}

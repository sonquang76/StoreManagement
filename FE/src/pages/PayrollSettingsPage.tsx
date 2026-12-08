import { useApp } from '../context/AppContext';
import { formatVND } from '../utils/formatters';

export function PayrollPage() {
  const { payroll } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#2C221E]">Nhân sự &amp; Tiền lương (Kỳ 11/2026)</h1>
        <p className="text-sm text-[#78675B] mt-0.5">
          Tổng hợp ngày công, lương cơ bản và hoa hồng khoán gia công cơ khí
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-[#EAE3DA] shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FCFAF7] text-[#8A786B] text-xs font-semibold border-b border-[#EFE9E1]">
              <tr>
                <th className="py-3 px-5">Nhân sự</th>
                <th className="py-3 px-3 text-center">Ngày công</th>
                <th className="py-3 px-3 text-right">Lương cứng</th>
                <th className="py-3 px-3 text-right">Khoán máy</th>
                <th className="py-3 px-5 text-right">Thực lãnh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE4] tabular-nums">
              {payroll.map((p) => (
                <tr key={p.id}>
                  <td className="py-3.5 px-5">
                    <div className="font-semibold text-[#2C221E]">{p.name}</div>
                    <div className="text-xs text-[#8A786B]">{p.role}</div>
                  </td>
                  <td className="py-3.5 px-3 text-center font-semibold">{p.days}</td>
                  <td className="py-3.5 px-3 text-right">{formatVND(p.base)}</td>
                  <td className="py-3.5 px-3 text-right font-semibold text-[#B85D38]">
                    {formatVND(p.commission)}
                  </td>
                  <td className="py-3.5 px-5 text-right font-bold text-[#2C221E]">
                    {formatVND(p.base + p.commission + p.bonus - p.deduction)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const { accountingPeriod, toggleAccountingLock } = useApp();

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-[#2C221E]">Cài đặt hệ thống &amp; Hạ tầng</h1>
        <p className="text-sm text-[#78675B] mt-0.5">
          Thông tin chi nhánh, phương pháp tính giá vốn và lịch sao lưu R2
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-[#EAE3DA] p-6 shadow-card space-y-4 text-sm">
        <div className="flex items-center justify-between py-2 border-b border-[#F2ECE4]">
          <div>
            <div className="font-semibold">Kiến trúc Backend</div>
            <div className="text-xs text-[#8A786B]">
              .NET 10 Modular Monolith + PostgreSQL 16 (ACID)
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#F5EFE6] text-[#9A6324] text-xs font-semibold">
            Đang hoạt động
          </span>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-[#F2ECE4]">
          <div>
            <div className="font-semibold">Khóa sổ kỳ kế toán 11/2026</div>
            <div className="text-xs text-[#8A786B]">
              Chuyển toàn bộ chứng từ kỳ 11/2026 sang chỉ đọc
            </div>
          </div>
          <button
            onClick={toggleAccountingLock}
            className="px-3.5 py-1.5 rounded-lg border border-[#E0D7CD] text-xs font-semibold hover:bg-[#FAF8F5]"
          >
            {accountingPeriod.isClosed ? 'Mở khóa kỳ' : 'Khóa sổ ngay'}
          </button>
        </div>
        <div className="flex items-center justify-between py-2">
          <div>
            <div className="font-semibold">Sao lưu Database &amp; Ảnh lên Cloudflare R2</div>
            <div className="text-xs text-[#8A786B]">
              Tự động chạy pg_dump mỗi 4 giờ &amp; rclone sync hàng đêm
            </div>
          </div>
          <span className="text-xs font-semibold text-[#B85D38]">Lần cuối: 08:00 hôm nay</span>
        </div>
      </div>
    </div>
  );
}

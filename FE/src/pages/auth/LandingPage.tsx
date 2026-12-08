import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  Package,
  ShieldCheck,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function LandingPage() {
  const { setAuthView, switchRole } = useApp();

  const features = [
    {
      Icon: Wrench,
      title: 'Đơn hàng hỗn hợp & Tiến độ máy',
      desc: 'Gộp phụ tùng + công xoáy nòng, ép dên trên 1 phiếu. Cập nhật tiến độ tại máy tiện bằng nút bấm lớn.',
    },
    {
      Icon: Package,
      title: 'Phụ tùng đa thuộc tính & Thẻ kho S2',
      desc: 'Tra cứu nhanh theo Hãng xe, Dòng xe, Đời xe, Cos 0–4 và vị trí kệ. Ghi nhận Thẻ kho S2-HKD tự động.',
    },
    {
      Icon: Wallet,
      title: 'Công nợ thợ mối B2B & Gạch nợ FIFO',
      desc: 'Tự động áp bảng giá Thợ B2B hoặc Khách lẻ. Thu công nợ gộp tự động gạch phiếu cũ nhất trước.',
    },
    {
      Icon: FileSpreadsheet,
      title: 'Tách thuế TT40 & Sổ sách TT88',
      desc: 'Tách doanh thu 3 nhóm 1,5% · 4,5% · 7% ngay lúc chốt đơn. Xuất Excel S1, S2, S3, S5-HKD chuẩn kế toán.',
    },
  ];

  const roles = [
    {
      role: 'Admin' as const,
      title: 'Chủ tiệm / Quản trị viên',
      desc: 'Xem doanh thu, lãi gộp, cảnh báo nợ quá hạn >30 ngày, duyệt xuất hủy phôi & hủy mềm đơn.',
    },
    {
      role: 'Staff' as const,
      title: 'Thợ máy & Bán hàng',
      desc: 'Cập nhật tiến độ máy, tra vị trí kệ kèm hình minh họa, lập phiếu Zalo. Ẩn hoàn toàn Giá vốn.',
    },
    {
      role: 'Accountant' as const,
      title: 'Kế toán tổng hợp',
      desc: 'Đối chiếu thuế Thông tư 40, sổ sách Thông tư 88, thu nợ FIFO và khóa sổ kỳ kế toán.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C221E] flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#EAE3DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[10px] bg-[#2C221E] text-[#E3B266] flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[15px] font-extrabold tracking-tight leading-tight">XƯỞNG 360</div>
              <div className="text-[9.5px] font-semibold tracking-[0.08em] text-[#8A786B] uppercase">
                PHỤ TÙNG &amp; GIA CÔNG
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5C4B40]">
            <a href="#tinh-nang" className="hover:text-[#B85D38] transition">
              Tính năng
            </a>
            <a href="#vai-tro" className="hover:text-[#B85D38] transition">
              Phân quyền 3 vai trò
            </a>
            <a href="#phap-ly" className="hover:text-[#B85D38] transition">
              Chuẩn thuế TT40 / TT88
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAuthView('login')}
              className="px-3.5 py-2 rounded-[10px] border border-[#E0D7CD] bg-white hover:bg-[#FAF8F5] text-sm font-semibold text-[#2C221E] transition"
            >
              Đăng nhập
            </button>
            <button
              onClick={() => setAuthView('register')}
              className="px-4 py-2 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold transition"
            >
              Đăng ký
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F7ECE6] border border-[#EAD6C8] text-[#8C4224] text-xs font-semibold mb-6">
          <ShieldCheck className="w-4 h-4" />
          <span>Quản lý Tiệm Phụ Tùng &amp; Gia Công Cơ Khí Xe Máy</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#2C221E] max-w-3xl mx-auto leading-[1.18]">
          Vận hành xưởng gọn gàng, minh bạch từ <span className="text-[#B85D38]">kệ kho</span> đến{' '}
          <span className="text-[#9A6324]">sổ thuế</span>
        </h1>

        <p className="mt-5 text-[15px] sm:text-base text-[#6B594D] max-w-2xl mx-auto leading-relaxed">
          Theo dõi tiến độ xoáy nòng – ép dên, tra cứu phụ tùng theo đời xe &amp; vị trí kệ, gạch nợ
          B2B theo FIFO và xuất sổ sách Thông tư 88 chỉ trong một hệ thống duy nhất.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setAuthView('login')}
            className="px-6 py-3 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-soft transition"
          >
            Đăng nhập hệ thống <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setAuthView('register')}
            className="px-6 py-3 rounded-xl bg-white border border-[#E0D7CD] hover:bg-[#F3EEE8] text-[#2C221E] text-sm font-semibold transition"
          >
            Đăng ký tài khoản mới
          </button>
        </div>

        {/* Quick Demo Bar */}
        <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-2 p-2 rounded-2xl bg-white border border-[#EAE3DA] shadow-card">
          <span className="text-xs font-semibold text-[#78675B] px-2">Trải nghiệm nhanh Demo:</span>
          <button
            onClick={() => switchRole('Admin')}
            className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F7ECE6] border border-[#EAE3DA] text-xs font-semibold text-[#2C221E] transition"
          >
            Chủ tiệm (Admin)
          </button>
          <button
            onClick={() => switchRole('Staff')}
            className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F7ECE6] border border-[#EAE3DA] text-xs font-semibold text-[#2C221E] transition"
          >
            Thợ máy (Staff)
          </button>
          <button
            onClick={() => switchRole('Accountant')}
            className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F7ECE6] border border-[#EAE3DA] text-xs font-semibold text-[#2C221E] transition"
          >
            Kế toán (Accountant)
          </button>
        </div>
      </section>

      {/* Features */}
      <section id="tinh-nang" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#EDE6DD]">
        <div className="text-center mb-10">
          <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#B85D38]">
            NGHIỆP VỤ CHUYÊN SÂU
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2C221E] mt-1">
            Thiết kế đúng quy trình xưởng cơ khí xe máy
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => {
            const Icon = f.Icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-[#EAE3DA] p-6 shadow-card flex flex-col"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F7ECE6] text-[#B85D38] flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-[15px] font-bold text-[#2C221E]">{f.title}</h3>
                <p className="text-xs text-[#6B594D] leading-relaxed mt-2">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Roles */}
      <section id="vai-tro" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-[#EDE6DD]">
        <div className="text-center mb-10">
          <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#B85D38]">
            PHÂN QUYỀN RBAC
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#2C221E] mt-1">
            3 không gian làm việc tách biệt theo vai trò
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {roles.map((r) => (
            <div
              key={r.role}
              className="bg-white rounded-2xl border border-[#EAE3DA] p-6 shadow-card flex flex-col justify-between"
            >
              <div>
                <div className="inline-block px-2.5 py-1 rounded-lg bg-[#F5EFE6] text-[#9A6324] text-xs font-bold mb-3">
                  {r.role}
                </div>
                <h3 className="text-base font-bold text-[#2C221E]">{r.title}</h3>
                <p className="text-xs text-[#6B594D] leading-relaxed mt-2">{r.desc}</p>
              </div>
              <button
                onClick={() => switchRole(r.role)}
                className="mt-5 w-full py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F7ECE6] border border-[#EAE3DA] hover:border-[#B85D38]/40 text-xs font-semibold text-[#B85D38] transition"
              >
                Vào thử giao diện {r.role} →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Compliance Strip */}
      <section id="phap-ly" className="max-w-7xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-6 sm:p-8 shadow-card grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#B85D38] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#2C221E]">Thông tư 40/2021/TT-BTC</div>
              <div className="text-xs text-[#6B594D] mt-1">
                Tách bạch thuế suất 1,5% (hàng hóa), 4,5% (bao thầu) và 7% (công cơ khí).
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <BarChart3 className="w-5 h-5 text-[#B85D38] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#2C221E]">Thông tư 88/2021/TT-BTC</div>
              <div className="text-xs text-[#6B594D] mt-1">
                Xuất chuẩn S1-HKD, S2-HKD (Thẻ kho), S3-HKD (Chi phí), S5-HKD (Lương).
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B85D38] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-[#2C221E]">Nghị định 123/2020/NĐ-CP</div>
              <div className="text-xs text-[#6B594D] mt-1">
                Phiếu tính tiền nội bộ A5 gửi Zalo, hủy mềm hoàn kho &amp; khóa sổ kỳ kế toán.
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-[#EDE6DD] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8A786B]">
          <div>© 2026 XƯỞNG 360 — Phụ tùng &amp; Gia công Cơ khí Xe máy</div>
          <div>Quản lý gọn, vận hành tốt</div>
        </div>
      </footer>
    </div>
  );
}

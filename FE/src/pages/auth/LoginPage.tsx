import { useState } from 'react';
import { ArrowLeft, ChevronRight, Eye, EyeOff, Wrench } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function LoginPage() {
  const { setAuthView, loginWithCredentials, switchRole, isAuthLoading } = useApp();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await loginWithCredentials(username, password);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-4">
        <button
          onClick={() => setAuthView('landing')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B594D] hover:text-[#2C221E]"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại trang chủ
        </button>

        <div className="bg-white rounded-2xl border border-[#EAE3DA] shadow-soft overflow-hidden">
          <div className="px-6 py-5 border-b border-[#EDE6DD] flex items-center gap-3 bg-[#FAF8F5]">
            <div className="w-9 h-9 rounded-xl bg-[#2C221E] text-[#E3B266] flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-base text-[#2C221E] leading-tight">Đăng nhập XƯỞNG 360</div>
              <div className="text-xs text-[#78675B]">
                Hệ thống quản lý phụ tùng &amp; gia công cơ khí
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-[#5C4B40]">
                    Tên đăng nhập (Backend API)
                  </label>
                  <div className="flex items-center gap-1">
                    {(['admin', 'staff1', 'ketoan1'] as const).map((acc) => (
                      <button
                        key={acc}
                        type="button"
                        onClick={() => setUsername(acc)}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold border transition ${
                          username === acc
                            ? 'bg-[#2C221E] text-white border-[#2C221E]'
                            : 'bg-[#FAF8F5] text-[#6B594D] border-[#E0D7CD] hover:border-[#B85D38]'
                        }`}
                      >
                        {acc}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="VD: admin, staff1, ketoan1"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Mật khẩu</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu tài khoản BE"
                    className="w-full px-3.5 py-2.5 pr-10 bg-[#FAF8F5] border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A786B] hover:text-[#2C221E]"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isAuthLoading}
                className="w-full py-2.5 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] disabled:opacity-60 text-white font-semibold text-sm transition"
              >
                {isAuthLoading ? 'Đang xác thực với Backend...' : 'Đăng nhập Backend API'}
              </button>
            </form>

            <div className="text-center text-xs text-[#6B594D]">
              Chưa có tài khoản?{' '}
              <button
                type="button"
                onClick={() => setAuthView('register')}
                className="font-semibold text-[#B85D38] hover:underline"
              >
                Đăng ký ngay
              </button>
            </div>

            <div className="pt-4 border-t border-[#EAE3DA]">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#8A786B] mb-2.5">
                Đăng nhập nhanh tài khoản Demo (RBAC)
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => switchRole('Admin')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] hover:bg-[#FAF8F5] transition text-left"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#2C221E]">Phạm Tỵ — Admin</div>
                    <div className="text-xs text-[#78675B]">Toàn quyền điều hành &amp; duyệt hủy</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#B85D38]" />
                </button>
                <button
                  onClick={() => switchRole('Staff')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] hover:bg-[#FAF8F5] transition text-left"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#2C221E]">Trần Văn Hùng — Thợ máy</div>
                    <div className="text-xs text-[#78675B]">Tiến độ máy, vị trí kệ (Ẩn giá vốn)</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#B85D38]" />
                </button>
                <button
                  onClick={() => switchRole('Accountant')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] hover:bg-[#FAF8F5] transition text-left"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#2C221E]">Lê Thị Mai — Kế toán</div>
                    <div className="text-xs text-[#78675B]">Thuế TT40, Sổ TT88 &amp; Khóa sổ kỳ</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#B85D38]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

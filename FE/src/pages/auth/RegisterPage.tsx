import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Wrench } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { RoleType } from '../../types';

export function RegisterPage() {
  const { setAuthView, registerAccount, showToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<RoleType>('Staff');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !username.trim()) {
      showToast('Vui lòng nhập đầy đủ họ tên và tên đăng nhập.', 'warning');
      return;
    }
    if (password.length < 6) {
      showToast('Mật khẩu cần tối thiểu 6 ký tự.', 'warning');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Mật khẩu xác nhận không khớp.', 'error');
      return;
    }
    registerAccount({ fullName, username, phone, role });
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
              <div className="font-bold text-base text-[#2C221E] leading-tight">Đăng ký tài khoản</div>
              <div className="text-xs text-[#78675B]">Tạo tài khoản nhân sự mới cho XƯỞNG 360</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Họ và tên</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="VD: Nguyễn Văn An"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Tên đăng nhập</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="an.tho"
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Số điện thoại</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0909..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Vai trò công việc</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as RoleType)}
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
              >
                <option value="Staff">Thợ máy &amp; Bán hàng (Staff)</option>
                <option value="Accountant">Kế toán tổng hợp (Accountant)</option>
                <option value="Admin">Chủ tiệm / Quản trị viên (Admin)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Mật khẩu</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Tối thiểu 6 ký tự"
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

            <div>
              <label className="block text-xs font-semibold text-[#5C4B40] mb-1">
                Xác nhận mật khẩu
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu"
                className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] text-white font-semibold text-sm transition mt-1"
            >
              Tạo tài khoản &amp; Vào xưởng
            </button>

            <div className="text-center text-xs text-[#6B594D] pt-1">
              Đã có tài khoản?{' '}
              <button
                type="button"
                onClick={() => setAuthView('login')}
                className="font-semibold text-[#B85D38] hover:underline"
              >
                Đăng nhập
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { ChevronRight, Wrench, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ModalWrapper } from './ModalWrapper';

export function LoginModal() {
  const { currentUser, isAuthLoading, switchRole, loginWithCredentials, logout, closeModal } =
    useApp();
  const [username, setUsername] = useState(
    currentUser.username === 'ty.admin' ? 'admin' : currentUser.username
  );
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await loginWithCredentials(username, password);
  };

  return (
    <ModalWrapper maxWidth="max-w-md">
      <div className="bg-[#2C221E] text-white px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#D99B43] text-[#2C221E] flex items-center justify-center">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight">XƯỞNG 360</div>
            <div className="text-xs text-[#B59E8E] uppercase tracking-wider">
              Đăng nhập hệ thống điều hành
            </div>
          </div>
        </div>
        <button onClick={closeModal} className="text-[#B59E8E] hover:text-white p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-[#5C4B40]">
                Tài khoản Backend API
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
              placeholder="admin / staff1 / ketoan1"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DDD3] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Mật khẩu</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu BE"
              className="w-full px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E5DDD3] rounded-xl text-sm outline-none focus:border-[#B85D38] focus:bg-white"
            />
          </div>
          <button
            type="submit"
            disabled={isAuthLoading}
            className="w-full py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] disabled:opacity-60 text-white font-semibold text-sm transition"
          >
            {isAuthLoading ? 'Đang đăng nhập...' : 'Đăng nhập Backend API'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#EAE3DA]">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#8A786B] mb-2.5">
            Chọn nhanh tài khoản demo (RBAC)
          </div>
          <div className="space-y-2">
            <button
              onClick={() => switchRole('Admin')}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] hover:bg-[#FAF8F5] transition text-left"
            >
              <div>
                <div className="text-sm font-semibold text-[#2C221E]">Phạm Tỵ — Quản trị viên (Admin)</div>
                <div className="text-xs text-[#78675B]">
                  Toàn quyền điều hành, xem lãi gộp, duyệt xuất hủy &amp; hủy mềm đơn
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B85D38] shrink-0" />
            </button>
            <button
              onClick={() => switchRole('Staff')}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] hover:bg-[#FAF8F5] transition text-left"
            >
              <div>
                <div className="text-sm font-semibold text-[#2C221E]">Trần Văn Hùng — Thợ máy &amp; Bán hàng</div>
                <div className="text-xs text-[#78675B]">
                  Cập nhật tiến độ máy, tra cứu vị trí kệ • Ẩn hoàn toàn Giá vốn
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B85D38] shrink-0" />
            </button>
            <button
              onClick={() => switchRole('Accountant')}
              className="w-full flex items-center justify-between p-3 rounded-xl border border-[#EAE3DA] hover:border-[#B85D38] hover:bg-[#FAF8F5] transition text-left"
            >
              <div>
                <div className="text-sm font-semibold text-[#2C221E]">Lê Thị Mai — Kế toán tổng hợp</div>
                <div className="text-xs text-[#78675B]">
                  Tách thuế TT40 (1,5% / 4,5% / 7%), sổ sách TT88 &amp; khóa sổ kỳ
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#B85D38] shrink-0" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full py-2.5 rounded-[10px] border border-[#EAC7C7] bg-[#F9EAEA] hover:bg-[#F5DADA] text-[#A83A3A] text-xs font-semibold transition"
        >
          Đăng xuất về Trang chủ
        </button>
      </div>
    </ModalWrapper>
  );
}

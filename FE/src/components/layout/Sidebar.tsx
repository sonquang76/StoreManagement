import {
  BarChart2,
  Cloud,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Users,
  UsersRound,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getMenuForRole } from '../../utils/security';

const ICON_MAP: Record<string, typeof LayoutGrid> = {
  'layout-grid': LayoutGrid,
  'shopping-bag': ShoppingBag,
  wrench: Wrench,
  package: Package,
  users: Users,
  wallet: Wallet,
  'bar-chart-2': BarChart2,
  'users-round': UsersRound,
  settings: Settings,
};

export function Sidebar() {
  const {
    currentUser,
    activeTab,
    mobileMenuOpen,
    setMobileMenuOpen,
    setTab,
    showToast,
    openModal,
    logout,
  } = useApp();

  const menu = getMenuForRole(currentUser.role);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo góc trên */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-[10px] bg-[#D99B43] text-[#2C221E] flex items-center justify-center shrink-0 shadow-xs">
          <Wrench className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="text-[15px] font-extrabold tracking-tight text-white leading-tight">XƯỞNG 360</div>
          <div className="text-[9.5px] font-semibold tracking-[0.08em] text-[#B59E8E] uppercase mt-0.5">
            PHỤ TÙNG & GIA CÔNG
          </div>
        </div>
      </div>

      {/* Thẻ trạng thái ca làm việc & sao lưu */}
      <div className="px-4 mb-5">
        <div className="px-3.5 py-2.5 rounded-[10px] bg-[#382C26] border border-[#4A3B34]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white leading-tight">Xưởng Chính · Ca sáng</span>
            <span className="w-2 h-2 rounded-full bg-[#D99B43]" title="Hệ thống sẵn sàng" />
          </div>
          <div className="text-xs text-[#B59E8E] mt-1 flex items-center gap-1.5">
            <Cloud className="w-3.5 h-3.5 text-[#E3B266] shrink-0" />
            <span>Sao lưu R2: 08:00 · Sẵn sàng</span>
          </div>
        </div>
      </div>

      {/* Danh sách Menu theo phân quyền */}
      <div className="flex-1 overflow-y-auto sidebar-scroll px-3.5">
        <div className="px-3 mb-2 text-xs font-semibold tracking-[0.08em] text-[#8C7466] uppercase">
          KHÔNG GIAN LÀM VIỆC
        </div>
        <nav className="space-y-1">
          {menu.map((m) => {
            const active = activeTab === m.id;
            const Icon = ICON_MAP[m.icon] || LayoutGrid;
            return (
              <button
                key={m.id}
                onClick={() => setTab(m.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition ${
                  active ? 'bg-[#463730] text-white' : 'text-[#C9B5A6] hover:bg-[#3D302A] hover:text-white'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] shrink-0 ${active ? 'text-[#E3B266]' : 'text-[#9E8677]'}`} />
                <span className="truncate">{m.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Hộp Cần hỗ trợ & User cuối Sidebar */}
      <div className="p-4 space-y-3 border-t border-[#3D302A]">
        <div className="p-3.5 rounded-xl bg-[#352924] border border-[#45362F]">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <HelpCircle className="w-4 h-4 text-[#E3B266]" />
            <span>Cần hỗ trợ?</span>
          </div>
          <div className="text-xs text-[#B59E8E] mt-1">Hướng dẫn sử dụng hệ thống</div>
          <button
            onClick={() => showToast('Tài liệu hướng dẫn vận hành Xưởng 360 v2.0 đã sẵn sàng.', 'info')}
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#D99B43] hover:text-[#E3B266]"
          >
            Xem hướng dẫn <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="flex items-center justify-between pt-1 px-1">
          <button
            onClick={() => openModal({ type: 'login' })}
            title="Đổi tài khoản"
            className="min-w-0 text-left group"
          >
            <div className="text-sm font-semibold text-white group-hover:text-[#E3B266] truncate">
              {currentUser.fullName}
            </div>
            <div className="text-xs text-[#B59E8E] truncate">{currentUser.roleTitle}</div>
          </button>
          <button
            onClick={logout}
            title="Đăng xuất"
            className="p-2 rounded-lg text-[#C9B5A6] hover:bg-[#3D302A] hover:text-white transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[300px] shrink-0 bg-[#2C221E] border-r border-[#3D302A] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/50 backdrop-blur-[1px]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[300px] h-full bg-[#2C221E] border-r border-[#3D302A]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

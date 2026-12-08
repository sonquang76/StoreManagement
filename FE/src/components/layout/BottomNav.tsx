import {
  AlertTriangle,
  BarChart2,
  LayoutGrid,
  Package,
  PlusCircle,
  Search,
  ShoppingBag,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function BottomNav() {
  const { currentUser, activeTab, setTab, openModal, accountingPeriod, showToast } = useApp();
  const role = currentUser.role;

  const handleOpenNewOrder = () => {
    if (accountingPeriod.isClosed) {
      showToast('Kỳ kế toán 11/2026 đã khóa sổ. Không thể tạo chứng từ mới!', 'error');
      return;
    }
    openModal({ type: 'new-order' });
  };

  const handleOpenDebtModal = () => {
    if (accountingPeriod.isClosed) {
      showToast('Kỳ kế toán 11/2026 đã khóa sổ!', 'error');
      return;
    }
    openModal({ type: 'debt-payment' });
  };

  const navItems =
    role === 'Staff'
      ? [
          {
            label: 'Tiến độ máy',
            Icon: Wrench,
            active: activeTab === 'dashboard' || activeTab === 'progress',
            onClick: () => setTab('dashboard'),
          },
          {
            label: 'Tìm phụ tùng',
            Icon: Search,
            active: activeTab === 'catalog',
            onClick: () => setTab('catalog', 'items'),
          },
          {
            label: 'Tạo đơn',
            Icon: PlusCircle,
            primary: true,
            onClick: handleOpenNewOrder,
          },
          {
            label: 'Báo hỏng',
            Icon: AlertTriangle,
            warn: true,
            onClick: () => openModal({ type: 'scrap', mode: 'create' }),
          },
        ]
      : role === 'Accountant'
      ? [
          {
            label: 'Tổng quan',
            Icon: LayoutGrid,
            active: activeTab === 'dashboard',
            onClick: () => setTab('dashboard'),
          },
          {
            label: 'Sổ TT88',
            Icon: BarChart2,
            active: activeTab === 'reports',
            onClick: () => setTab('reports'),
          },
          {
            label: 'Thu nợ FIFO',
            Icon: Wallet,
            primary: true,
            onClick: handleOpenDebtModal,
          },
          {
            label: 'Thẻ kho',
            Icon: Package,
            active: activeTab === 'catalog',
            onClick: () => setTab('catalog', 'ledger'),
          },
        ]
      : [
          {
            label: 'Tổng quan',
            Icon: LayoutGrid,
            active: activeTab === 'dashboard',
            onClick: () => setTab('dashboard'),
          },
          {
            label: 'Đơn hàng',
            Icon: ShoppingBag,
            active: activeTab === 'orders',
            onClick: () => setTab('orders'),
          },
          {
            label: 'Tạo đơn',
            Icon: PlusCircle,
            primary: true,
            onClick: handleOpenNewOrder,
          },
          {
            label: 'Công nợ',
            Icon: Wallet,
            active: activeTab === 'debt',
            onClick: () => setTab('debt'),
          },
        ];

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#2C221E] border-t border-[#4A3B34] px-2 py-1.5 grid grid-cols-4 gap-1.5 shadow-2xl">
      {navItems.map((item) => {
        const Icon = item.Icon;
        return (
          <button
            key={item.label}
            onClick={item.onClick}
            className={`min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-1 text-xs transition ${
              item.primary
                ? 'bg-[#B85D38] text-white font-bold shadow-xs'
                : item.active
                ? 'bg-[#463730] text-[#E3B266] font-semibold'
                : item.warn
                ? 'text-[#F6C873] font-semibold hover:bg-[#3D302A]'
                : 'text-[#C9B5A6] font-medium hover:bg-[#3D302A]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

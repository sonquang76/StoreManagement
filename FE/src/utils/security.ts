import type { CatalogItem, Order, RoleType, TabId } from '../types';

export function getSafeCatalog(items: CatalogItem[], role: RoleType): CatalogItem[] {
  if (role === 'Staff') {
    return items.map(({ costPrice: _hidden, ...safe }) => safe);
  }
  return items;
}

export function getSafeOrders(orders: Order[], role: RoleType): Order[] {
  if (role === 'Staff') {
    return orders.map((o) => ({
      ...o,
      details: o.details.map(({ costPrice: _hidden, ...d }) => d),
    }));
  }
  return orders;
}

export interface MenuItem {
  id: TabId;
  label: string;
  icon: string;
  roles: RoleType[];
}

export function getMenuForRole(role: RoleType): MenuItem[] {
  const all: MenuItem[] = [
    { id: 'dashboard', label: 'Tổng quan', icon: 'layout-grid', roles: ['Admin', 'Staff', 'Accountant'] },
    { id: 'orders', label: 'Đơn hàng', icon: 'shopping-bag', roles: ['Admin', 'Staff', 'Accountant'] },
    { id: 'progress', label: 'Tiến độ gia công', icon: 'wrench', roles: ['Admin', 'Staff'] },
    { id: 'catalog', label: 'Phụ tùng & kho', icon: 'package', roles: ['Admin', 'Staff', 'Accountant'] },
    { id: 'customers', label: 'Khách hàng', icon: 'users', roles: ['Admin', 'Staff', 'Accountant'] },
    { id: 'debt', label: 'Công nợ', icon: 'wallet', roles: ['Admin', 'Accountant'] },
    { id: 'reports', label: role === 'Accountant' ? 'Sổ sách & thuế TT88' : 'Báo cáo kinh doanh', icon: 'bar-chart-2', roles: ['Admin', 'Accountant'] },
    { id: 'payroll', label: 'Nhân sự & tiền lương', icon: 'users-round', roles: ['Admin', 'Accountant'] },
    { id: 'settings', label: 'Cài đặt hệ thống', icon: 'settings', roles: ['Admin'] },
  ];
  return all.filter((item) => item.roles.includes(role));
}

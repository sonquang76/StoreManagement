import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loginApi, logoutApi } from '../api/authApi';
import {
  createCatalogItemApi,
  fetchCatalogItemsApi,
  fetchCategoriesApi,
  fetchVehicleModelsApi,
  type CreateCatalogItemPayload,
} from '../api/catalogApi';
import {
  ApiError,
  getAuthSession,
  onSessionExpired,
  setAuthSession,
  type StoredAuthUser,
} from '../api/client';
import {
  cancelStockImportApi,
  completeStockImportApi,
  createStockImportApi,
  fetchInventoryTransactionsApi,
  fetchStockImportsApi,
} from '../api/inventoryApi';
import {
  INITIAL_CATALOG_ITEMS,
  INITIAL_CUSTOMERS,
  INITIAL_DEBT_PAYMENTS,
  INITIAL_INVENTORY_TRANSACTIONS,
  INITIAL_ORDERS,
  INITIAL_PAYROLL,
  INITIAL_REVENUE_7_DAYS,
  INITIAL_SCRAP_RECORDS,
  USERS,
  WORK_STATUS,
} from '../data/mockData';
import type {
  AccountingPeriod,
  ActiveModal,
  CatalogFilter,
  CatalogItem,
  CatalogSubTab,
  CategoryOption,
  Customer,
  DebtPayment,
  InventoryTransaction,
  Order,
  PayrollRecord,
  RevenueDay,
  RoleType,
  ScrapRecord,
  StockImport,
  TabId,
  ToastItem,
  ToastType,
  UserProfile,
  VehicleModelOption,
} from '../types';
import { formatVND } from '../utils/formatters';
import { getMenuForRole, getSafeCatalog, getSafeOrders } from '../utils/security';

export interface OrderDraftItem {
  itemId: string;
  qty: number;
}

export type AuthView = 'landing' | 'login' | 'register';

export interface QuickImportParams {
  itemId: string;
  qty: number;
  supplier: string;
  unitImportPrice?: number;
  invoiceNumber?: string;
  completeImmediately?: boolean;
}

interface AppContextValue {
  isAuthenticated: boolean;
  isApiMode: boolean;
  isAuthLoading: boolean;
  isCatalogLoading: boolean;
  authView: AuthView;
  registeredUsers: UserProfile[];
  currentUser: UserProfile;
  activeTab: TabId;
  mobileMenuOpen: boolean;
  globalSearch: string;
  catalogSubTab: CatalogSubTab;
  catalogFilter: CatalogFilter;
  debtOverdueOnly: boolean;
  chartRange: '7d' | '14d';
  accountingPeriod: AccountingPeriod;
  revenue7Days: RevenueDay[];
  catalogItems: CatalogItem[];
  safeCatalog: CatalogItem[];
  categories: CategoryOption[];
  vehicleModels: VehicleModelOption[];
  stockImports: StockImport[];
  customers: Customer[];
  orders: Order[];
  safeOrders: Order[];
  scrapRecords: ScrapRecord[];
  inventoryTransactions: InventoryTransaction[];
  debtPayments: DebtPayment[];
  payroll: PayrollRecord[];
  toasts: ToastItem[];
  activeModal: ActiveModal;

  setAuthView: (view: AuthView) => void;
  loginWithCredentials: (username: string, password: string) => Promise<boolean>;
  registerAccount: (params: {
    fullName: string;
    username: string;
    phone: string;
    role: RoleType;
  }) => void;
  logout: () => Promise<void>;
  refreshCatalogData: () => Promise<void>;
  createCatalogItem: (payload: CreateCatalogItemPayload) => Promise<boolean>;
  completeStockImport: (id: string) => Promise<void>;
  cancelStockImport: (id: string) => Promise<void>;

  setMobileMenuOpen: (open: boolean) => void;
  setGlobalSearch: (kw: string) => void;
  setCatalogSubTab: (sub: CatalogSubTab) => void;
  setCatalogFilter: React.Dispatch<React.SetStateAction<CatalogFilter>>;
  setDebtOverdueOnly: React.Dispatch<React.SetStateAction<boolean>>;
  setChartRange: (range: '7d' | '14d') => void;

  showToast: (message: string, type?: ToastType) => void;
  switchRole: (role: RoleType) => void;
  setTab: (tabId: TabId, subTab?: CatalogSubTab) => void;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;

  advanceWorkStatus: (orderId: string) => void;
  toggleAccountingLock: () => void;
  exportExcelMock: (name: string) => void;
  submitNewOrder: (params: {
    custId: string;
    taxMode: 'SPLIT' | 'BUNDLE';
    payType: 'DEBT' | 'PAID';
    note: string;
    draft: OrderDraftItem[];
  }) => void;
  executeSoftCancel: (orderId: string) => void;
  submitDebtPayment: (custId: string, amount: number, bankRef: string) => void;
  approveScrap: (id: string) => void;
  submitScrap: (itemId: string, qty: number, ordCode: string, reason: string) => boolean;
  submitQuickImport: (params: QuickImportParams) => Promise<boolean>;
}

const AppContext = createContext<AppContextValue | null>(null);

function buildUserProfileFromApi(user: StoredAuthUser): UserProfile {
  const template = USERS[user.role] ?? USERS.Staff;
  const lastWord = user.fullName.trim().split(/\s+/).pop() || user.fullName;
  return {
    ...template,
    id: user.id,
    username: user.username,
    fullName: user.fullName,
    shortGreeting: lastWord,
    role: user.role,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initialSession = getAuthSession();
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(initialSession));
  const [isApiMode, setIsApiMode] = useState(Boolean(initialSession));
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isCatalogLoading, setIsCatalogLoading] = useState(false);
  const [authView, setAuthView] = useState<AuthView>('landing');
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>([
    USERS.Admin,
    USERS.Staff,
    USERS.Accountant,
  ]);
  const [currentUser, setCurrentUser] = useState<UserProfile>(() =>
    initialSession ? buildUserProfileFromApi(initialSession.user) : { ...USERS.Admin }
  );
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [catalogSubTab, setCatalogSubTab] = useState<CatalogSubTab>('items');
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>({
    keyword: '',
    brand: 'ALL',
    spec: 'ALL',
    lowOnly: false,
  });
  const [debtOverdueOnly, setDebtOverdueOnly] = useState(false);
  const [chartRange, setChartRange] = useState<'7d' | '14d'>('7d');
  const [accountingPeriod, setAccountingPeriod] = useState<AccountingPeriod>({
    label: '11/2026',
    isClosed: false,
    closedAt: null,
    closedBy: null,
  });

  const [revenue7Days, setRevenue7Days] = useState<RevenueDay[]>(INITIAL_REVENUE_7_DAYS);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>(INITIAL_CATALOG_ITEMS);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [vehicleModels, setVehicleModels] = useState<VehicleModelOption[]>([]);
  const [stockImports, setStockImports] = useState<StockImport[]>([]);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [scrapRecords, setScrapRecords] = useState<ScrapRecord[]>(INITIAL_SCRAP_RECORDS);
  const [inventoryTransactions, setInventoryTransactions] = useState<InventoryTransaction[]>(
    INITIAL_INVENTORY_TRANSACTIONS
  );
  const [debtPayments, setDebtPayments] = useState<DebtPayment[]>(INITIAL_DEBT_PAYMENTS);
  const [payroll] = useState<PayrollRecord[]>(INITIAL_PAYROLL);

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const closeModal = useCallback(() => setActiveModal(null), []);
  const openModal = useCallback((modal: ActiveModal) => setActiveModal(modal), []);

  const refreshCatalogData = useCallback(
    async (signal?: AbortSignal) => {
      if (!isApiMode) return;
      setIsCatalogLoading(true);
      try {
        const canViewLedger =
          currentUser.role === 'Admin' || currentUser.role === 'Accountant';
        const [items, cats, models, txs, imports] = await Promise.all([
          fetchCatalogItemsApi({}, signal),
          fetchCategoriesApi(signal),
          fetchVehicleModelsApi(undefined, signal),
          canViewLedger ? fetchInventoryTransactionsApi(signal) : Promise.resolve([]),
          canViewLedger ? fetchStockImportsApi(signal) : Promise.resolve([]),
        ]);

        if (signal?.aborted) return;
        setCatalogItems(items);
        setCategories(cats);
        setVehicleModels(models);
        setInventoryTransactions(txs);
        setStockImports(imports);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const message =
          err instanceof ApiError
            ? err.message
            : 'Không thể tải dữ liệu kho từ Backend.';
        showToast(message, 'error');
      } finally {
        if (!signal?.aborted) setIsCatalogLoading(false);
      }
    },
    [currentUser.role, isApiMode, showToast]
  );

  useEffect(() => {
    const unsubscribe = onSessionExpired(() => {
      setIsAuthenticated(false);
      setIsApiMode(false);
      setAuthView('login');
      setActiveModal(null);
      showToast('Phiên đăng nhập đã hết hạn hoặc tài khoản đã bị khóa.', 'error');
    });
    return unsubscribe;
  }, [showToast]);

  useEffect(() => {
    if (!isAuthenticated || !isApiMode) return;
    const controller = new AbortController();
    void refreshCatalogData(controller.signal);
    return () => controller.abort();
  }, [isAuthenticated, isApiMode, refreshCatalogData]);

  const switchRole = useCallback(
    (role: RoleType) => {
      setAuthSession(null);
      setIsApiMode(false);
      setCatalogItems(INITIAL_CATALOG_ITEMS);
      setInventoryTransactions(INITIAL_INVENTORY_TRANSACTIONS);
      setStockImports([]);
      const nextUser = { ...USERS[role] };
      setCurrentUser(nextUser);
      setIsAuthenticated(true);
      const allowedTabs = getMenuForRole(role).map((m) => m.id);
      setActiveTab((prev) => (allowedTabs.includes(prev) ? prev : 'dashboard'));
      setMobileMenuOpen(false);
      setActiveModal(null);
      showToast(
        `Đã chuyển sang chế độ Demo Mock: <strong>${nextUser.fullName}</strong> (${nextUser.roleTitle})`,
        'success'
      );
    },
    [showToast]
  );

  const loginWithCredentials = useCallback(
    async (username: string, password: string): Promise<boolean> => {
      setIsAuthLoading(true);
      try {
        const session = await loginApi(username, password);
        const nextUser = buildUserProfileFromApi(session.user);
        setIsApiMode(true);
        setCurrentUser(nextUser);
        setIsAuthenticated(true);
        const allowedTabs = getMenuForRole(nextUser.role).map((m) => m.id);
        setActiveTab((prev) => (allowedTabs.includes(prev) ? prev : 'dashboard'));
        setCatalogSubTab('items');
        setMobileMenuOpen(false);
        setActiveModal(null);
        showToast(
          `Đăng nhập Backend thành công: <strong>${nextUser.fullName}</strong> (${nextUser.role})`,
          'success'
        );
        return true;
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Đăng nhập thất bại. Vui lòng thử lại.';
        showToast(message, 'error');
        return false;
      } finally {
        setIsAuthLoading(false);
      }
    },
    [showToast]
  );

  const registerAccount = useCallback(
    ({
      fullName,
      username,
      role,
    }: {
      fullName: string;
      username: string;
      phone: string;
      role: RoleType;
    }) => {
      const template = USERS[role];
      const lastWord = fullName.trim().split(/\s+/).pop() || fullName;
      const newUser: UserProfile = {
        ...template,
        id: 'USR-' + Date.now(),
        username: username.trim(),
        fullName: fullName.trim(),
        shortGreeting: lastWord,
      };
      setRegisteredUsers((prev) => [...prev, newUser]);
      setCurrentUser(newUser);
      setIsAuthenticated(true);
      setActiveTab('dashboard');
      setMobileMenuOpen(false);
      setActiveModal(null);
      showToast(
        `Đăng ký thành công! Chào mừng <strong>${newUser.fullName}</strong> (${newUser.roleTitle})`,
        'success'
      );
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    const refreshToken = getAuthSession()?.refreshToken;
    if (isApiMode) {
      await logoutApi(refreshToken);
    } else {
      setAuthSession(null);
    }
    setIsApiMode(false);
    setIsAuthenticated(false);
    setAuthView('landing');
    setActiveModal(null);
    setMobileMenuOpen(false);
    setCatalogItems(INITIAL_CATALOG_ITEMS);
    setInventoryTransactions(INITIAL_INVENTORY_TRANSACTIONS);
    setStockImports([]);
    showToast('Đã đăng xuất khỏi hệ thống Xưởng 360.', 'info');
  }, [isApiMode, showToast]);

  const setTab = useCallback((tabId: TabId, subTab?: CatalogSubTab) => {
    setActiveTab(tabId);
    if (tabId === 'catalog' && subTab) {
      setCatalogSubTab(subTab);
    }
    setMobileMenuOpen(false);
  }, []);

  const advanceWorkStatus = useCallback(
    (orderId: string) => {
      const target = orders.find((x) => x.id === orderId);
      if (!target || target.isCancelled) return;
      const meta = WORK_STATUS[target.workStatus];
      if (!meta.next) return;
      const nextStatus = meta.next;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                workStatus: nextStatus,
                isOverdue: nextStatus === 'Completed' || nextStatus === 'Delivered' ? false : o.isOverdue,
              }
            : o
        )
      );
      showToast(
        `Đơn <strong>${target.orderCode}</strong> chuyển sang: <strong>${WORK_STATUS[nextStatus].label}</strong>`,
        'success'
      );
    },
    [orders, showToast]
  );

  const toggleAccountingLock = useCallback(() => {
    setAccountingPeriod((prev) => {
      const nextClosed = !prev.isClosed;
      showToast(
        nextClosed
          ? 'Đã KHÓA SỔ kỳ kế toán 11/2026. Toàn bộ chứng từ ở chế độ chỉ đọc.'
          : 'Đã MỞ KHÓA kỳ kế toán 11/2026.',
        nextClosed ? 'warning' : 'success'
      );
      return {
        ...prev,
        isClosed: nextClosed,
        closedAt: nextClosed ? '20/11/2026 09:41' : null,
        closedBy: nextClosed ? currentUser.fullName : null,
      };
    });
  }, [currentUser.fullName, showToast]);

  const exportExcelMock = useCallback(
    (name: string) => {
      showToast(`Đang kết xuất báo cáo chuẩn <strong>${name}</strong> (.xlsx)... Tải xuống hoàn tất!`, 'success');
    },
    [showToast]
  );

  const submitNewOrder = useCallback(
    ({
      custId,
      taxMode,
      payType,
      note,
      draft,
    }: {
      custId: string;
      taxMode: 'SPLIT' | 'BUNDLE';
      payType: 'DEBT' | 'PAID';
      note: string;
      draft: OrderDraftItem[];
    }) => {
      if (draft.length === 0) {
        showToast('Vui lòng thêm ít nhất 1 phụ tùng hoặc dịch vụ.', 'warning');
        return;
      }
      const cust = customers.find((c) => c.id === custId);
      if (!cust) return;

      const isMech = cust.type === 'Mechanic';
      const nextNum = 287 + Math.max(0, orders.length - 6);
      const orderCode = `DH-0${nextNum}`;
      let totalAmount = 0;

      const newTxs: InventoryTransaction[] = [];
      const stockDeductions: Record<string, number> = {};

      const details = draft.map((r) => {
        const it = catalogItems.find((i) => i.id === r.itemId)!;
        const unitPrice = isMech ? it.mechanicPrice : it.retailPrice;
        totalAmount += unitPrice * r.qty;
        const taxGroup = taxMode === 'BUNDLE' ? 'Service_WithMaterial_4_5' : it.defaultTaxGroup;

        if (it.itemType === 'Product') {
          const prevDeduction = stockDeductions[it.id] || 0;
          const nextDeduction = prevDeduction + r.qty;
          stockDeductions[it.id] = nextDeduction;
          newTxs.push({
            id: 'TX-' + (413 + inventoryTransactions.length + newTxs.length),
            date: '20/11/2026 09:42',
            sku: it.sku,
            itemName: it.name,
            type: 'Sale',
            refCode: orderCode,
            qtyChange: -r.qty,
            balanceAfter: it.stockQuantity - nextDeduction,
            unitCost: it.costPrice || 0,
            note: `Xuất bán theo đơn ${orderCode}`,
          });
        }

        return {
          itemId: it.id,
          sku: it.sku,
          name: it.name,
          itemType: it.itemType,
          taxGroup,
          quantity: r.qty,
          unitPrice,
          costPrice: it.costPrice || 0,
        };
      });

      const isDebt = isMech && payType === 'DEBT';

      setCatalogItems((prev) =>
        prev.map((it) =>
          stockDeductions[it.id]
            ? { ...it, stockQuantity: it.stockQuantity - stockDeductions[it.id] }
            : it
        )
      );

      if (newTxs.length > 0) {
        setInventoryTransactions((prev) => [...newTxs.reverse(), ...prev]);
      }

      if (isDebt) {
        setCustomers((prev) =>
          prev.map((c) => (c.id === cust.id ? { ...c, totalDebt: c.totalDebt + totalAmount } : c))
        );
      }

      const newOrder: Order = {
        id: 'ORD-' + nextNum,
        orderCode,
        customerId: cust.id,
        customerName: cust.name,
        customerType: cust.type,
        assignedMechanic: 'Trần Văn Hùng',
        orderDate: '20/11/2026 09:42',
        isOverdue: false,
        workStatus: details.some((d) => d.itemType === 'Service') ? 'Received' : 'Delivered',
        paymentStatus: isDebt ? 'Unpaid' : 'Paid',
        totalAmount,
        paidAmount: isDebt ? 0 : totalAmount,
        debtAmount: isDebt ? totalAmount : 0,
        note: note.trim() || 'Đơn tiếp nhận mới tại xưởng',
        isCancelled: false,
        details,
      };

      setOrders((prev) => [newOrder, ...prev]);

      setRevenue7Days((prev) => {
        const next = [...prev];
        const lastIdx = next.length - 1;
        let partsAdd = 0;
        let serviceAdd = 0;
        details.forEach((d) => {
          const valM = (d.unitPrice * d.quantity) / 1000000;
          if (d.itemType === 'Service') serviceAdd += valM;
          else partsAdd += valM;
        });
        next[lastIdx] = {
          ...next[lastIdx],
          parts: +(next[lastIdx].parts + partsAdd).toFixed(2),
          service: +(next[lastIdx].service + serviceAdd).toFixed(2),
        };
        return next;
      });

      setActiveModal(null);
      showToast(`Đã chốt đơn <strong>${orderCode}</strong> (${formatVND(totalAmount)}) và cập nhật Thẻ kho.`, 'success');
    },
    [catalogItems, customers, inventoryTransactions.length, orders.length, showToast]
  );

  const executeSoftCancel = useCallback(
    (orderId: string) => {
      const o = orders.find((x) => x.id === orderId);
      if (!o || o.isCancelled) return;

      const returnMap: Record<string, number> = {};
      const returnTxs: InventoryTransaction[] = [];

      o.details.forEach((d) => {
        if (d.itemType === 'Product') {
          const it = catalogItems.find((i) => i.id === d.itemId);
          if (it) {
            returnMap[it.id] = (returnMap[it.id] || 0) + d.quantity;
            returnTxs.push({
              id: 'TX-' + (420 + inventoryTransactions.length + returnTxs.length),
              date: '20/11/2026 09:44',
              sku: it.sku,
              itemName: it.name,
              type: 'SaleReturn',
              refCode: o.orderCode,
              qtyChange: d.quantity,
              balanceAfter: it.stockQuantity + returnMap[it.id],
              unitCost: it.costPrice || 0,
              note: `Hoàn kho hủy mềm đơn ${o.orderCode}`,
            });
          }
        }
      });

      setCatalogItems((prev) =>
        prev.map((it) => (returnMap[it.id] ? { ...it, stockQuantity: it.stockQuantity + returnMap[it.id] } : it))
      );
      if (returnTxs.length > 0) {
        setInventoryTransactions((prev) => [...returnTxs.reverse(), ...prev]);
      }
      if (o.debtAmount > 0) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === o.customerId ? { ...c, totalDebt: Math.max(0, c.totalDebt - o.debtAmount) } : c
          )
        );
      }
      setOrders((prev) => prev.map((x) => (x.id === orderId ? { ...x, isCancelled: true } : x)));
      setActiveModal(null);
      showToast(`Đã hủy mềm đơn <strong>${o.orderCode}</strong> và hoàn tồn kho tự động.`, 'warning');
    },
    [catalogItems, inventoryTransactions.length, orders, showToast]
  );

  const submitDebtPayment = useCallback(
    (custId: string, amt: number, bankRef: string) => {
      const cust = customers.find((c) => c.id === custId);
      if (!cust || amt <= 0) return;

      const effective = Math.min(amt, cust.totalDebt);
      let rem = effective;
      const allocTexts: string[] = [];

      const orderUpdates: Record<string, { paidAmount: number; debtAmount: number; paymentStatus: Order['paymentStatus'] }> = {};
      orders
        .filter((o) => !o.isCancelled && o.customerId === cust.id && o.debtAmount > 0)
        .slice()
        .reverse()
        .forEach((o) => {
          if (rem <= 0) return;
          const a = Math.min(o.debtAmount, rem);
          rem -= a;
          const newDebt = o.debtAmount - a;
          orderUpdates[o.id] = {
            paidAmount: o.paidAmount + a,
            debtAmount: newDebt,
            paymentStatus: newDebt === 0 ? 'Paid' : 'Partial',
          };
          allocTexts.push(`${o.orderCode} (${formatVND(a)})`);
        });

      setOrders((prev) => prev.map((o) => (orderUpdates[o.id] ? { ...o, ...orderUpdates[o.id] } : o)));
      setCustomers((prev) =>
        prev.map((c) => (c.id === cust.id ? { ...c, totalDebt: Math.max(0, c.totalDebt - effective) } : c))
      );
      setDebtPayments((prev) => [
        {
          id: 'DP-' + Date.now(),
          code: 'PTN-00' + (43 + prev.length),
          customerName: cust.name,
          date: '20/11/2026',
          amount: effective,
          method: 'Chuyển khoản',
          bankRef: bankRef.trim() || 'CASH-360',
          allocations: allocTexts.length ? 'Gạch FIFO: ' + allocTexts.join(' + ') : 'Giảm trừ công nợ tổng hợp',
        },
        ...prev,
      ]);

      setActiveModal(null);
      showToast(
        `Đã thu <strong>${formatVND(effective)}</strong> từ <strong>${cust.name}</strong> và gạch nợ FIFO thành công.`,
        'success'
      );
    },
    [customers, orders, showToast]
  );

  const approveScrap = useCallback(
    (id: string) => {
      const target = scrapRecords.find((s) => s.id === id);
      if (!target) return;
      setScrapRecords((prev) => prev.map((s) => (s.id === id ? { ...s, status: 'Approved' } : s)));
      showToast(`Đã duyệt phiếu xuất hủy <strong>${target.scrapCode}</strong>.`, 'success');
    },
    [scrapRecords, showToast]
  );

  const submitScrap = useCallback(
    (itemId: string, qty: number, ordCode: string, reason: string) => {
      const it = catalogItems.find((i) => i.id === itemId);
      if (!it || qty <= 0 || qty > it.stockQuantity) {
        showToast('Số lượng vượt quá tồn kho hiện tại.', 'error');
        return false;
      }
      const nextStock = it.stockQuantity - qty;
      const code = 'XH-00' + (19 + scrapRecords.length);

      setCatalogItems((prev) =>
        prev.map((x) => (x.id === itemId ? { ...x, stockQuantity: nextStock } : x))
      );
      setScrapRecords((prev) => [
        {
          id: 'SCR-' + Date.now(),
          scrapCode: code,
          date: '20/11/2026 09:45',
          orderCode: ordCode,
          mechanic: currentUser.fullName,
          itemId: it.id,
          sku: it.sku,
          itemName: it.name,
          quantity: qty,
          unitCost: it.costPrice || 0,
          reason: reason.trim() || 'Hỏng phôi gia công',
          status: currentUser.role === 'Admin' ? 'Approved' : 'Pending',
        },
        ...prev,
      ]);
      setInventoryTransactions((prev) => [
        {
          id: 'TX-' + (425 + prev.length),
          date: '20/11/2026 09:45',
          sku: it.sku,
          itemName: it.name,
          type: 'ScrapInternal',
          refCode: code,
          qtyChange: -qty,
          balanceAfter: nextStock,
          unitCost: it.costPrice || 0,
          note: `Xuất hủy: ${reason}`,
        },
        ...prev,
      ]);
      setActiveModal(null);
      showToast(`Đã lập phiếu báo hỏng <strong>${code}</strong> và trừ kho thực tế.`, 'warning');
      return true;
    },
    [catalogItems, currentUser.fullName, currentUser.role, scrapRecords.length, showToast]
  );

  const createCatalogItem = useCallback(
    async (payload: CreateCatalogItemPayload): Promise<boolean> => {
      try {
        const res = await createCatalogItemApi(payload);
        await refreshCatalogData();
        setActiveModal(null);
        showToast(`Đã thêm mới mặt hàng <strong>${res.sku}</strong> vào PostgreSQL.`, 'success');
        return true;
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Không thể tạo mặt hàng mới.';
        showToast(message, 'error');
        return false;
      }
    },
    [refreshCatalogData, showToast]
  );

  const completeStockImport = useCallback(
    async (id: string) => {
      try {
        const res = await completeStockImportApi(id);
        await refreshCatalogData();
        showToast(
          `Đã duyệt hoàn tất phiếu nhập <strong>${res.importCode}</strong> &amp; cập nhật Thẻ kho.`,
          'success'
        );
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Không thể duyệt phiếu nhập.';
        showToast(message, 'error');
      }
    },
    [refreshCatalogData, showToast]
  );

  const cancelStockImport = useCallback(
    async (id: string) => {
      try {
        await cancelStockImportApi(id);
        await refreshCatalogData();
        showToast('Đã hủy phiếu nhập nháp.', 'warning');
      } catch (err) {
        const message = err instanceof ApiError ? err.message : 'Không thể hủy phiếu nhập.';
        showToast(message, 'error');
      }
    },
    [refreshCatalogData, showToast]
  );

  const submitQuickImport = useCallback(
    async ({
      itemId,
      qty,
      supplier,
      unitImportPrice,
      invoiceNumber,
      completeImmediately = true,
    }: QuickImportParams): Promise<boolean> => {
      const it = catalogItems.find((i) => i.id === itemId);
      if (!it || qty <= 0) return false;

      if (isApiMode) {
        try {
          const price = unitImportPrice ?? it.costPrice ?? 0;
          const shouldComplete = currentUser.role === 'Admin' && completeImmediately;
          const res = await createStockImportApi({
            supplierName: supplier.trim() || 'NPP Tân Thành',
            invoiceNumber: invoiceNumber?.trim() || undefined,
            note: `Nhập bổ sung ${it.name}`,
            completeImmediately: shouldComplete,
            items: [{ catalogItemId: it.id, quantity: qty, unitImportPrice: price }],
          });
          await refreshCatalogData();
          setActiveModal(null);
          showToast(
            shouldComplete
              ? `Đã nhập <strong>+${qty}</strong> ${it.name} (${res.importCode}) vào kho &amp; ghi Thẻ kho.`
              : `Đã tạo phiếu nhập nháp <strong>${res.importCode}</strong> (chờ Admin duyệt).`,
            'success'
          );
          return true;
        } catch (err) {
          const message = err instanceof ApiError ? err.message : 'Tạo phiếu nhập kho thất bại.';
          showToast(message, 'error');
          return false;
        }
      }

      const nextStock = it.stockQuantity + qty;
      const code = 'PN-00' + (85 + inventoryTransactions.length);

      setCatalogItems((prev) =>
        prev.map((x) => (x.id === itemId ? { ...x, stockQuantity: nextStock } : x))
      );
      setInventoryTransactions((prev) => [
        {
          id: 'TX-' + (430 + prev.length),
          date: '20/11/2026 09:46',
          sku: it.sku,
          itemName: it.name,
          type: 'Import',
          refCode: code,
          qtyChange: qty,
          balanceAfter: nextStock,
          unitCost: it.costPrice || 0,
          note: `Nhập kho từ ${supplier.trim() || 'NPP Tân Thành'}`,
        },
        ...prev,
      ]);
      setActiveModal(null);
      showToast(`Đã nhập <strong>+${qty}</strong> ${it.name} (${code}) vào kho.`, 'success');
      return true;
    },
    [
      catalogItems,
      currentUser.role,
      inventoryTransactions.length,
      isApiMode,
      refreshCatalogData,
      showToast,
    ]
  );

  const safeCatalog = useMemo(
    () => getSafeCatalog(catalogItems, currentUser.role),
    [catalogItems, currentUser.role]
  );
  const safeOrders = useMemo(
    () => getSafeOrders(orders, currentUser.role),
    [orders, currentUser.role]
  );

  const contextValue = useMemo<AppContextValue>(
    () => ({
      isAuthenticated,
      isApiMode,
      isAuthLoading,
      isCatalogLoading,
      authView,
      registeredUsers,
      currentUser,
      activeTab,
      mobileMenuOpen,
      globalSearch,
      catalogSubTab,
      catalogFilter,
      debtOverdueOnly,
      chartRange,
      accountingPeriod,
      revenue7Days,
      catalogItems,
      safeCatalog,
      categories,
      vehicleModels,
      stockImports,
      customers,
      orders,
      safeOrders,
      scrapRecords,
      inventoryTransactions,
      debtPayments,
      payroll,
      toasts,
      activeModal,
      setAuthView,
      loginWithCredentials,
      registerAccount,
      logout,
      refreshCatalogData: () => refreshCatalogData(),
      createCatalogItem,
      completeStockImport,
      cancelStockImport,
      setMobileMenuOpen,
      setGlobalSearch,
      setCatalogSubTab,
      setCatalogFilter,
      setDebtOverdueOnly,
      setChartRange,
      showToast,
      switchRole,
      setTab,
      openModal,
      closeModal,
      advanceWorkStatus,
      toggleAccountingLock,
      exportExcelMock,
      submitNewOrder,
      executeSoftCancel,
      submitDebtPayment,
      approveScrap,
      submitScrap,
      submitQuickImport,
    }),
    [
      isAuthenticated,
      isApiMode,
      isAuthLoading,
      isCatalogLoading,
      authView,
      registeredUsers,
      currentUser,
      activeTab,
      mobileMenuOpen,
      globalSearch,
      catalogSubTab,
      catalogFilter,
      debtOverdueOnly,
      chartRange,
      accountingPeriod,
      revenue7Days,
      catalogItems,
      safeCatalog,
      categories,
      vehicleModels,
      stockImports,
      customers,
      orders,
      safeOrders,
      scrapRecords,
      inventoryTransactions,
      debtPayments,
      payroll,
      toasts,
      activeModal,
      loginWithCredentials,
      registerAccount,
      logout,
      refreshCatalogData,
      createCatalogItem,
      completeStockImport,
      cancelStockImport,
      setTab,
      showToast,
      switchRole,
      openModal,
      closeModal,
      advanceWorkStatus,
      toggleAccountingLock,
      exportExcelMock,
      submitNewOrder,
      executeSoftCancel,
      submitDebtPayment,
      approveScrap,
      submitScrap,
      submitQuickImport,
    ]
  );

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

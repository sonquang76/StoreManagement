import type {
  CatalogItem,
  Customer,
  DebtPayment,
  Expense,
  InventoryTransaction,
  Order,
  PaymentStatusCode,
  PayrollRecord,
  RevenueDay,
  RoleType,
  ScrapRecord,
  TaxGroupCode,
  TaxGroupMeta,
  UserProfile,
  WorkStatusCode,
} from '../types';

export const USERS: Record<RoleType, UserProfile> = {
  Admin: {
    id: 'USR-01',
    username: 'ty.admin',
    fullName: 'Phạm Tỵ',
    shortGreeting: 'anh Tỵ',
    role: 'Admin',
    roleTitle: 'Quản trị viên',
    breadcrumb: 'Quản trị viên',
    eyebrow: 'TỔNG QUAN ĐIỀU HÀNH',
    subtitle: 'Mọi hoạt động của xưởng, trong một góc nhìn.',
  },
  Staff: {
    id: 'USR-02',
    username: 'hung.tho',
    fullName: 'Trần Văn Hùng',
    shortGreeting: 'anh Hùng',
    role: 'Staff',
    roleTitle: 'Thợ máy & Bán hàng',
    breadcrumb: 'Thợ máy & Bán hàng',
    eyebrow: 'BÀN VIỆC XƯỞNG CƠ KHÍ',
    subtitle: 'Cập nhật tiến độ máy tiện, tra cứu vị trí kệ và lập phiếu giao nhận.',
  },
  Accountant: {
    id: 'USR-03',
    username: 'mai.ketoan',
    fullName: 'Lê Thị Mai',
    shortGreeting: 'chị Mai',
    role: 'Accountant',
    roleTitle: 'Kế toán tổng hợp',
    breadcrumb: 'Kế toán tổng hợp',
    eyebrow: 'TỔNG QUAN KẾ TOÁN & THUẾ',
    subtitle: 'Tách doanh thu Thông tư 40, đối chiếu sổ sách Thông tư 88 và khóa sổ kỳ.',
  },
};

export const TAX_GROUPS: Record<TaxGroupCode, TaxGroupMeta> = {
  Goods_1_5: {
    code: 'Goods_1_5',
    name: 'Bán phụ tùng thuần túy',
    short: 'Hàng hóa 1,5%',
    rateText: '1,5%',
    vat: 0.01,
    pit: 0.005,
    total: 0.015,
    desc: '1% GTGT + 0,5% TNCN (Phân phối hàng hóa)',
    badge: 'bg-[#F5EFE6] text-[#9A6324]',
  },
  Service_WithMaterial_4_5: {
    code: 'Service_WithMaterial_4_5',
    name: 'Gia công bao thầu vật tư',
    short: 'Bao thầu 4,5%',
    rateText: '4,5%',
    vat: 0.03,
    pit: 0.015,
    total: 0.045,
    desc: '3% GTGT + 1,5% TNCN (Sửa chữa, đóng sơ-mi trọn gói)',
    badge: 'bg-[#FBF3E4] text-[#9A6B2F]',
  },
  Service_NoMaterial_7: {
    code: 'Service_NoMaterial_7',
    name: 'Công gia công cơ khí thuần túy',
    short: 'Công máy 7%',
    rateText: '7,0%',
    vat: 0.05,
    pit: 0.02,
    total: 0.07,
    desc: '5% GTGT + 2% TNCN (Không bao thầu nguyên vật liệu)',
    badge: 'bg-[#F7ECE6] text-[#9B4A28]',
  },
};

export const WORK_STATUS: Record<
  WorkStatusCode,
  { label: string; next: WorkStatusCode | null; nextLabel: string | null; badge: string }
> = {
  Received: { label: 'Mới nhận', next: 'Processing', nextLabel: 'Bắt đầu gia công', badge: 'bg-[#FBF3E4] text-[#9A6B2F]' },
  Processing: { label: 'Đang gia công', next: 'Completed', nextLabel: 'Hoàn tất gia công', badge: 'bg-[#F7ECE6] text-[#9B4A28]' },
  Completed: { label: 'Đã xong', next: 'Delivered', nextLabel: 'Xác nhận đã giao', badge: 'bg-[#F5EAE8] text-[#8E3B3B]' },
  Delivered: { label: 'Đã giao', next: null, nextLabel: null, badge: 'bg-[#F5EFE6] text-[#9A6324]' },
};

export const PAYMENT_STATUS: Record<PaymentStatusCode, { label: string; badge: string }> = {
  Paid: { label: 'Thanh toán đủ', badge: 'bg-[#F5EFE6] text-[#9A6324]' },
  Partial: { label: 'Một phần', badge: 'bg-[#FBF3E4] text-[#9A6B2F]' },
  Unpaid: { label: 'Còn nợ', badge: 'bg-[#FBF3E4] text-[#9A6B2F]' },
};

export const INITIAL_REVENUE_7_DAYS: RevenueDay[] = [
  { date: '14/11', parts: 8.6, service: 3.6 },
  { date: '15/11', parts: 10.2, service: 4.8 },
  { date: '16/11', parts: 7.9, service: 3.9 },
  { date: '17/11', parts: 12.1, service: 4.9 },
  { date: '18/11', parts: 10.4, service: 5.1 },
  { date: '19/11', parts: 13.0, service: 6.2 },
  { date: '20/11', parts: 14.5, service: 7.2, isToday: true },
];

export const INITIAL_CATALOG_ITEMS: CatalogItem[] = [
  {
    id: 'IT-01', sku: 'PT-WAV-01', name: 'Piston Wave Alpha · Cos 1', itemType: 'Product', iconType: 'piston',
    defaultTaxGroup: 'Goods_1_5', brand: 'Honda', model: 'Wave Alpha', yearRange: '2017–2023', spec: 'Cos 1',
    supplierBrand: 'YCS', shelfLocation: 'Kệ A-02',
    costPrice: 130000, mechanicPrice: 185000, retailPrice: 220000,
    stockQuantity: 2, minStockAlert: 10,
  },
  {
    id: 'IT-02', sku: 'PT-EX150-02', name: 'Bộ bạc Exciter 150 · STD', itemType: 'Product', iconType: 'rings',
    defaultTaxGroup: 'Goods_1_5', brand: 'Yamaha', model: 'Exciter 150', yearRange: '2015–2021', spec: 'Cos 0',
    supplierBrand: 'Zin hãng', shelfLocation: 'Kệ B-01',
    costPrice: 105000, mechanicPrice: 155000, retailPrice: 190000,
    stockQuantity: 3, minStockAlert: 10,
  },
  {
    id: 'IT-03', sku: 'PT-VIS-03', name: 'Sơ-mi Vision · 50 mm', itemType: 'Product', iconType: 'sleeve',
    defaultTaxGroup: 'Goods_1_5', brand: 'Honda', model: 'Vision', yearRange: '2014–2020', spec: 'Cos 0',
    supplierBrand: 'STB', shelfLocation: 'Kệ A-05',
    costPrice: 82000, mechanicPrice: 135000, retailPrice: 165000,
    stockQuantity: 1, minStockAlert: 5,
  },
  {
    id: 'IT-04', sku: 'PT-EX150-04', name: 'Trái Piston YCS Exciter 150 · Cos 1', itemType: 'Product', iconType: 'piston',
    defaultTaxGroup: 'Goods_1_5', brand: 'Yamaha', model: 'Exciter 150', yearRange: '2015–2021', spec: 'Cos 1',
    supplierBrand: 'YCS', shelfLocation: 'Kệ A-03',
    costPrice: 210000, mechanicPrice: 290000, retailPrice: 340000,
    stockQuantity: 4, minStockAlert: 6,
  },
  {
    id: 'IT-05', sku: 'PT-HON-05', name: 'Cặp Sú-pắp Xăng/Lửa Wave 110 · Cos 2', itemType: 'Product', iconType: 'valve',
    defaultTaxGroup: 'Goods_1_5', brand: 'Honda', model: 'Wave 110', yearRange: '2017–2024', spec: 'Cos 2',
    supplierBrand: 'Zin hãng', shelfLocation: 'Kệ B-04',
    costPrice: 95000, mechanicPrice: 150000, retailPrice: 185000,
    stockQuantity: 3, minStockAlert: 6,
  },
  {
    id: 'IT-06', sku: 'PT-YAM-06', name: 'Bộ Lòng Kiếng UMA Exciter 150 · 54 mm', itemType: 'Product', iconType: 'cylinder',
    defaultTaxGroup: 'Goods_1_5', brand: 'Yamaha', model: 'Exciter 150', yearRange: '2015–2021', spec: 'Cos 2',
    supplierBrand: 'UMA Racing', shelfLocation: 'Kệ C-01',
    costPrice: 1380000, mechanicPrice: 1750000, retailPrice: 2050000,
    stockQuantity: 7, minStockAlert: 3,
  },
  {
    id: 'IT-07', sku: 'DV-GC-01', name: 'Công xoáy nòng & đánh bóng xy-lanh', itemType: 'Service', iconType: 'service',
    defaultTaxGroup: 'Service_NoMaterial_7', brand: 'Tất cả', model: 'Tất cả dòng xe', yearRange: 'Mọi đời', spec: 'Cos 1',
    supplierBrand: 'Xưởng 360', shelfLocation: 'Máy Doa 01',
    costPrice: 0, mechanicPrice: 120000, retailPrice: 150000,
    stockQuantity: 9999, minStockAlert: 0,
  },
  {
    id: 'IT-08', sku: 'DV-GC-02', name: 'Công làm sú-pắp, xoáy lỗ ghít & rà miệng', itemType: 'Service', iconType: 'service',
    defaultTaxGroup: 'Service_NoMaterial_7', brand: 'Tất cả', model: 'Tất cả dòng xe', yearRange: 'Mọi đời', spec: 'Cos 0',
    supplierBrand: 'Xưởng 360', shelfLocation: 'Bàn Nguội 02',
    costPrice: 0, mechanicPrice: 150000, retailPrice: 190000,
    stockQuantity: 9999, minStockAlert: 0,
  },
  {
    id: 'IT-09', sku: 'DV-GC-03', name: 'Đóng sơ-mi lòng gang (Trọn gói vật tư)', itemType: 'Service', iconType: 'service',
    defaultTaxGroup: 'Service_WithMaterial_4_5', brand: 'Tất cả', model: 'Tất cả dòng xe', yearRange: 'Mọi đời', spec: 'Cos 0',
    supplierBrand: 'Xưởng 360', shelfLocation: 'Máy Tiện 02',
    costPrice: 68000, mechanicPrice: 250000, retailPrice: 310000,
    stockQuantity: 9999, minStockAlert: 0,
  },
  {
    id: 'IT-10', sku: 'DV-GC-04', name: 'Ép dên & cân tâm dên chính xác', itemType: 'Service', iconType: 'service',
    defaultTaxGroup: 'Service_NoMaterial_7', brand: 'Tất cả', model: 'Tất cả dòng xe', yearRange: 'Mọi đời', spec: 'Cos 0',
    supplierBrand: 'Xưởng 360', shelfLocation: 'Máy Ép 01',
    costPrice: 0, mechanicPrice: 180000, retailPrice: 230000,
    stockQuantity: 9999, minStockAlert: 0,
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'CUS-01', name: 'Tiệm xe Hoàng Phúc', phone: '0937.441.209', address: '512 Nguyễn Thị Thập, Q.7', type: 'Mechanic', totalDebt: 11650000, overdueDays: 38 },
  { id: 'CUS-02', name: 'Tiệm xe Minh Tâm', phone: '0982.550.314', address: '84 Phạm Hùng, Q.8', type: 'Mechanic', totalDebt: 6460000, overdueDays: 34 },
  { id: 'CUS-03', name: 'Tiệm xe Thành Đạt', phone: '0908.345.678', address: '190 Lê Văn Lương, Nhà Bè', type: 'Mechanic', totalDebt: 9800000, overdueDays: 12 },
  { id: 'CUS-04', name: 'Garage Tuấn Vũ (Quá hạn 42 ngày)', phone: '0913.889.112', address: '220 Huỳnh Tấn Phát, Q.7', type: 'Mechanic', totalDebt: 14890000, overdueDays: 42 },
  { id: 'CUS-05', name: 'Anh Tuấn · Khách lẻ', phone: '0909.224.811', address: 'Khách tại quầy', type: 'Retail', totalDebt: 0, overdueDays: 0 },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-0286', orderCode: 'DH-0286', customerId: 'CUS-03', customerName: 'Tiệm xe Thành Đạt', customerType: 'Mechanic',
    assignedMechanic: 'Trần Văn Hùng', orderDate: '20/11/2026 09:10', isOverdue: false,
    workStatus: 'Processing', paymentStatus: 'Paid', totalAmount: 1250000, paidAmount: 1250000, debtAmount: 0,
    note: 'Xoáy nòng Exciter 150 Cos 1 + làm sú-pắp + bộ bạc Zin', isCancelled: false,
    details: [
      { itemId: 'IT-07', sku: 'DV-GC-01', name: 'Công xoáy nòng & đánh bóng xy-lanh', itemType: 'Service', taxGroup: 'Service_NoMaterial_7', quantity: 1, unitPrice: 120000, costPrice: 0 },
      { itemId: 'IT-08', sku: 'DV-GC-02', name: 'Công làm sú-pắp, xoáy lỗ ghít & rà miệng', itemType: 'Service', taxGroup: 'Service_NoMaterial_7', quantity: 1, unitPrice: 150000, costPrice: 0 },
      { itemId: 'IT-04', sku: 'PT-EX150-04', name: 'Trái Piston YCS Exciter 150 · Cos 1', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 2, unitPrice: 290000, costPrice: 210000 },
      { itemId: 'IT-02', sku: 'PT-EX150-02', name: 'Bộ bạc Exciter 150 · STD', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 2, unitPrice: 200000, costPrice: 105000 },
    ],
  },
  {
    id: 'ORD-0285', orderCode: 'DH-0285', customerId: 'CUS-05', customerName: 'Anh Tuấn · Khách lẻ', customerType: 'Retail',
    assignedMechanic: 'Trần Văn Hùng', orderDate: '20/11/2026 08:45', isOverdue: false,
    workStatus: 'Delivered', paymentStatus: 'Paid', totalAmount: 480000, paidAmount: 480000, debtAmount: 0,
    note: 'Đóng sơ-mi Vision 50mm trọn gói + công kiểm tra đầu bò', isCancelled: false,
    details: [
      { itemId: 'IT-09', sku: 'DV-GC-03', name: 'Đóng sơ-mi lòng gang (Trọn gói vật tư)', itemType: 'Service', taxGroup: 'Service_WithMaterial_4_5', quantity: 1, unitPrice: 310000, costPrice: 68000 },
      { itemId: 'IT-03', sku: 'PT-VIS-03', name: 'Sơ-mi Vision · 50 mm', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 1, unitPrice: 170000, costPrice: 82000 },
    ],
  },
  {
    id: 'ORD-0284', orderCode: 'DH-0284', customerId: 'CUS-01', customerName: 'Tiệm xe Hoàng Phúc', customerType: 'Mechanic',
    assignedMechanic: 'Trần Văn Hùng', orderDate: '20/11/2026 08:20', isOverdue: false,
    workStatus: 'Received', paymentStatus: 'Unpaid', totalAmount: 2150000, paidAmount: 0, debtAmount: 2150000,
    note: 'Lòng kiếng UMA 54mm + ép dên cân tâm + công xoáy kiểm tra', isCancelled: false,
    details: [
      { itemId: 'IT-06', sku: 'PT-YAM-06', name: 'Bộ Lòng Kiếng UMA Exciter 150 · 54 mm', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 1, unitPrice: 1750000, costPrice: 1380000 },
      { itemId: 'IT-10', sku: 'DV-GC-04', name: 'Ép dên & cân tâm dên chính xác', itemType: 'Service', taxGroup: 'Service_NoMaterial_7', quantity: 1, unitPrice: 180000, costPrice: 0 },
      { itemId: 'IT-01', sku: 'PT-WAV-01', name: 'Piston Wave Alpha · Cos 1', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 1, unitPrice: 220000, costPrice: 130000 },
    ],
  },
  {
    id: 'ORD-0283', orderCode: 'DH-0283', customerId: 'CUS-02', customerName: 'Tiệm xe Minh Tâm', customerType: 'Mechanic',
    assignedMechanic: 'Trần Văn Hùng', orderDate: '20/11/2026 07:50', isOverdue: false,
    workStatus: 'Completed', paymentStatus: 'Partial', totalAmount: 860000, paidAmount: 400000, debtAmount: 460000,
    note: 'Đã trả trước 400k tiền mặt, còn nợ 460k ghi sổ cuối tuần', isCancelled: false,
    details: [
      { itemId: 'IT-09', sku: 'DV-GC-03', name: 'Đóng sơ-mi lòng gang (Trọn gói vật tư)', itemType: 'Service', taxGroup: 'Service_WithMaterial_4_5', quantity: 2, unitPrice: 250000, costPrice: 68000 },
      { itemId: 'IT-01', sku: 'PT-WAV-01', name: 'Piston Wave Alpha · Cos 1', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 2, unitPrice: 180000, costPrice: 130000 },
    ],
  },
  {
    id: 'ORD-0241', orderCode: 'GC-0241', customerId: 'CUS-01', customerName: 'Tiệm xe Hoàng Phúc', customerType: 'Mechanic',
    assignedMechanic: 'Trần Văn Hùng', orderDate: '18/11/2026 16:30', isOverdue: true,
    workStatus: 'Processing', paymentStatus: 'Unpaid', totalAmount: 3500000, paidAmount: 0, debtAmount: 3500000,
    note: 'Trễ hẹn giao 19/11 — Cụm đầu lòng + dên Exciter làm lại toàn bộ', isCancelled: false,
    details: [
      { itemId: 'IT-06', sku: 'PT-YAM-06', name: 'Bộ Lòng Kiếng UMA Exciter 150 · 54 mm', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 1, unitPrice: 1750000, costPrice: 1380000 },
      { itemId: 'IT-09', sku: 'DV-GC-03', name: 'Đóng sơ-mi lòng gang (Trọn gói vật tư)', itemType: 'Service', taxGroup: 'Service_WithMaterial_4_5', quantity: 5, unitPrice: 250000, costPrice: 68000 },
      { itemId: 'IT-10', sku: 'DV-GC-04', name: 'Ép dên & cân tâm dên chính xác', itemType: 'Service', taxGroup: 'Service_NoMaterial_7', quantity: 2, unitPrice: 250000, costPrice: 0 },
    ],
  },
  {
    id: 'ORD-0210', orderCode: 'DH-0210', customerId: 'CUS-01', customerName: 'Tiệm xe Hoàng Phúc', customerType: 'Mechanic',
    assignedMechanic: 'Phạm Tỵ', orderDate: '08/11/2026 11:15', isOverdue: false,
    workStatus: 'Delivered', paymentStatus: 'Unpaid', totalAmount: 6000000, paidAmount: 0, debtAmount: 6000000,
    note: 'Lô phụ tùng piston & bạc tháng 11 đợt 1', isCancelled: false,
    details: [
      { itemId: 'IT-04', sku: 'PT-EX150-04', name: 'Trái Piston YCS Exciter 150 · Cos 1', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 15, unitPrice: 290000, costPrice: 210000 },
      { itemId: 'IT-05', sku: 'PT-HON-05', name: 'Cặp Sú-pắp Xăng/Lửa Wave 110 · STD', itemType: 'Product', taxGroup: 'Goods_1_5', quantity: 11, unitPrice: 150000, costPrice: 95000 },
    ],
  },
];

export const INITIAL_SCRAP_RECORDS: ScrapRecord[] = [
  {
    id: 'SCR-01', scrapCode: 'XH-0018', date: '20/11/2026 08:30', orderCode: 'DH-0286',
    mechanic: 'Trần Văn Hùng', itemId: 'IT-01', sku: 'PT-WAV-01', itemName: 'Piston Wave Alpha · Cos 1',
    quantity: 1, unitCost: 130000, reason: 'Xoáy lố Cos 0.04mm khi test lòng, xuất bù trái mới cho khách', status: 'Pending',
  },
  {
    id: 'SCR-02', scrapCode: 'XH-0017', date: '19/11/2026 16:40', orderCode: 'GC-0241',
    mechanic: 'Trần Văn Hùng', itemId: 'IT-03', sku: 'PT-VIS-03', itemName: 'Sơ-mi Vision · 50 mm',
    quantity: 1, unitCost: 82000, reason: 'Nứt nhẹ mép sơ-mi khi ép nóng vào lòng nhôm', status: 'Pending',
  },
  {
    id: 'SCR-03', scrapCode: 'XH-0016', date: '17/11/2026 14:15', orderCode: 'DH-0262',
    mechanic: 'Trần Văn Hùng', itemId: 'IT-02', sku: 'PT-EX150-02', itemName: 'Bộ bạc Exciter 150 · STD',
    quantity: 1, unitCost: 105000, reason: 'Gãy vòng bạc dầu khi lắp kiểm tra khe hở miệng', status: 'Approved',
  },
];

export const INITIAL_INVENTORY_TRANSACTIONS: InventoryTransaction[] = [
  { id: 'TX-412', date: '20/11/2026 09:10', sku: 'PT-EX150-04', itemName: 'Trái Piston YCS Exciter 150 · Cos 1', type: 'Sale', refCode: 'DH-0286', qtyChange: -2, balanceAfter: 4, unitCost: 210000, note: 'Xuất bán kèm đơn gia công' },
  { id: 'TX-411', date: '20/11/2026 08:30', sku: 'PT-WAV-01', itemName: 'Piston Wave Alpha · Cos 1', type: 'ScrapInternal', refCode: 'XH-0018', qtyChange: -1, balanceAfter: 2, unitCost: 130000, note: 'Xuất hủy hỏng phôi khi xoáy nòng' },
  { id: 'TX-410', date: '20/11/2026 08:20', sku: 'PT-YAM-06', itemName: 'Bộ Lòng Kiếng UMA Exciter 150 · 54 mm', type: 'Sale', refCode: 'DH-0284', qtyChange: -1, balanceAfter: 7, unitCost: 1380000, note: 'Xuất kho cho Tiệm xe Hoàng Phúc' },
  { id: 'TX-409', date: '19/11/2026 15:00', sku: 'PT-EX150-02', itemName: 'Bộ bạc Exciter 150 · STD', type: 'Import', refCode: 'PN-0084', qtyChange: 10, balanceAfter: 5, unitCost: 105000, note: 'Nhập lô NPP Tân Thành (HĐĐT 0004912)' },
];

export const INITIAL_DEBT_PAYMENTS: DebtPayment[] = [
  { id: 'DP-19', code: 'PTN-0042', customerName: 'Tiệm xe Thành Đạt', date: '19/11/2026', amount: 8500000, method: 'Chuyển khoản VCB', bankRef: 'VCB-7748291', allocations: 'Gạch đủ DH-0231 (5,2tr) + một phần DH-0248 (3,3tr)' },
  { id: 'DP-18', code: 'PTN-0041', customerName: 'Tiệm xe Minh Tâm', date: '16/11/2026', amount: 5000000, method: 'Chuyển khoản ACB', bankRef: 'ACB-2291044', allocations: 'Gạch đủ DH-0218 (3,1tr) + một phần DH-0229 (1,9tr)' },
];

export const INITIAL_EXPENSES: Expense[] = [
  { id: 'EX-01', date: '15/11/2026', ref: 'HD-EVN-882', category: 'Điện 3 pha xưởng tiện', amount: 4650000, desc: 'Tiền điện sản xuất tháng 11/2026' },
  { id: 'EX-02', date: '11/11/2026', ref: 'HD-CK-204', category: 'Vật tư tiêu hao cơ khí', amount: 2150000, desc: 'Dao tiện hợp kim, đá mài nòng & dầu tưới nguội' },
  { id: 'EX-03', date: '04/11/2026', ref: 'HD-NUOC-19', category: 'Nước & vệ sinh chi tiết máy', amount: 380000, desc: 'Tiền nước sinh hoạt & hóa chất rửa đầu lòng' },
];

export const INITIAL_PAYROLL: PayrollRecord[] = [
  { id: 'PR-01', name: 'Trần Văn Hùng', role: 'Thợ máy & Bán hàng', days: 26, base: 11500000, commission: 3200000, bonus: 500000, deduction: 0 },
  { id: 'PR-02', name: 'Lê Thị Mai', role: 'Kế toán tổng hợp', days: 26, base: 9800000, commission: 0, bonus: 300000, deduction: 0 },
  { id: 'PR-03', name: 'Phạm Quốc Bảo', role: 'Thợ phụ & Giao nhận', days: 25, base: 7500000, commission: 950000, bonus: 0, deduction: 150000 },
];

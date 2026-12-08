# Frontend — Xưởng 360 (React + TypeScript + Vite + Tailwind CSS)

Giao diện quản lý Tiệm Phụ Tùng & Gia Công Cơ Khí Xe Máy (**Responsive PC & Mobile**), được chuyển đổi sang **React 18 + TypeScript + Vite + Tailwind CSS** từ bản demo gốc.

## Cách chạy (Development)
Mở terminal tại thư mục `FE/`:
```bash
npm install
npm run dev
```
Sau đó mở trình duyệt tại địa chỉ Vite hiển thị (mặc định `http://localhost:5173`).

## Build Production
```bash
npm run build
```

## Cấu trúc thư mục
```text
FE/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                        # Entry point mount React App
    ├── App.tsx                         # MainLayout, routing tab & modal switcher
    ├── index.css                       # Tailwind directives, scrollbar, @media print (A5)
    ├── types/
    │   └── index.ts                    # TypeScript interfaces & types
    ├── data/
    │   └── mockData.ts                 # USERS, TAX_GROUPS, WORK_STATUS & dữ liệu mẫu
    ├── utils/
    │   ├── formatters.tsx              # formatVND & <PartThumb /> SVG kỹ thuật
    │   └── security.ts                 # getSafeCatalog, getSafeOrders (ẩn CostPrice), getMenuForRole
    ├── context/
    │   └── AppContext.tsx              # State quản lý toàn cục, RBAC, Toast & nghiệp vụ Demo
    ├── components/
    │   ├── common/
    │   │   ├── Filters.tsx             # <CatalogChipFilters />
    │   │   └── ToastContainer.tsx      # Thông báo Toast
    │   ├── layout/
    │   │   ├── Sidebar.tsx             # Sidebar desktop + Mobile drawer
    │   │   ├── TopHeader.tsx           # Header + Tìm kiếm nhanh Ctrl+K + Demo role switcher
    │   │   └── BottomNav.tsx           # Thanh điều hướng đáy màn hình (< 1024px)
    │   └── modals/
    │       ├── ModalWrapper.tsx        # Khung Modal dùng chung
    │       ├── LoginModal.tsx          # Đăng nhập & chọn nhanh 3 vai trò RBAC
    │       ├── OrderModal.tsx          # Tạo đơn hàng hỗn hợp & chọn chế độ thuế TT40
    │       ├── OrderSlipModal.tsx      # Phiếu Giao Nhận / Tính Tiền A5, Copy Zalo, Hủy mềm
    │       ├── DebtModal.tsx           # Thu công nợ gộp B2B phân bổ FIFO
    │       └── InventoryModals.tsx     # Báo hỏng phôi / Duyệt xuất hủy & Nhập kho nhanh
    └── pages/
        ├── dashboards/
        │   ├── AdminDashboard.tsx      # Trang chủ Điều hành (Admin)
        │   ├── StaffDashboard.tsx      # Trang chủ Bàn việc Xưởng (Thợ máy)
        │   └── AccountantDashboard.tsx # Trang chủ Kế toán & Thuế TT40/TT88
        ├── OrdersPage.tsx              # Quản lý Đơn hàng & Tiến độ gia công
        ├── CatalogPage.tsx             # Danh mục phụ tùng, Thẻ kho S2-HKD & Xuất hủy phôi
        ├── CustomersDebtPage.tsx       # Danh bạ khách hàng & Công nợ thợ mối B2B
        ├── ReportsPage.tsx             # Báo cáo & Sổ sách TT88 (S1, S2, S3, S5-HKD)
        └── PayrollSettingsPage.tsx     # Nhân sự & Tiền lương + Cài đặt hệ thống
```

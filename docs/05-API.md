# 05 — THIẾT KẾ API (API SPECIFICATION)

> **Lưu ý:** Backend chưa được khởi tạo code. Tài liệu này định nghĩa hợp đồng API dự kiến giữa React FE và .NET 10 Modular Monolith BE.

## 1. Quy chuẩn chung
- **Base URL:** `/api/v1`
- **Auth:** Bearer JWT (Access Token 15 phút) + Refresh Token Rotation.
- **DTO Security:** Các endpoint trả về danh mục, chi tiết đơn hàng, thẻ kho **bắt buộc loại bỏ `CostPrice` / `CostPriceSnapshot` / `UnitCost`** khi `Role == Staff`.
- **Idempotency:** Header `Idempotency-Key` bắt buộc cho `POST /orders` và `POST /debt-payments`.
- **Protected Media:** Ảnh nhạy cảm truy cập qua `/api/v1/files/private/{path}` (trả về header `X-Accel-Redirect` cho Nginx).

## 2. Danh sách Endpoints dự kiến

### 2.1. Auth & Users
- `POST /auth/login` — Đăng nhập, cấp Access Token + Refresh Token.
- `POST /auth/refresh` — Cấp lại cặp token mới (Rotation).
- `POST /auth/logout` — Thu hồi Refresh Token.
- `PATCH /users/{id}/status` — `[Admin]` Khóa/mở tài khoản (đổi `SecurityStamp` + xóa `IMemoryCache`).

### 2.2. Catalog, Inventory & Scrap (`Module.Catalog`)
- `GET /catalog/items` — Tìm kiếm phụ tùng đa thuộc tính (`keyword`, `brand`, `model`, `spec`, `lowStockOnly`).
- `POST /catalog/items` / `PUT /catalog/items/{id}` — `[Admin]` Thêm/sửa phụ tùng & dịch vụ.
- `POST /catalog/items/{id}/image` — `[Admin]` Upload ảnh (tối đa 5MB, đẩy vào `Channel<ImageCompressJob>` nén `.webp`).
- `GET /inventory/transactions` — `[Admin, Accountant]` Tra cứu Thẻ kho (`S2-HKD`).
- `POST /inventory/imports` — `[Admin, Staff(Draft)]` Tạo phiếu nhập kho; `[Admin]` duyệt hoàn tất.
- `GET /scrap-records` — Danh sách phiếu xuất hủy phôi.
- `POST /scrap-records` — `[Admin, Staff]` Báo hỏng phôi (trừ kho thực tế ngay).
- `POST /scrap-records/{id}/approve` — `[Admin]` Duyệt phiếu xuất hủy.

### 2.3. Orders, Progress & PDF (`Module.Order`)
- `GET /orders` — Danh sách đơn hàng (lọc theo trạng thái gia công, thanh toán, quá hạn).
- `POST /orders` — `[Admin, Staff]` Chốt đơn hỗn hợp (ACID transaction trừ kho + ghi nợ + chọn `SPLIT` hoặc `BUNDLE` thuế TT40).
- `PATCH /orders/{id}/work-status` — `[Admin, Staff]` Chuyển tiến độ (`Received -> Processing -> Completed -> Delivered`).
- `POST /orders/{id}/soft-cancel` — `[Admin]` Hủy mềm đơn hàng trong kỳ mở & hoàn tồn kho.
- `GET /orders/{id}/slip-pdf` — Xuất PDF **Phiếu Giao Nhận / Tính Tiền** (`QuestPDF`, khổ A4/A5 hoặc 80mm).

### 2.4. Customers & Debt Payments (`Module.Order`)
- `GET /customers` — Danh sách khách lẻ & thợ mối B2B (kèm lọc nợ quá hạn >30 ngày).
- `POST /debt-payments` — `[Admin, Accountant]` Lập phiếu thu công nợ gộp B2B (tự động phân bổ **FIFO** hoặc chỉ định).
- `GET /customers/{id}/debt-statement-pdf` — Xuất Bảng đối chiếu công nợ tháng gửi Zalo (`QuestPDF`).

### 2.5. Accounting, Reports & Payroll (`Module.Order`)
- `GET /reports/tax-tt40` — `[Admin, Accountant]` Thống kê doanh thu & thuế theo 3 nhóm ($1.5\%$, $4.5\%$, $7\%$).
- `GET /reports/tt88/{bookType}/export` — `[Admin, Accountant]` Xuất Excel `S1`, `S2`, `S3`, `S5-HKD` (`ClosedXML`).
- `GET /expenses` & `POST /expenses` — `[Admin, Accountant]` Quản lý chi phí SXKD.
- `GET /payroll` & `POST /payroll/calculate` — `[Admin, Accountant]` Tính & xem bảng lương kỳ.
- `POST /accounting-periods/{year}/{month}/lock` — `[Admin, Accountant]` Khóa/mở khóa sổ kỳ kế toán.

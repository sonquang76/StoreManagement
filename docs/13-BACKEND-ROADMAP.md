# 13 — LỘ TRÌNH PHÁT TRIỂN BACKEND (.NET 10 MODULAR MONOLITH)

Tài liệu này quy hoạch thứ tự triển khai Backend (`BE/`) theo nguyên tắc: **Làm chắc các tính năng cốt lõi (Core) có rủi ro dữ liệu/ACID cao trước, sau đó mới mở rộng sang các tính năng rìa (Peripheral) và tối ưu hạ tầng.**

---

## Tổng quan Thứ tự Triển khai

```text
[Giai đoạn 0: Khung & Auth]
        │
        ▼
[Giai đoạn 1: Core Kho & Danh mục] ──► [Giai đoạn 2: Core Đơn hàng & ACID] ──► [Giai đoạn 3: Core Công nợ & Khóa sổ]
                                                                                        │
                                                                                        ▼
                                                [Giai đoạn 4: Tính năng Rìa (Scrap, Lương, PDF, Excel)]
                                                                                        │
                                                                                        ▼
                                                [Giai đoạn 5: Media Queue, Nginx, Docker VPS & Backup R2]
```

---

## PHẦN A: TÍNH NĂNG CỐT LÕI (CORE — BẮT BUỘC LÀM TRƯỚC)

### Giai đoạn 0: Khung Modular Monolith & Bảo mật Nền tảng
**Mục tiêu:** Dựng bộ khung sạch, kết nối PostgreSQL 2 schema và khóa chặt phân quyền ngay từ đầu.
- [ ] Khởi tạo Solution `.NET 10`: `Workshop.Api`, `Module.Catalog`, `Module.Order`, `Shared.Kernel`.
- [ ] Cấu hình PostgreSQL 16 (`workshop_db`) tách 2 schema `catalog` và `order`, thiết lập cơ chế dùng chung `DbTransaction`.
- [ ] Xây dựng `AppUsers` + Auth: JWT Access Token (15 phút) + Refresh Token Rotation + `SecurityStamp` (cache `IMemoryCache` 2 phút).
- [ ] Thiết lập Policy RBAC cho 3 vai trò: `Admin`, `Staff`, `Accountant`.
- **Tiêu chí xong (DoD):** Đăng nhập/đổi token chạy được; khóa tài khoản `IsActive = false` thì token cũ bị chặn trong vòng $\le 2$ phút.

### Giai đoạn 1: Core Kho & Danh mục (`Module.Catalog`)
**Mục tiêu:** Đảm bảo tra cứu phụ tùng chính xác, ẩn giá vốn với `Staff` và ghi nhận Thẻ kho chuẩn.
- [ ] CRUD `Categories`, `VehicleModels`, `CatalogItems`, `ItemCompatibilities` (hãng xe, dòng xe, đời xe, Cos, vị trí kệ, `DefaultTaxGroup`).
- [ ] **Bảo mật DTO:** Tách riêng `AdminCatalogItemDto` và `StaffCatalogItemDto` (tuyệt đối không trả `CostPrice` cho `Staff`).
- [ ] Luồng Nhập kho (`StockImports` + `StockImportDetails`): cập nhật `StockQuantity`, giá vốn (Bình quân gia quyền / FIFO) và tự động ghi dòng `Import` vào **Thẻ kho (`InventoryTransactions`)**.
- **Tiêu chí xong (DoD):** API danh mục trả về đúng DTO theo Role; mỗi phiếu nhập hoàn tất đều sinh đúng bản ghi `InventoryTransactions` khớp số dư `BalanceAfter`.

### Giai đoạn 2: Core Đơn hàng hỗn hợp, Tiến độ & ACID Transaction (`Module.Order` $\leftrightarrow$ `Module.Catalog`)
**Mục tiêu:** Chốt đơn và hủy đơn an toàn tuyệt đối, không bao giờ âm kho hoặc tạo trùng đơn.
- [ ] CRUD `Customers` (phân loại `Mechanic` B2B và `Retail` khách lẻ).
- [ ] Luồng **Chốt đơn hỗn hợp (`POST /orders`)**:
  - Hỗ trợ `IdempotencyKey` chống double-submit khi mạng xưởng chập chờn.
  - Chọn chế độ thuế TT40 (`SPLIT`: $1.5\% + 7\%$ hoặc `BUNDLE`: $4.5\%$), lưu cứng `TaxGroup` và `CostPriceSnapshot` vào `OrderDetails`.
  - Dùng chung `DbTransaction`: Trừ kho bằng **SQL Atomic Update** (`stock_quantity >= @qty`) + `xmin`, ghi Thẻ kho (`Sale`), cộng `TotalDebt` nếu ghi nợ.
- [ ] Luồng cập nhật tiến độ gia công (`Received -> Processing -> Completed -> Delivered`).
- [ ] Luồng **Hủy mềm (`POST /orders/{id}/soft-cancel`)**: Chỉ `Admin` thực hiện khi kỳ kế toán đang mở; đánh dấu `IsCancelled = true`, hoàn kho (`SaleReturn`) và giảm nợ tương ứng.
- **Tiêu chí xong (DoD):** Test đồng thời 2 request mua món hàng cuối cùng trong kho $\rightarrow$ chỉ 1 thành công, 1 rollback sạch; hủy mềm hoàn đúng số lượng vào `StockQuantity` và `InventoryTransactions`.

### Giai đoạn 3: Core Công nợ B2B & Khóa sổ kỳ (`Module.Order`)
**Mục tiêu:** Quản lý dòng tiền thợ mối và bảo vệ tính bất biến của số liệu kế toán.
- [ ] Luồng **Thu công nợ gộp (`POST /debt-payments`)**: Tạo `DebtPayments`, tự động phân bổ gạch nợ theo **FIFO** (hoặc chỉ định phiếu), lưu vào `DebtPaymentAllocations`, cập nhật `PaidAmount` / `DebtAmount` / `PaymentStatus` của đơn và `TotalDebt` của khách.
- [ ] Luồng **Khóa sổ kỳ kế toán (`AccountingPeriods`)**: Khi `IsClosed = true`, chặn toàn bộ thao tác tạo/sửa/hủy mềm chứng từ thuộc kỳ đó ở tầng Application/Endpoint.
- **Tiêu chí xong (DoD):** Thanh toán gộp 1 lần gạch đúng thứ tự đơn cũ nhất trước; mọi API ghi dữ liệu vào kỳ đã khóa đều trả `400/403`.

---

## PHẦN B: TÍNH NĂNG RÌA & MỞ RỘNG (PERIPHERAL — LÀM SAU KHI CORE ỔN ĐỊNH)

### Giai đoạn 4: Vận hành Xưởng, Chi phí, Lương & Xuất Chứng từ
**Mục tiêu:** Hoàn thiện các nghiệp vụ phụ trợ, báo cáo thuế và xuất file gửi khách.
- [ ] **Xuất hủy phôi (`ScrapRecords`):** Thợ tạo đề xuất báo hỏng phôi (trừ kho `ScrapInternal`), Admin duyệt ghi nhận tổn thất giá vốn.
- [ ] **Chi phí (`Expenses`) & Bảng lương (`PayrollRecords`):** Nhập chi phí điện 3 pha, nước, vật tư tiêu hao; tính lương cứng + hoa hồng khoán gia công.
- [ ] **Xuất PDF (`QuestPDF`):**
  - **Phiếu Giao Nhận / Tính Tiền** nội bộ (NĐ 123) khổ A4/A5 & in nhiệt 80mm gửi Zalo.
  - **Bảng đối chiếu công nợ tháng** cho tiệm thợ mối B2B.
- [ ] **Xuất Excel Kế toán (`ClosedXML`):** Tổng hợp doanh thu 3 nhóm thuế TT40 ($1.5\%$, $4.5\%$, $7\%$) và xuất 4 mẫu sổ **TT88 (`S1-HKD`, `S2-HKD`, `S3-HKD`, `S5-HKD`)**.

### Giai đoạn 5: Xử lý Ảnh, Hạ tầng VPS 2GB RAM & Sao lưu R2
**Mục tiêu:** Đảm bảo hệ thống chạy ổn định lâu dài trên VPS cấu hình tiết kiệm.
- [ ] **Hàng đợi nén ảnh (`Channel<ImageCompressJob>`):** Upload tối đa 5MB, worker tuần tự dùng `SixLabors.ImageSharp` resize $\le 800\text{px}$ và nén `.webp` (trần RAM $\le 60\text{MB}$).
- [ ] **Nginx & Bảo mật Media:** Cấu hình `client_max_body_size 5M` và `X-Accel-Redirect` cho ảnh nhạy cảm `/uploads/private/*`.
- [ ] **Docker Compose & Backup:** Áp dụng giới hạn RAM (`postgres: 512m`, `api: 700m`, `nginx: 64m`) và kích hoạt cronjob `rclone` sao lưu DB mỗi 4h + đồng bộ ảnh hàng đêm lên Cloudflare R2.

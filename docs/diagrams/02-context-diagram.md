# 02 — CONTEXT DIAGRAM (SƠ ĐỒ NGỮ CẢNH HỆ THỐNG — DFD LEVEL 0)

Sơ đồ ngữ cảnh xác định ranh giới của **Hệ thống Quản lý Xưởng 360** và toàn bộ luồng dữ liệu trao đổi với người dùng nội bộ, đối tác kinh doanh và các hệ thống bên ngoài, đồng bộ với [00-PROJECT-OVERVIEW.md](../00-PROJECT-OVERVIEW.md), [02-BUSINESS-RULES.md](../02-BUSINESS-RULES.md) và [03-ARCHITECTURE.md](../03-ARCHITECTURE.md).

---

## 1. Sơ đồ Ngữ cảnh (Mermaid)

```mermaid
flowchart TB
    %% External Entities - Internal Users
    Admin["👤 Admin\n(Chủ tiệm / Quản trị)"]
    Staff["👤 Staff\n(Thợ máy & Bán hàng)"]
    Accountant["👤 Accountant\n(Kế toán tổng hợp)"]

    %% External Entities - Business Partners & External Systems
    Customer["🏍️ Khách hàng /\nTiệm thợ mối B2B"]
    Supplier["📦 Nhà cung cấp\nPhụ tùng & Vật tư"]
    Bank["🏦 Ngân hàng /\nSao kê chuyển khoản"]
    EInvoice["🧾 Phần mềm HĐĐT\n(MISA / VNPT / Viettel)"]
    CloudR2["☁️ Cloudflare R2\n(Object Storage Backup)"]

    %% Central System
    SYS(("⚙️ HỆ THỐNG\nXƯỞNG 360\n(React FE + .NET 10 API\n+ PostgreSQL 16 + Nginx)"))

    %% Admin Flows
    Admin -->|"Cấu hình danh mục, giá vốn, duyệt nhập kho,\nduyệt hủy phôi, hủy mềm đơn, khóa sổ, quản lý user"| SYS
    SYS -->|"Dashboard KPI, Lãi gộp, Thẻ kho,\nCảnh báo tồn thấp & công nợ quá hạn"| Admin

    %% Staff Flows
    Staff -->|"Tạo đơn hỗn hợp, cập nhật tiến độ gia công,\ntạo phiếu nhập nháp, báo hỏng phôi, upload ảnh"| SYS
    SYS -->|"Bàn việc xưởng, tra cứu phụ tùng/vị trí kệ\n(ĐÃ ẨN giá vốn), Phiếu giao nhận PDF"| Staff

    %% Accountant Flows
    Accountant -->|"Lập phiếu thu công nợ FIFO, nhập chi phí SXKD,\nchốt bảng lương, khóa sổ kỳ kế toán"| SYS
    SYS -->|"Báo cáo thuế TT40 (1.5%/4.5%/7%),\nThẻ kho S2-HKD, Excel bộ sổ TT88/TT133"| Accountant

    %% Customer Flows
    Customer -->|"Yêu cầu gia công / mua phụ tùng,\nthanh toán tiền mặt hoặc chuyển khoản"| Staff
    SYS -->|"Phiếu Giao Nhận / Tính Tiền nội bộ (PDF A5/80mm)\n& Bảng đối chiếu công nợ tháng (qua Zalo/In)"| Customer

    %% Supplier Flows
    Supplier -->|"Hàng nhập kho, Hóa đơn đầu vào\n(InvoiceNumber, InvoiceDate)"| Admin

    %% Bank Flows
    Bank -.->|"Mã giao dịch ngân hàng\n(BankTransactionRef) để đối chiếu"| Accountant

    %% E-Invoice Flows
    SYS -->|"File Excel dữ liệu bán hàng chuẩn hóa\n(Import xuất hóa đơn GTGT)"| EInvoice

    %% Backup Flows
    SYS -->|"Cronjob rclone: pg_dump DB (4h/lần)\n& đồng bộ ảnh WebP (02:00 hàng đêm)"| CloudR2
```

---

## 2. Bảng Đặc tả Luồng Dữ liệu vào/ra Hệ thống

| Thực thể ngoài | Luồng Dữ liệu VÀO hệ thống (Input) | Luồng Dữ liệu RA từ hệ thống (Output) |
| :--- | :--- | :--- |
| **Admin (Chủ tiệm)** | Thông tin đăng nhập, CRUD danh mục/phụ tùng/giá vốn, duyệt hoàn tất phiếu nhập kho, duyệt phiếu xuất hủy phôi, lệnh hủy mềm đơn hàng, khóa/mở tài khoản user, khóa sổ kỳ. | Dashboard điều hành (doanh thu, lãi gộp, biên lãi), danh sách tồn kho & cảnh báo dưới định mức, Thẻ kho, báo cáo công nợ & thuế. |
| **Staff (Thợ & Bán hàng)** | Thông tin đăng nhập, yêu cầu tạo đơn hàng hỗn hợp (`IdempotencyKey`), trạng thái tiến độ gia công, phiếu nhập kho nháp (`Draft`), đề xuất hỏng phôi (`Scrap`), ảnh phụ tùng/cục máy (`<= 5MB`). | Danh sách bàn việc xưởng, kết quả tra cứu phụ tùng & vị trí kệ (**đã loại bỏ `CostPrice`**), file PDF Phiếu Giao Nhận / Tính Tiền nội bộ. |
| **Accountant (Kế toán)** | Thông tin đăng nhập, phiếu thu công nợ gộp B2B + `BankTransactionRef`, chứng từ chi phí SXKD (`Expenses`), dữ liệu bảng lương (`PayrollRecords`), lệnh khóa sổ kỳ. | Bảng tổng hợp thuế TT40 ($1.5\%$, $4.5\%$, $7\%$), Thẻ kho `S2-HKD`, file Excel bộ sổ TT88 (`S1, S2, S3, S5-HKD`) / TT133, bảng đối chiếu công nợ. |
| **Khách hàng / Thợ mối B2B** | Đơn đặt mua phụ tùng, yêu cầu gia công cơ khí, thanh toán lẻ hoặc thanh toán gộp công nợ tháng (qua quầy/Zalo). | **Phiếu Giao Nhận / Phiếu Tính Tiền** nội bộ (ghi rõ không phải hóa đơn GTGT theo NĐ 123) và **Bảng đối chiếu công nợ tháng** (PDF). |
| **Nhà cung cấp phụ tùng** | Phiếu giao hàng, hóa đơn GTGT đầu vào (`InvoiceNumber`, `InvoiceDate`, đơn giá nhập). | *(Ghi nhận vào `StockImports` qua Admin/Staff để nhập kho & tính giá vốn).* |
| **Ngân hàng** | Thông tin giao dịch chuyển khoản (`BankTransactionRef`) được kế toán/chủ tiệm nhập đối chiếu khi lập `DebtPayments`. | *(Giai đoạn sau có thể tích hợp VietQR / Webhook tự động gạch nợ theo `11-ENTERPRISE-ROADMAP.md`).* |
| **Phần mềm HĐĐT** | *(Không kết nối trực tiếp ở bản v2.0)* | File Excel chuẩn hóa dữ liệu bán hàng để import phát hành HĐĐT (MISA meInvoice, VNPT Invoice, Viettel S-Invoice). |
| **Cloudflare R2** | *(Lưu trữ dự phòng ngoài VPS)* | File dump PostgreSQL (`pg_dump -Fc`, 4 giờ/lần) và thư mục ảnh `.webp` đồng bộ hàng đêm lúc 02:00 qua `rclone`. |

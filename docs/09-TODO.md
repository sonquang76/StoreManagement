# 09 — LỘ TRÌNH TRIỂN KHAI & CHECKLIST (TODO & ROADMAP)

## Checklist 5 Điểm Nghiệp Vụ Cần Chốt Trước Khi Code Backend
- [ ] **1. Hình thức kê khai thuế của tiệm:** Hộ kinh doanh nộp thuế kê khai (Thông tư 88) hay Công ty TNHH (Thông tư 133)?
- [ ] **2. Cách tính thuế cho đơn gia công có thay phụ tùng:** Tách 2 dòng riêng trên phiếu (Phụ tùng $1.5\%$ + Công xoáy $7\%$) hay gộp chung nhóm dịch vụ bao thầu vật tư ($4.5\%$)?
- [ ] **3. Phương pháp tính giá vốn:** Dùng **Bình quân gia quyền** (tính trung bình mỗi lần nhập) hay **FIFO** (nhập trước xuất trước theo từng lô nhập)?
- [ ] **4. Quy tắc phân bổ khi thợ thanh toán công nợ gộp:** Tự động trừ phiếu cũ nhất (**FIFO**) hay cho phép tích chọn từng phiếu cụ thể?
- [ ] **5. Khổ giấy xuất PDF:** Xuất PDF chuẩn A4/A5 để gửi Zalo hay cần thêm mẫu khổ 80mm in bill nhiệt tại quầy?

---

## Lộ trình Phát triển 4 Giai đoạn

### Giai đoạn 1: Dựng khung Modular Monolith & Module Kho (`schema: catalog`)
- [ ] Khởi tạo Solution .NET 10 (`Workshop.Api`, `Module.Catalog`, `Module.Order`, `Shared.Kernel`).
- [ ] Xây dựng CRUD Danh mục phụ tùng (lọc dòng xe, đời xe, Cos, nhóm thuế mặc định) + hàng đợi nền nén ảnh WebP.
- [ ] Xây dựng luồng Nhập kho (`StockImports`), Xuất hủy phôi (`ScrapRecords`) và tự động ghi Thẻ kho (`InventoryTransactions`) + cập nhật giá vốn.

### Giai đoạn 2: Module Bán hàng, Công nợ B2B & Xuất PDF (`schema: order`)
- [ ] Xây dựng Auth JWT 15 phút + Refresh Token Rotation + `SecurityStamp` + RBAC 3 vai trò (`Admin`, `Staff`, `Accountant`).
- [ ] Xây dựng luồng tạo đơn hàng hỗn hợp dùng chung ACID Transaction với Kho, chống trùng `IdempotencyKey` và chống âm kho SQL Atomic Update.
- [ ] Xây dựng luồng Thu công nợ gộp B2B (`DebtPayments` + `DebtPaymentAllocations`) phân bổ FIFO.
- [ ] Tích hợp `QuestPDF` xuất **Phiếu Giao Nhận / Phiếu Tính Tiền** và **Bảng Đối Chiếu Công Nợ Tháng**.

### Giai đoạn 3: Chi phí, Lương thợ, Khóa sổ & Báo cáo Thuế
- [ ] Module chi phí vận hành (`Expenses`: điện 3 pha, nước, vật tư tiêu hao) và bảng lương (`PayrollRecords`: lương cứng + khoán gia công).
- [ ] Tính năng Khóa sổ kỳ kế toán (`AccountingPeriods`) & Hủy mềm hoàn kho.
- [ ] Xuất Excel (`ClosedXML`) tách 3 nhóm thuế TT40 ($1.5\%$, $4.5\%$, $7\%$) và bộ sổ **S1-HKD, S2-HKD, S3-HKD, S5-HKD** (TT88).

### Giai đoạn 4: Chuyển đổi React/TS & Triển khai VPS
- [x] Hoàn thiện giao diện Demo đầy đủ trong `FE/` (3 Dashboard theo vai trò, 8 Sub-pages, 6 Modals, Responsive PC & Mobile).
- [ ] Chuyển đổi `FE/` sang React + TypeScript + Vite kết nối API thực tế.
- [ ] Cấu hình Docker Compose, Nginx Reverse Proxy (limit 5MB, `X-Accel-Redirect`), SSL Let's Encrypt và cronjob backup Cloudflare R2.

# 01 — YÊU CẦU HỆ THỐNG (REQUIREMENTS)

## 1. Yêu cầu chức năng theo Vai trò (RBAC)

### 1.1. Quản trị viên / Chủ tiệm (`Admin`)
- Xem Dashboard điều hành tổng quan: Doanh thu ngày, số đơn, **Lãi gộp & Biên lãi gộp**, Công nợ phải thu (cảnh báo quá hạn >30 ngày), Biểu đồ 7 ngày (Phụ tùng vs Gia công), danh sách Cần xử lý.
- Toàn quyền quản lý danh mục phụ tùng, vị trí kệ, nhập kho hàng hóa (`StockImports`), xem giá vốn (`CostPrice`).
- Tạo đơn hàng hỗn hợp, cập nhật tiến độ gia công, thu tiền, xuất PDF gửi Zalo.
- **Duyệt phiếu xuất hủy hàng hỏng (`ScrapRecords`)** và thực hiện **Hủy mềm đơn hàng** (hoàn tồn kho tự động trong kỳ kế toán đang mở).
- Quản lý nhân sự, lương khoán, chi phí vận hành, **Khóa sổ kỳ kế toán** và cài đặt hệ thống.

### 1.2. Thợ máy & Bán hàng (`Staff`)
- Xem Bàn việc Xưởng: Thống kê đơn đang gia công, sẵn sàng giao, mới tiếp nhận, phụ tùng dưới định mức.
- Cập nhật nhanh tiến độ gia công tại máy bằng nút bấm lớn (`Mới nhận -> Đang gia công -> Đã xong -> Đã giao`).
- Tra cứu phụ tùng đa thuộc tính (Hãng xe, dòng xe, đời xe, Cos, vị trí kệ, hình ảnh thực tế), giá bán thợ/lẻ.
- Tạo đơn hàng hỗn hợp, xuất phiếu giao nhận gửi Zalo, tạo phiếu nhập nháp (`Draft`) và **gửi đề xuất báo hỏng phôi (`Scrap`)**.
- **Ràng buộc bảo mật:** Bị ẩn hoàn toàn `CostPrice` (giá vốn), tiền lãi gộp, công nợ tổng hợp và sổ sách kế toán ở tầng API DTO.

### 1.3. Kế toán tổng hợp (`Accountant`)
- Xem Dashboard Kế toán & Thuế: Tổng doanh thu kỳ, thuế tạm tính theo **Thông tư 40** ($1.5\%$, $4.5\%$, $7\%$), tổng công nợ B2B, trạng thái khóa sổ kỳ.
- Đối chiếu biến động **Thẻ kho (`S2-HKD`)**, xem giá vốn để kiểm tra sổ kho.
- Lập **Phiếu thu công nợ gộp (`DebtPayments`)** phân bổ gạch nợ FIFO và đối chiếu mã giao dịch ngân hàng (`BankTransactionRef`).
- Nhập chi phí SXKD (`Expenses`), theo dõi bảng lương (`PayrollRecords`), xuất báo cáo Excel chuẩn **Thông tư 88** (`S1, S2, S3, S5-HKD`) / **Thông tư 133** và thực hiện **Khóa sổ kỳ kế toán**.

## 2. Yêu cầu phi chức năng (Non-Functional Requirements)
- **Responsive Design:** Hoạt động mượt mà trên PC/Desktop (Fixed Sidebar `244px`) và Điện thoại/Tablet (Drawer menu + Thanh điều hướng đáy màn hình `< 1024px`, nút bấm tối thiểu `44px–46px` cho thao tác 1 tay tại máy tiện).
- **Toàn vẹn dữ liệu (ACID):** Không bao giờ xảy ra trừ kho thành công nhưng tạo đơn thất bại, hoặc âm kho khi 2 nhân viên chốt đơn cùng lúc.
- **Chống trùng giao dịch:** Hỗ trợ `IdempotencyKey` khi tạo đơn trong điều kiện mạng xưởng chập chờn.
- **Hiệu năng & Bộ nhớ:** Tổng RAM container trên VPS giới hạn `<= 1276MB` (phù hợp VPS 2GB RAM), xử lý nén ảnh `.webp` qua hàng đợi tuần tự không vượt quá `60MB` RAM.
- **An toàn dữ liệu:** Không xóa cứng chứng từ đã chốt; sao lưu Database mỗi 4 giờ và đồng bộ ảnh hàng đêm lên Cloudflare R2.

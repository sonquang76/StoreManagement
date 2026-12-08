# 11 — ĐỊNH HƯỚNG MỞ RỘNG CẤP ĐỘ ENTERPRISE (ENTERPRISE ROADMAP)

Khi Xưởng 360 phát triển từ mô hình 1 tiệm phụ tùng & gia công lên chuỗi nhiều chi nhánh hoặc doanh nghiệp phân phối lớn:

## 1. Quản lý Đa Chi Nhánh (Multi-Branch & Multi-Warehouse)
- Bổ sung `BranchId` vào `CatalogItems` (tồn kho theo từng chi nhánh), `Orders`, `StockImports` và `InventoryTransactions`.
- Hỗ trợ luân chuyển phụ tùng nội bộ giữa các chi nhánh (Phiếu xuất điều chuyển / Nhập điều chuyển).

## 2. Tích hợp Hóa đơn điện tử (HĐĐT) Trực tiếp
- Kết nối API trực tiếp với nhà cung cấp HĐĐT (MISA meInvoice, VNPT Invoice, Viettel S-Invoice) để phát hành hóa đơn điện tử 1 chạm ngay từ đơn hàng đã chốt, thay thế bước xuất Excel import thủ công.

## 3. Tự động hóa CSKH & Đối soát Ngân hàng
- **Zalo OA / ZNS:** Tự động gửi thông báo khi cục máy chuyển trạng thái `Đã xong (Chờ giao)` và gửi bảng đối chiếu công nợ định kỳ cuối tuần/cuối tháng.
- **VietQR & Webhook Ngân hàng:** Sinh mã VietQR động trên Phiếu Tính Tiền kèm mã đơn; tự động gạch nợ khi nhận webhook biến động số dư khớp `OrderCode` hoặc mã phiếu thu B2B.

## 4. Ứng dụng Chuyên biệt cho Thợ & Giao nhận
- Đóng gói PWA (Progressive Web App) hỗ trợ quét mã vạch/QR trên hộp phụ tùng tại kệ kho bằng camera điện thoại để kiểm kê nhanh và xuất kho tại chỗ.

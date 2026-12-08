# 06 — QUY CHUẨN LẬP TRÌNH (CODING STANDARDS)

## 1. Backend (.NET 10 Modular Monolith)
- **Kiến trúc:** Clean Architecture theo từng Module (`Domain`, `Application`, `Infrastructure`, `Endpoints`), không tham chiếu trực tiếp `DbContext` chéo giữa `Module.Catalog` và `Module.Order`.
- **Giao tiếp liên module:** Thông qua Interface trong `Shared.Kernel` và dùng chung `DbTransaction` khi cần tính nguyên tử ACID.
- **Bảo mật DTO:** Tuyệt đối không trả Entity trực tiếp ra API; luôn map sang DTO riêng theo Role (`StaffCatalogItemDto` không có `CostPrice`).
- **Concurrency:** Mọi thao tác trừ/hoàn tồn kho phải dùng SQL Atomic Update hoặc Optimistic Concurrency (`xmin`), không đọc-rồi-ghi trên bộ nhớ ứng dụng.
- **Tài chính & Tiền tệ:** Dùng kiểu `decimal(18, 2)` cho mọi trường tiền tệ và thuế suất; không dùng `float`/`double`.

## 2. Frontend (Web App / React + TypeScript)
- **Tổ chức thư mục (`FE/src/`):**
  - `data/` — Dữ liệu mẫu & hằng số domain (`TAX_GROUPS`, `WORK_STATUS`, `PAYMENT_STATUS`).
  - `utils/` — Hàm định dạng (`formatVND`), helper bảo mật DTO (`getSafeCatalog`, `getSafeOrders`), thông báo toast.
  - `components/layout/` — `Sidebar`, `TopHeader`, thanh điều hướng mobile.
  - `components/common/` — Bộ lọc chip, thumbnail kỹ thuật phụ tùng.
  - `components/modals/` — Các modal nghiệp vụ tách riêng từng file.
  - `pages/` — Tách riêng `dashboards/` theo 3 vai trò và các trang nghiệp vụ con.
- **Quy chuẩn hiển thị số liệu:** Mọi số tiền VNĐ, mã đơn, số lượng tồn kho, bảng biểu kế toán bắt buộc gắn class `tabular-nums` để thẳng hàng cột.
- **Responsive & Thao tác xưởng:** Các nút thao tác chính trên Mobile/Tablet (`Staff`) phải có chiều cao tối thiểu `44px–46px` (`min-h-[44px]`), bảng dữ liệu tự chuyển sang dạng Card View trên màn hình `< 640px`.
- **Không lưu bí mật trên FE:** Không hardcode API secret; tuân thủ phân quyền hiển thị theo `currentUser.role` (chỉ là lớp UX bổ trợ cho lớp bảo mật API DTO ở Backend).

# 10 — ĐẶC TẢ THIẾT KẾ GIAO DIỆN (UI/UX DESIGN)

## 1. Hệ thống màu sắc & Typography (Design System)
- **Font chữ:** `Be Vietnam Pro` (chính) & `Inter` (phụ), sử dụng `tabular-nums` cho toàn bộ số tiền, mã đơn, số lượng.
- **Bảng màu chủ đạo (Tối giản Thổ & Hỏa dịu mắt):**
  - **Nền & Khung trung tính (Thổ):** Sidebar nâu đất trầm `#2C221E` (active `#463730`), nền ứng dụng `#FAF8F5`, thẻ `#FFFFFF` viền `#EAE3DA`.
  - **Điểm nhấn chính (Hỏa dịu):** Nút hành động chính (`Primary CTA`) cam đất trầm `#B85D38` (hover `#9D4C2B`), nền tint `#F7ECE6`; nhấn vàng đất dịu `#D99B43` / `#E0B882`.
  - **Nhãn trạng thái đồng bộ dịu mắt:** Hàng hóa/Hoàn tất `#F5EFE6` (`#9A6324`), Bao thầu/Chờ duyệt `#FBF3E4` (`#9A6B2F`), Công máy/Đang xử lý `#F7ECE6` (`#9B4A28`), Đã xong `#F5EAE8` (`#8E3B3B`), Quá hạn/Lỗi `#F9EAEA` (`#A83A3A`).

## 2. Cấu trúc Layout & Responsive
- **Desktop (`>= 1024px`):** Fixed Sidebar trái `244px` + Top Header sticky (`68px`) chứa ô tìm kiếm toàn cục `Ctrl + K`, thanh chuyển nhanh Demo 3 vai trò, chuông thông báo và menu người dùng.
- **Mobile & Tablet (`< 1024px`):** Drawer Sidebar trượt ngang + Thanh điều hướng đáy màn hình (`#mobile-bottom-nav`) gồm 4 nút lớn (`min-h-[52px]`) tùy biến theo từng vai trò; các bảng tự động chuyển sang **Card View** ở màn hình `< 640px`.

## 3. Phân chia 3 Trang chủ theo Vai trò (Role-Based Dashboards)
1. **Admin (`AdminDashboard.js`):** 4 thẻ KPI (Doanh thu, Số đơn, Lãi gộp & Biên lãi gộp, Công nợ + cảnh báo quá hạn >30n), Biểu đồ cột nhóm 7 ngày (Phụ tùng vs Gia công), Thẻ *Cần xử lý*, Bảng *Đơn hàng gần đây* (nút Gửi Zalo 1 chạm), Thẻ *Phụ tùng cần bổ sung*.
2. **Staff (`StaffDashboard.js`):** Bàn việc Xưởng tối ưu 1 tay tại máy tiện (nút tiến độ `min-h-[46px]`), Tra cứu phụ tùng & vị trí kệ kèm hình kỹ thuật SVG và chip lọc nhanh (`Honda`, `Yamaha`, `Cos 0/1/2`, `Sắp hết hàng`). **Ẩn hoàn toàn Giá vốn & Kế toán**.
3. **Accountant (`AccountantDashboard.js`):** Doanh thu kỳ, Thuế tạm tính TT40 ($1.5\%$, $4.5\%$, $7\%$), Tổng công nợ B2B, Trạng thái khóa sổ kỳ, Thanh tỷ trọng tách thuế TT40, Trung tâm Sổ sách TT88 (`S1, S2, S3, S5-HKD`), Phiếu thu FIFO và Biến động Thẻ kho.

## 4. Các Trang Chức Năng (Sub-Pages) & Cửa Sổ Thao Tác (Modals)
- **8 Sub-Pages:** Đơn hàng hỗn hợp (`orders`), Tiến độ gia công (`progress`), Phụ tùng – Thẻ kho S2-HKD – Xuất hủy phôi (`catalog` 3 tab con), Khách hàng (`customers`), Công nợ thợ mối B2B (`debt`), Báo cáo & Sổ sách TT88 (`reports`), Nhân sự & Lương khoán (`payroll`), Cài đặt hệ thống (`settings`).
- **6 Modals:** Đăng nhập & Chuyển vai trò (`LoginModal`), Tạo đơn hàng hỗn hợp & Chọn chế độ thuế TT40 (`OrderModal`), Phiếu Giao Nhận / Tính Tiền A5 + Copy Zalo + Hủy mềm (`OrderSlipModal`), Thu công nợ gộp FIFO (`DebtModal`), Báo hỏng phôi / Duyệt xuất hủy & Nhập kho nhanh (`InventoryModals`).

# 00 — TỔNG QUAN DỰ ÁN (PROJECT OVERVIEW)

## 1. Giới thiệu hệ thống
**XƯỞNG 360** (Phiên bản 2.0) là hệ thống **Web Application** (Responsive PC & Mobile) quản lý toàn diện cho mô hình kết hợp giữa:
- **Bán phụ tùng xe máy** (B2B cho tiệm sửa xe / thợ mối & bán lẻ tại quầy).
- **Dịch vụ gia công cơ khí máy xe** (xoáy nòng, làm sú-pắp, ép dên, đóng sơ-mi...).

Hệ thống được thiết kế để kế toán tổng hợp có thể lấy dữ liệu trực tiếp theo chuẩn pháp luật Việt Nam (Thông tư 40/2021/TT-BTC, Thông tư 88/2021/TT-BTC, Thông tư 133/2016/TT-BTC, Nghị định 123/2020/NĐ-CP), đồng thời tối ưu thao tác nhanh cho thợ đứng máy tại xưởng và chạy mượt mà trên VPS cấu hình tiết kiệm (2GB–4GB RAM).

## 2. Các bài toán nghiệp vụ cốt lõi
1. **Quản lý phụ tùng đa thuộc tính & độ tương thích:** Phân nhánh theo Hãng xe (Honda, Yamaha, Suzuki...), Dòng xe (Wave Alpha, Exciter 135/150, Vision...), Đời xe (năm sản xuất), Thương hiệu phụ tùng (Zin hãng, YCS, UMA, STB...), Thông số kỹ thuật (Cos 0/STD, Cos 1–4, 54mm...), vị trí kệ/tủ và hình ảnh thực tế.
2. **Đơn hàng hỗn hợp (Hàng hóa + Dịch vụ gia công) & Xử lý hàng hỏng:** Một đơn có thể gồm công gia công (không trừ kho) và phụ tùng thay thế (trừ kho, tính giá vốn); theo dõi tiến độ `Mới nhận -> Đang gia công -> Đã xong -> Đã giao`; hỗ trợ phiếu xuất hủy / bù hàng hỏng phôi (`ScrapRecords`).
3. **Chính sách giá, Công nợ B2B & Thu tiền gộp:** Tách bảng giá Thợ mối (`MechanicPrice`) và Khách lẻ (`RetailPrice`); ghi nợ theo phiếu; thu công nợ gộp nhiều phiếu theo nguyên tắc **FIFO** (phiếu cũ trừ trước) hoặc chỉ định; xuất PDF gửi Zalo.
4. **Thẻ kho, Giá vốn, Chi phí & Lương thợ:** Ghi nhận biến động Nhập – Xuất – Tồn qua `InventoryTransactions` (Bình quân gia quyền hoặc FIFO), theo dõi chi phí điện 3 pha, nước, vật tư tiêu hao và tính lương cứng + hoa hồng khoán gia công.

## 3. Công nghệ sử dụng (Tech Stack)
| Thành phần | Công nghệ | Ghi chú |
| :--- | :--- | :--- |
| **Backend** | .NET 10 Web API | Clean Architecture + Modular Monolith |
| **Frontend** | React + TypeScript + Vite + Tailwind CSS | Hiện có bản Demo HTML/JS/Tailwind trong `FE/` |
| **Database** | PostgreSQL 16 | 1 DB `workshop_db`, 2 schemas `catalog` & `order` |
| **PDF Engine** | `QuestPDF` | Phiếu tính tiền A4/A5, in nhiệt 80mm, đối chiếu công nợ |
| **Image Processing** | `SixLabors.ImageSharp` + `Channel<T>` | Resize 800px, nén `.webp` tuần tự chống tràn RAM |
| **Excel Export** | `ClosedXML` | Xuất sổ sách TT88 (`S1, S2, S3, S5-HKD`) / TT133 |
| **Auth & Security** | `BCrypt.Net-Next` + JWT (15m) + Refresh Token | `SecurityStamp` thu hồi quyền tức thì |
| **Infra & Backup** | Docker Compose + Nginx + `rclone` (Cloudflare R2) | Tối ưu VPS 2GB RAM, backup DB 4h/lần |

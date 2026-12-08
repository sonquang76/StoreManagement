# 07 — HƯỚNG DẪN PHÁT TRIỂN & TRIỂN KHAI (DEVELOPMENT)

## 1. Chạy Frontend Demo hiện tại (`FE/`)
Phiên bản giao diện Demo sử dụng HTML + Tailwind CSS CDN + Vanilla JS tách module, không cần build step:
- Mở trực tiếp `FE/index.html` trên trình duyệt, hoặc dùng Live Server / static server:
  ```bash
  npx serve FE
  ```
- Có thể chuyển nhanh 3 vai trò Demo (`Admin` / `Thợ` / `Kế toán`) ngay trên thanh Header hoặc qua Modal Đăng nhập.
- Hỗ trợ phím tắt `Ctrl + K` (hoặc `Cmd + K`) để tìm kiếm nhanh mã đơn, tên xe, phụ tùng, vị trí kệ.

## 2. Môi trường Backend dự kiến (`BE/`)
- **SDK:** .NET 10 SDK
- **Database:** PostgreSQL 16 (`workshop_db` với 2 schema `catalog` và `order`)
- **Chạy hạ tầng bằng Docker Compose (VPS 2GB RAM / 30GB Disk):**
  - `postgres` (`postgres:16-alpine`, `mem_limit: 512m`)
  - `workshop-api` (.NET 10, `mem_limit: 700m`)
  - `nginx` (`nginx:alpine`, `mem_limit: 64m`, `client_max_body_size 5M`)

## 3. Biến môi trường cần thiết khi triển khai
- `DB_PASSWORD` — Mật khẩu PostgreSQL `workshop_db`
- `JWT_SECRET` — Chuỗi bí mật ký Access Token (tối thiểu 32 ký tự)

## 4. Thiết lập Backup tự động lên Cloudflare R2 (`rclone`)
1. **Cronjob Database (4 giờ/lần — `0 */4 * * *`):**
   ```bash
   pg_dump -Fc -U postgres workshop_db > /tmp/workshop_$(date +\%Y\%m\%d_\%H\%M).dump && rclone copy /tmp/workshop_*.dump r2:workshop-backups/db/
   ```
2. **Cronjob Thư mục ảnh (02:00 hàng đêm — `0 2 * * *`):**
   ```bash
   rclone sync /opt/workshop/uploads r2:workshop-backups/uploads
   ```

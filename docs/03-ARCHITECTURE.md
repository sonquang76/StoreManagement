# 03 — KIẾN TRÚC HỆ THỐNG & HẠ TẦNG (ARCHITECTURE)

## 1. Kiến trúc Modular Monolith (.NET 10 + PostgreSQL 16)

```text
                    [ Trình duyệt Web / Điện thoại ]
                                   │
                                   ▼
                        [ Nginx Reverse Proxy ] ──► Phục vụ React Static & Ảnh bảo vệ (/uploads)
                                   │
                                   ▼
                [ .NET 10 Modular Monolith Backend ]
                 ├── Module 1: Catalog & Inventory (Schema: catalog)
                 │        ▲
                 │        │ (In-Process Mediator & Shared ACID Transaction)
                 │        ▼
                 └── Module 2: Order, Auth & Accounting (Schema: order)
                                   │
                                   ▼
               [ PostgreSQL 16 (Database: workshop_db) ]
                 ├── Schema: catalog (Danh mục, Thẻ kho, Phiếu nhập, Xuất hủy)
                 └── Schema: order   (Người dùng, Đơn hàng, Công nợ, Kế toán)
```

### Đặc điểm thiết kế:
- Mã nguồn chia theo **Clean Architecture** thành 2 module độc lập (`Module.Catalog` và `Module.Order`) + `Shared.Kernel`.
- Giao tiếp nội bộ qua Interface & In-Process Mediator, dùng chung 1 `DbTransaction` của PostgreSQL khi chốt đơn / hủy đơn để đảm bảo **ACID 100%**.
- Tách biệt dữ liệu ở tầng PostgreSQL Schema (`catalog` và `order`), sẵn sàng tách thành Microservices nếu mở rộng nhiều chi nhánh.

## 2. Bảo mật & Kiểm soát tranh chấp
- **Chống âm kho (Race Condition):** Cập nhật nguyên tử trực tiếp bằng SQL (`UPDATE catalog.catalog_items SET stock_quantity = stock_quantity - @qty WHERE id = @id AND stock_quantity >= @qty`), kết hợp Optimistic Concurrency Token `xmin`.
- **Xác thực JWT ngắn hạn:** Access Token 15 phút + Refresh Token Rotation. Payload chứa `SecurityStamp` đối chiếu với `IMemoryCache` (TTL 2 phút, invalidate ngay khi Admin khóa/cập nhật user).
- **Bảo vệ `/uploads`:** Giới hạn upload tối đa `5MB` trên Nginx và Kestrel. Ảnh cục máy nhạy cảm lưu ở `/uploads/private/*`, phục vụ qua `X-Accel-Redirect` của Nginx sau khi .NET xác thực JWT.

## 3. Tối ưu Hạ tầng VPS (2GB RAM / 30GB Disk)

### 3.1. Hàng đợi nén ảnh tuần tự (Anti-OOM)
- Upload ảnh đẩy job vào `Channel<ImageCompressJob>` (1 worker xử lý tuần tự).
- `SixLabors.ImageSharp` resize chiều rộng tối đa `800px`, nén `.webp` (chất lượng 75%, ~50KB–80KB/ảnh), xóa file tạm $\rightarrow$ RAM xử lý ảnh không vượt quá `60MB`.

### 3.2. Phân bổ bộ nhớ Docker Compose (Tổng `1276MB`)
| Container | Image | `mem_limit` | Vai trò |
| :--- | :--- | :---: | :--- |
| `workshop_postgres` | `postgres:16-alpine` | `512m` | Lưu trữ `workshop_db` |
| `workshop_api` | `./src/Workshop.Api` | `700m` | .NET 10 Modular Monolith |
| `workshop_nginx` | `nginx:alpine` | `64m` | Reverse Proxy, Static FE, `/uploads` |

### 3.3. Chiến lược Sao lưu (`rclone` + Cloudflare R2)
- **Database (`0 */4 * * *`):** `pg_dump -Fc workshop_db` mỗi 4 giờ, lưu lên Cloudflare R2 (giữ 30 ngày gần nhất).
- **Thư mục ảnh (`0 2 * * *`):** `rclone sync /opt/workshop/uploads r2:workshop-backups/uploads` hàng đêm lúc 02:00.

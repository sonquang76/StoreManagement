# 08 — QUYẾT ĐỊNH KIẾN TRÚC (ARCHITECTURE DECISIONS — ADR)

## ADR-01: Chọn Modular Monolith (.NET 10) thay vì Microservices phân tán
- **Bối cảnh:** Hệ thống cần chạy trên VPS cấu hình tiết kiệm (2GB–4GB RAM) và đòi hỏi tính toàn vẹn tuyệt đối khi chốt đơn (tạo đơn + trừ kho + ghi thẻ kho + ghi công nợ).
- **Quyết định:** Dùng 1 tiến trình .NET 10 Modular Monolith (`Module.Catalog` + `Module.Order`) dùng chung `DbTransaction` của PostgreSQL.
- **Hệ quả:**
  - Đảm bảo **ACID Transaction 100%**, tự động Rollback nếu bất kỳ bước nào lỗi.
  - Tiết kiệm **~450MB RAM** so với chạy 2 container API độc lập.
  - Vẫn giữ ranh giới module sạch để tách thành Microservices khi mở rộng nhiều chi nhánh.

## ADR-02: Tách 2 PostgreSQL Schema (`catalog` & `order`) trong 1 Database
- **Quyết định:** Lưu trữ trong cùng `workshop_db` nhưng tách schema `catalog` và `order`.
- **Lý do:** Giữ tách biệt quyền sở hữu bảng giữa 2 module mà vẫn cho phép dùng chung transaction nội bộ.

## ADR-03: Chống âm kho bằng SQL Atomic Update + `xmin`
- **Quyết định:** Thực thi `UPDATE catalog.catalog_items SET stock_quantity = stock_quantity - @qty WHERE id = @id AND stock_quantity >= @qty` trực tiếp dưới PostgreSQL kết hợp cột hệ thống `xmin` làm Optimistic Concurrency Token.
- **Lý do:** Triệt tiêu Race Condition khi 2 nhân viên chốt món phụ tùng cuối cùng tại cùng thời điểm.

## ADR-04: Hàng đợi nén ảnh tuần tự `Channel<ImageCompressJob>`
- **Quyết định:** Lưu tạm file upload (max 5MB), đẩy vào `Channel<ImageCompressJob>` để 1 worker duy nhất dùng `SixLabors.ImageSharp` resize về max `800px` và nén `.webp` (chất lượng 75%).
- **Lý do:** Khống chế trần RAM xử lý ảnh dưới `60MB`, chống tràn RAM (OOM Kill) trên VPS 2GB khi nhiều thợ upload ảnh chụp 12MP–48MP cùng lúc.

## ADR-05: JWT 15 phút + `SecurityStamp` + `IMemoryCache`
- **Quyết định:** Kết hợp Access Token ngắn hạn (15p), Refresh Token Rotation và `SecurityStamp` cache 2 phút.
- **Lý do:** Thu hồi quyền truy cập gần như tức thì khi Admin khóa tài khoản nhân viên nghỉ việc.

## ADR-06: Hủy mềm (Soft-Cancel) & Khóa sổ kỳ kế toán
- **Quyết định:** Cấm Hard-Delete chứng từ đã chốt; chỉ cho phép Hủy mềm trong kỳ mở và chuyển Read-Only khi đã Khóa sổ kỳ (`AccountingPeriods`).
- **Lý do:** Đảm bảo tính trung thực, truy vết lịch sử của Thẻ kho (`S2-HKD`) và sổ sách thuế TT88/TT133.

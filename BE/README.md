# Backend — Xưởng 360 (.NET 10 Modular Monolith)

Thư mục này dành cho mã nguồn Backend (.NET 10 Web API + PostgreSQL 16) theo kiến trúc **Modular Monolith**.

> **Trạng thái:** Chưa khởi tạo code (đang chờ chốt checklist nghiệp vụ trong `docs/09-TODO.md`).

## Cấu trúc dự kiến
- `src/Workshop.Api/` — Host API, Middleware (JWT + SecurityStamp), Background Worker (`ImageCompressJob`)
- `src/Modules/Catalog/` — Module Quản lý Phụ tùng, Nhập kho, Thẻ kho (`S2-HKD`), Xuất hủy phôi (`schema: catalog`)
- `src/Modules/Order/` — Module Đơn hàng hỗn hợp, Công nợ B2B (FIFO), Thuế TT40, Sổ sách TT88, Nhân sự & Lương (`schema: order`)
- `src/Shared/Kernel/` — Shared interfaces, In-Process Mediator, ACID Transaction abstractions

Chi tiết xem tại [docs/03-ARCHITECTURE.md](../docs/03-ARCHITECTURE.md) và [docs/04-DATABASE.md](../docs/04-DATABASE.md).

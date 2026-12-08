# 12 — KIẾN TRÚC TÁCH MICROSERVICES TRONG TƯƠNG LAI (MICROSERVICES ARCHITECTURE)

Hiện tại hệ thống sử dụng **Modular Monolith** để tối ưu RAM (`1276MB` trên VPS 2GB) và đảm bảo ACID Transaction trực tiếp. Khi lưu lượng truy cập hoặc số chi nhánh tăng cao, mã nguồn đã được thiết kế sẵn ranh giới để tách thành 2 Microservices độc lập mà **không cần viết lại nghiệp vụ**:

## 1. Bản đồ tách Service từ Modular Monolith
| Module hiện tại | Microservice tương lai | Database độc lập |
| :--- | :--- | :--- |
| `Module.Catalog` (`schema: catalog`) | **Catalog & Inventory Service** | `catalog_db` (PostgreSQL) |
| `Module.Order` (`schema: order`) | **Order, Debt & Accounting Service** | `order_db` (PostgreSQL) |
| `Workshop.Api` (Auth, Gateway) | **API Gateway (YARP / Nginx)** + **Auth Service** | `auth_db` |

## 2. Thay đổi cơ chế giao tiếp khi tách Service
1. **Thay In-Process Mediator bằng Event-Driven / Saga Pattern:**
   - Khi chốt đơn ở `Order Service`, thay vì dùng chung `DbTransaction` với `Catalog Service`, áp dụng **Saga Pattern (Orchestration hoặc Choreography)** qua Message Broker (RabbitMQ / MassTransit + Outbox Pattern).
   - Luồng chốt đơn: `Order Service` tạo đơn trạng thái `PendingStock` $\rightarrow$ gửi lệnh `ReserveStockCommand` sang `Catalog Service` $\rightarrow$ nếu trừ kho thành công thì chuyển đơn sang `Confirmed`, nếu hết hàng thì bù trừ hủy đơn (`Compensating Transaction`).
2. **File & Media Service:**
   - Tách `Channel<ImageCompressJob>` thành worker service riêng đẩy trực tiếp ảnh `.webp` lên Cloudflare R2 / S3-compatible storage thay vì lưu trên local disk của VPS.
3. **Observability:**
   - Bổ sung OpenTelemetry + Distributed Tracing để theo dõi giao dịch xuyên suốt giữa Gateway, `Order Service` và `Catalog Service`.

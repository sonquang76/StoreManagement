# AGENTS.md — Quy Tắc Vận Hành & Chuẩn Kỹ Thuật Dự Án XƯỞNG 360

Tài liệu này là **luật bắt buộc** cho mọi AI Agent làm việc trên repository `StoreManager` (Hệ thống Quản lý Tiệm Phụ Tùng & Gia Công Cơ Khí Xe Máy **Xưởng 360**).

---

## 1. Quy Tắc Bắt Buộc: Đọc `docs/` Trước Khi Làm Việc

Trước khi thiết kế, viết code, sửa logic nghiệp vụ hoặc thay đổi giao diện, Agent **PHẢI đọc các tài liệu liên quan** trong `docs/` để đảm bảo 100% đồng bộ với thiết kế gốc:

| Tài liệu | Khi nào bắt buộc phải đọc |
| :--- | :--- |
| [docs/00-PROJECT-OVERVIEW.md](docs/00-PROJECT-OVERVIEW.md) | Bắt đầu session mới, hiểu phạm vi & Tech Stack tổng thể |
| [docs/01-REQUIREMENTS.md](docs/01-REQUIREMENTS.md) | Làm tính năng mới, kiểm tra phân quyền 3 vai trò (`Admin`, `Staff`, `Accountant`) |
| [docs/02-BUSINESS-RULES.md](docs/02-BUSINESS-RULES.md) | **Mọi tác vụ liên quan đến đơn hàng, thuế, kho, công nợ, hủy đơn, khóa sổ** |
| [docs/03-ARCHITECTURE.md](docs/03-ARCHITECTURE.md) | Dựng Backend `.NET 10 Modular Monolith`, Nginx, nén ảnh, Docker VPS 2GB RAM |
| [docs/04-DATABASE.md](docs/04-DATABASE.md) | Thiết kế/sửa bảng PostgreSQL (`catalog` & `order` schemas), migration |
| [docs/05-API.md](docs/05-API.md) | Viết endpoint BE hoặc tích hợp API ở FE |
| [docs/06-CODING-STANDARDS.md](docs/06-CODING-STANDARDS.md) | Viết code BE/FE, đặt tên, kiểu dữ liệu tài chính (`decimal`) |
| [docs/07-DEVELOPMENT.md](docs/07-DEVELOPMENT.md) | Chạy local, Docker Compose, cấu hình backup R2 |
| [docs/08-DECISIONS.md](docs/08-DECISIONS.md) | Trước khi đề xuất thay đổi kiến trúc (ADR) |
| [docs/09-TODO.md](docs/09-TODO.md) | Kiểm tra tiến độ 4 giai đoạn & checklist 5 điểm nghiệp vụ |
| [docs/10-DESIGN.md](docs/10-DESIGN.md) | Sửa hoặc tạo mới màn hình/component UI (`FE/`) |
| [docs/11-ENTERPRISE-ROADMAP.md](docs/11-ENTERPRISE-ROADMAP.md) | Khi mở rộng đa chi nhánh, HĐĐT trực tiếp, Zalo OA/VietQR |
| [docs/12-MICROSERVICES-ARCHITECTURE.md](docs/12-MICROSERVICES-ARCHITECTURE.md) | Khi tách `Module.Catalog` và `Module.Order` thành Microservices |
| [docs/13-BACKEND-ROADMAP.md](docs/13-BACKEND-ROADMAP.md) | **Khi bắt đầu code Backend — lộ trình từ tính năng cốt lõi (Core) đến tính năng rìa** |

---

## 2. Các Business Rules Bất Biến (Không Được Phép Vi Phạm)

1. **Tách bạch thuế suất Thông tư 40/2021/TT-BTC:**
   - `Goods_1_5`: Bán phụ tùng thuần túy ($1.5\%$).
   - `Service_WithMaterial_4_5`: Gia công bao thầu vật tư ($4.5\%$).
   - `Service_NoMaterial_7`: Công gia công cơ khí thuần túy ($7.0\%$).
   - Đơn hỗn hợp phải hỗ trợ 2 chế độ: **Tách riêng (`SPLIT`: $1.5\% + 7\%$)** hoặc **Gộp bao thầu (`BUNDLE`: $4.5\%$)**, lưu cứng `TaxGroup` vào `OrderDetails` lúc chốt đơn.
2. **Bảo mật DTO theo RBAC:**
   - Vai trò `Staff` (Thợ máy & Bán hàng) **tuyệt đối không được thấy** `CostPrice`, `CostPriceSnapshot`, `UnitCost` (Giá vốn), tiền lãi gộp, hay báo cáo thuế. Phải lọc từ tầng API DTO ở BE (và giữ helper lọc ở FE).
3. **Toàn vẹn kho & ACID Transaction:**
   - Chốt đơn / Hủy đơn ở `Module.Order` và Trừ / Hoàn kho + Ghi Thẻ kho (`InventoryTransactions`) ở `Module.Catalog` phải dùng chung một `DbTransaction` PostgreSQL.
   - Chống âm kho bằng **SQL Atomic Update** (`stock_quantity >= @qty`) kết hợp Optimistic Concurrency `xmin`.
   - Chống tạo trùng đơn bằng `IdempotencyKey`.
4. **Cấm Hard-Delete & Tuân thủ Khóa sổ kỳ:**
   - Nghiêm cấm xóa cứng đơn hàng hoặc phiếu nhập đã chốt. Chỉ cho phép **Hủy mềm (`IsCancelled = true`)** bởi `Admin` khi kỳ kế toán đang mở (`IsClosed = false`), tự động hoàn kho (`SaleReturn`) và giảm nợ.
   - Khi kỳ kế toán đã khóa (`IsClosed = true`), mọi chứng từ thuộc kỳ đó ở chế độ chỉ đọc (Read-Only).
5. **Công nợ B2B & Xuất hủy phôi:**
   - Thu công nợ gộp B2B (`DebtPayments`) phân bổ theo nguyên tắc **FIFO** (đơn cũ trừ trước) hoặc chỉ định cụ thể, lưu vào `DebtPaymentAllocations`.
   - Hỏng phôi khi gia công (`ScrapRecords`): Thợ tạo đề xuất (trừ kho `ScrapInternal`), Admin duyệt tổn thất.
6. **Phiếu tính tiền nội bộ (NĐ 123/2020/NĐ-CP):**
   - Phiếu xuất gửi Zalo/in A5 phải ghi rõ là **PHIẾU GIAO NHẬN / PHIẾU TÍNH TIỀN** nội bộ, không phải hóa đơn GTGT.
7. **Tối ưu VPS 2GB RAM:**
   - Nén ảnh upload (max 5MB) qua hàng đợi tuần tự `Channel<ImageCompressJob>` bằng `SixLabors.ImageSharp` ($\le 800\text{px}$, `.webp`), giới hạn RAM xử lý ảnh $\le 60\text{MB}$.

---

## 3. Nguyên Tắc Thiết Kế Giao Diện (`FE/`)

- **Information Architecture (Không lặp lại dữ liệu giữa các màn hình):**
  - **Dashboard:** Chỉ giữ 4 KPI tổng hợp + biểu đồ xu hướng / tỷ trọng + khối "Cần xử lý ngay" điều hướng sang trang chuyên biệt (không lặp bảng đơn hàng hay danh sách tồn kho).
  - **Đơn hàng (`OrdersPage`):** Tập trung giao dịch, thanh toán, trạng thái gia công (chỉ đọc), gửi phiếu Zalo A5, hủy mềm.
  - **Tiến độ gia công (`ProgressPage`):** Tối giản cho thợ đứng máy — chỉ hiện Mã đơn, Khách/Tiệm, Hạng mục gia công, Thợ phụ trách, Giờ nhận và Nút chuyển trạng thái lớn (`min-h-[48px]`). Không hiện tiền bạc, công nợ hay tồn kho.
  - **Phụ tùng & Kho (`CatalogPage`):** Tra cứu kỹ thuật (Ảnh, SKU, Dòng xe/Đời xe/Cos, Vị trí kệ, Tồn kho, Giá bán — ẩn Giá vốn với `Staff`), Thẻ kho `S2-HKD` và Xuất hủy phôi.
  - **Công nợ (`debt`):** Chỉ hiện khách còn dư nợ (`TotalDebt > 0`), số ngày quá hạn và lập phiếu thu FIFO.
  - **Kế toán & Thuế (`reports`):** Chỉ hiện bảng phân nhóm TT40 ($1.5\%$, $4.5\%$, $7\%$), 4 nút xuất sổ TT88 (`S1, S2, S3, S5-HKD`) và nút Khóa sổ kỳ.
- **Bảng màu tối giản (Thổ & Hỏa dịu mắt):**
  - Sidebar nâu đất trầm `#2C221E`, nền `#FAF8F5`, thẻ trắng `#FFFFFF` viền `#EAE3DA`, điểm nhấn cam đất trầm `#B85D38`, chữ số dùng `tabular-nums`.

---

## 4. Bộ Skills Chuyên Biệt Cho Dự Án

Kho skills gốc đặt tại: `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\`

Khi thực hiện prompt thuộc lĩnh vực nào, Agent **PHẢI đọc file `SKILL.md` tương ứng** trước khi code:

### A. Frontend (React + TypeScript + Tailwind CSS + UI/UX)
- **React Best Practices:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\react-best-practices\SKILL.md`
- **React Patterns:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\react-patterns\SKILL.md`
- **TypeScript Expert:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\typescript-expert\SKILL.md`
- **Tailwind Patterns:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\tailwind-patterns\SKILL.md`
- **Frontend API Integration:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\frontend-api-integration-patterns\SKILL.md`
- **UI/UX Pro Max:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\ui-ux-pro-max\SKILL.md`

### B. Backend (.NET 10 Modular Monolith + C# + API + Bảo mật)
- **Dotnet Architect:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\dotnet-architect\SKILL.md`
- **Dotnet Backend Patterns:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\dotnet-backend-patterns\SKILL.md`
- **C# Pro:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\csharp-pro\SKILL.md`
- **API Design Principles:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\api-design-principles\SKILL.md`
- **API Security Best Practices:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\api-security-best-practices\SKILL.md`

### C. Database (PostgreSQL 16 + Migrations)
- **PostgreSQL Best Practices:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\postgres-best-practices\SKILL.md`
- **SQL Migrations:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\database-migrations-sql-migrations\SKILL.md`

### D. Kiến trúc, Clean Code & Hạ tầng
- **Architecture Patterns:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\architecture-patterns\SKILL.md`
- **Clean Code:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\clean-code\SKILL.md`
- **Docker Compose:** `D:\CLASS\agentic-awesome-skills-main\agentic-awesome-skills-main\skills\docker-compose\SKILL.md`

---

## 5. Quy Trình Kiểm Tra Sau Mỗi Thay Đổi

1. **Frontend (`FE/`):** Chạy `npm run build` (`tsc && vite build`) để đảm bảo 0 lỗi TypeScript, 0 dead code và bundle thành công.
2. **Backend (`BE/` — khi đã có code):** Chạy `dotnet build` và `dotnet test` (kiểm tra ACID transaction, SQL atomic stock update, DTO ẩn `CostPrice` cho `Staff`).
3. **Đồng bộ tài liệu:** Nếu có thay đổi về Business Rules, Database Schema, API Contract hoặc Design System, cập nhật lại file tương ứng trong `docs/`.
4. **Cập nhật Cây Kiến Trúc & Call Tree:** Mỗi khi thêm/sửa class, endpoint, DTO, DbContext hoặc thay đổi luồng gọi giữa các module trong `BE/`, **bắt buộc phải cập nhật lại** [docs/15-ARCHITECTURE-CALL-TREE.md](docs/15-ARCHITECTURE-CALL-TREE.md), [docs/14-BACKEND-MENTOR-GUIDE.md](docs/14-BACKEND-MENTOR-GUIDE.md) và interactive Architecture Canvas (nếu đang mở) để cây kiến trúc luôn phản ánh đúng code thực tế.

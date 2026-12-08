# 01 — USE CASE DIAGRAM (SƠ ĐỒ CA SỬ DỤNG) — HỆ THỐNG XƯỞNG 360

Tài liệu mô tả toàn bộ ca sử dụng (Use Cases) của hệ thống quản lý tiệm phụ tùng & gia công cơ khí xe máy **Xưởng 360**, đồng bộ với [01-REQUIREMENTS.md](../01-REQUIREMENTS.md) và [02-BUSINESS-RULES.md](../02-BUSINESS-RULES.md).

---

## 1. Danh sách Tác nhân (Actors)

| Tác nhân | Vai trò (`UserRole`) | Mô tả & Phạm vi quyền hạn |
| :--- | :---: | :--- |
| **Chủ tiệm / Quản trị** | `Admin` | Toàn quyền vận hành, quản lý danh mục/giá vốn, duyệt nhập kho, duyệt xuất hủy phôi, hủy mềm đơn hàng, khóa sổ kỳ, quản trị nhân sự & cấu hình hệ thống. |
| **Thợ máy & Bán hàng** | `Staff` | Tiếp nhận & tạo đơn hàng hỗn hợp, cập nhật tiến độ gia công tại máy, tra cứu phụ tùng theo xe/Cos/vị trí kệ, tạo phiếu nhập nháp (`Draft`), gửi đề xuất báo hỏng phôi (`Scrap`). **Bị ẩn hoàn toàn giá vốn (`CostPrice`), lãi gộp & sổ kế toán.** |
| **Kế toán tổng hợp** | `Accountant` | Xem báo cáo thuế TT40 ($1.5\%$, $4.5\%$, $7\%$), đối chiếu Thẻ kho (`S2-HKD`) & giá vốn, lập phiếu thu công nợ gộp FIFO, nhập chi phí SXKD, quản lý bảng lương, xuất sổ sách Excel TT88/TT133 và khóa sổ kỳ kế toán. |
| **Khách hàng / Thợ mối** | *(External)* | Tác nhân ngoài nhận **Phiếu Giao Nhận / Phiếu Tính Tiền** (PDF A4/A5/80mm qua Zalo) và **Bảng đối chiếu công nợ tháng**. |

---

## 2. Sơ đồ Use Case Tổng thể (Mermaid)

```mermaid
flowchart LR
    %% Actors
    Admin(["👤 Admin\n(Chủ tiệm)"])
    Staff(["👤 Staff\n(Thợ máy & Bán hàng)"])
    Acc(["👤 Accountant\n(Kế toán tổng hợp)"])
    Cust(["👤 Khách hàng /\nThợ mối B2B"])

    subgraph SYS["HỆ THỐNG QUẢN LÝ XƯỞNG 360"]
        direction TB

        subgraph AUTH["1. Xác thực & Phân quyền (Auth & RBAC)"]
            UC01(("UC01: Đăng nhập /\nĐổi Refresh Token / Đăng xuất"))
            UC02(("UC02: Quản lý tài khoản &\nKhóa/Mở User (SecurityStamp)"))
        end

        subgraph CAT["2. Danh mục, Kho & Vật tư (Module.Catalog)"]
            UC03(("UC03: Tra cứu phụ tùng\nđa thuộc tính & vị trí kệ"))
            UC04(("UC04: CRUD Danh mục,\nDòng xe & Phụ tùng"))
            UC05(("UC05: Lập phiếu nhập nháp\n(Draft StockImport)"))
            UC06(("UC06: Duyệt hoàn tất / Hủy\nphiếu nhập kho"))
            UC07(("UC07: Đề xuất báo hỏng phôi\n(ScrapInternal)"))
            UC08(("UC08: Duyệt tổn thất\nphiếu xuất hủy phôi"))
            UC09(("UC09: Tra cứu Thẻ kho\n(S2-HKD) & Giá vốn"))
        end

        subgraph ORD["3. Bán hàng & Tiến độ Gia công (Module.Order)"]
            UC10(("UC10: Tạo đơn hàng hỗn hợp\n(SPLIT 1.5%+7% / BUNDLE 4.5%)"))
            UC11(("UC11: Cập nhật tiến độ gia công\n(Received -> Delivered)"))
            UC12(("UC12: Xuất PDF Phiếu Giao Nhận\n/ Tính tiền nội bộ (NĐ 123)"))
            UC13(("UC13: Hủy mềm đơn hàng &\nTự động hoàn kho (SaleReturn)"))
        end

        subgraph DEBT["4. Công nợ B2B"]
            UC14(("UC14: Quản lý khách hàng &\nTheo dõi dư nợ quá hạn"))
            UC15(("UC15: Lập phiếu thu công nợ gộp\n(Phân bổ FIFO / Chỉ định)"))
            UC16(("UC16: Xuất Bảng đối chiếu\ncông nợ tháng (PDF)"))
        end

        subgraph ACC["5. Kế toán, Thuế, Chi phí & Lương"]
            UC17(("UC17: Xem Dashboard KPI,\nLãi gộp & Biểu đồ doanh thu"))
            UC18(("UC18: Quản lý Chi phí SXKD\n(S3-HKD) & Bảng lương (S5-HKD)"))
            UC19(("UC19: Xuất Excel thuế TT40 &\nBộ sổ TT88 / TT133"))
            UC20(("UC20: Khóa sổ kỳ kế toán\n(Read-Only AccountingPeriod)"))
        end
    end

    %% Auth
    Admin --> UC01
    Staff --> UC01
    Acc --> UC01
    Admin --> UC02

    %% Catalog & Inventory
    Admin --> UC03
    Staff --> UC03
    Acc --> UC03
    Admin --> UC04
    Admin --> UC05
    Staff --> UC05
    Admin --> UC06
    Staff --> UC07
    Admin --> UC07
    Admin --> UC08
    Admin --> UC09
    Acc --> UC09

    %% Order & Progress
    Admin --> UC10
    Staff --> UC10
    Admin --> UC11
    Staff --> UC11
    Admin --> UC12
    Staff --> UC12
    UC12 -.->|"Gửi PDF qua Zalo / In"| Cust
    Admin --> UC13

    %% Debt
    Admin --> UC14
    Acc --> UC14
    Admin --> UC15
    Acc --> UC15
    Admin --> UC16
    Acc --> UC16
    UC16 -.->|"Gửi PDF đối chiếu"| Cust

    %% Accounting & Reports
    Admin --> UC17
    Acc --> UC17
    Admin --> UC18
    Acc --> UC18
    Admin --> UC19
    Acc --> UC19
    Admin --> UC20
    Acc --> UC20
```

---

## 3. Ma trận Phân quyền & Trạng thái Triển khai Use Case

| Mã UC | Tên Use Case | `Admin` | `Staff` | `Accountant` | Ràng buộc nghiệp vụ chính | Trạng thái BE |
| :---: | :--- | :---: | :---: | :---: | :--- | :---: |
| **UC01** | Đăng nhập / Refresh / Đăng xuất | ✅ | ✅ | ✅ | JWT 15 phút + Refresh Token Rotation | Đã làm |
| **UC02** | Khóa / Mở tài khoản User | ✅ | ❌ | ❌ | Đổi `SecurityStamp` + xóa cache tức thì | Đã làm |
| **UC03** | Tra cứu phụ tùng đa thuộc tính | ✅ | ✅* | ✅ | *`Staff` nhận `StaffCatalogItemDto` (ẩn `CostPrice`) | Đã làm |
| **UC04** | CRUD Danh mục, Dòng xe, Phụ tùng | ✅ | ❌ | ❌ | Tồn kho khởi tạo `= 0`, chỉ tăng qua Nhập kho | Đã làm |
| **UC05** | Lập phiếu nhập kho nháp (`Draft`) | ✅ | ✅ | ❌ | Chỉ nhập `ItemType.Product`, không nhập dịch vụ | Đã làm |
| **UC06** | Duyệt hoàn tất / Hủy phiếu nhập | ✅ | ❌ | ❌ | Cộng tồn + Giá vốn bình quân + Ghi Thẻ kho (ACID) | Đã làm |
| **UC07** | Đề xuất báo hỏng phôi (`Scrap`) | ✅ | ✅ | ❌ | Trừ kho ngay (`ScrapInternal`) để khớp tồn thực tế | Kế hoạch (GĐ 4) |
| **UC08** | Duyệt tổn thất xuất hủy phôi | ✅ | ❌ | ❌ | Ghi nhận `TotalCostLoss` vào báo cáo tổn thất | Kế hoạch (GĐ 4) |
| **UC09** | Tra cứu Thẻ kho (`S2-HKD`) | ✅ | ❌ | ✅ | `Staff` bị chặn `403 Forbidden` | Đã làm |
| **UC10** | Tạo đơn hàng hỗn hợp | ✅ | ✅ | ❌ | `IdempotencyKey` + SQL Atomic Update + `SPLIT`/`BUNDLE` | Kế hoạch (GĐ 2) |
| **UC11** | Cập nhật tiến độ gia công | ✅ | ✅ | ❌ | `Received -> Processing -> Completed -> Delivered` | Kế hoạch (GĐ 2) |
| **UC12** | Xuất PDF Phiếu Tính Tiền nội bộ | ✅ | ✅ | ❌ | Ghi rõ không phải hóa đơn GTGT (NĐ 123) | Kế hoạch (GĐ 4) |
| **UC13** | Hủy mềm đơn hàng + Hoàn kho | ✅ | ❌ | ❌ | Chỉ khi `AccountingPeriod.IsClosed = false`, ghi `SaleReturn` | Kế hoạch (GĐ 2) |
| **UC14** | Theo dõi khách hàng & công nợ | ✅ | ❌ | ✅ | Cảnh báo khách quá hạn > 30 ngày | Kế hoạch (GĐ 3) |
| **UC15** | Thu công nợ gộp B2B (FIFO) | ✅ | ❌ | ✅ | Tự động phân bổ gạch nợ đơn cũ nhất trước | Kế hoạch (GĐ 3) |
| **UC16** | Xuất Bảng đối chiếu công nợ | ✅ | ❌ | ✅ | PDF đối chiếu theo tháng gửi tiệm thợ mối | Kế hoạch (GĐ 4) |
| **UC17** | Dashboard điều hành & Thuế | ✅ | *(Bàn việc)* | ✅ | `Admin` xem Lãi gộp; `Accountant` xem Thuế TT40 | FE Demo |
| **UC18** | Chi phí SXKD & Bảng lương thợ | ✅ | ❌ | ✅ | Lương cứng + Hoa hồng khoán gia công | Kế hoạch (GĐ 4) |
| **UC19** | Xuất Excel TT40 & Sổ TT88/TT133 | ✅ | ❌ | ✅ | `S1-HKD`, `S2-HKD`, `S3-HKD`, `S5-HKD` (`ClosedXML`) | Kế hoạch (GĐ 4) |
| **UC20** | Khóa sổ kỳ kế toán | ✅ | ❌ | ✅ | Khóa tháng/năm → mọi chứng từ kỳ đó thành Read-Only | Kế hoạch (GĐ 3) |

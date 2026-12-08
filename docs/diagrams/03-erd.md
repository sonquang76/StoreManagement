# 03 — ENTITY-RELATIONSHIP DIAGRAM (ERD — SƠ ĐỒ THỰC THỂ LIÊN KẾT)

Database: **PostgreSQL 16** (`StoreManager` / `workshop_db`), tách thành 2 schema độc lập:
- **Schema `catalog` (9 bảng):** Danh mục, dòng xe tương thích, phụ tùng/dịch vụ, phiếu nhập kho, thẻ kho bất biến (`S2-HKD`) và phiếu xuất hủy phôi.
- **Schema `order` (10 bảng):** Người dùng, Refresh Token, khách hàng, đơn hàng hỗn hợp, chi tiết đơn hàng, thu công nợ gộp FIFO, chi phí SXKD, bảng lương và khóa sổ kỳ kế toán.

> **Lưu ý kiến trúc Modular Monolith:** Các liên kết giữa 2 schema (`catalog` ↔ `order`, ví dụ `OrderDetails.CatalogItemId`, `InventoryTransactions.CreatedByUserId`, `ScrapRecords.OrderId`) là **liên kết logic qua `Guid`** (không ràng buộc Foreign Key vật lý xuyên schema) để sẵn sàng tách Microservices, nhưng vẫn đảm bảo toàn vẹn **ACID** nhờ dùng chung `DbTransaction` (`IUnitOfWork`).

---

## 1. ERD Schema `catalog` (Danh mục, Kho & Vật tư)

```mermaid
erDiagram
    Categories ||--o{ CatalogItems : "chứa"
    CatalogItems ||--o{ ItemCompatibilities : "tương thích"
    VehicleModels ||--o{ ItemCompatibilities : "áp dụng cho"
    StockImports ||--o{ StockImportDetails : "gồm chi tiết"
    CatalogItems ||--o{ StockImportDetails : "được nhập"
    CatalogItems ||--o{ InventoryTransactions : "ghi nhận thẻ kho"
    ScrapRecords ||--o{ ScrapRecordDetails : "gồm chi tiết"
    CatalogItems ||--o{ ScrapRecordDetails : "bị xuất hủy"

    Categories {
        uuid Id PK
        varchar Name
        varchar Type "Product | Service"
    }

    VehicleModels {
        uuid Id PK
        varchar Brand
        varchar ModelName
        varchar YearRange
    }

    CatalogItems {
        uuid Id PK
        varchar Sku UK
        varchar Name
        uuid CategoryId FK
        varchar ItemType "Product | Service"
        varchar DefaultTaxGroup "Goods_1_5 | Service_WithMaterial_4_5 | Service_NoMaterial_7"
        varchar Specification "Cos 0-4, mm..."
        varchar SupplierBrand
        varchar ShelfLocation
        numeric CostPrice "Ẩn với Staff"
        numeric MechanicPrice
        numeric RetailPrice
        int StockQuantity
        int MinStockAlert
        varchar ImageUrl
        boolean IsActive
        uint xmin "Optimistic Concurrency"
    }

    ItemCompatibilities {
        uuid CatalogItemId PK,FK
        uuid VehicleModelId PK,FK
    }

    StockImports {
        uuid Id PK
        varchar ImportCode UK
        varchar SupplierName
        varchar InvoiceNumber
        timestamptz InvoiceDate
        timestamptz ImportDate
        numeric TotalAmount
        varchar Status "Draft | Completed | Cancelled"
        text Note
        uuid CreatedByUserId "Ref -> order.AppUsers"
    }

    StockImportDetails {
        uuid Id PK
        uuid StockImportId FK
        uuid CatalogItemId FK
        int Quantity
        int RemainingQuantity "Phục vụ FIFO"
        numeric UnitImportPrice
    }

    InventoryTransactions {
        uuid Id PK
        uuid CatalogItemId FK
        timestamptz TransactionDate
        varchar TransactionType "Import | Sale | SaleReturn | ScrapInternal | StockTakeAdjustment"
        uuid ReferenceId
        varchar ReferenceCode
        int QuantityChange
        int BalanceAfter
        numeric UnitCost
        text Note
        uuid CreatedByUserId "Ref -> order.AppUsers"
    }

    ScrapRecords {
        uuid Id PK
        varchar ScrapCode UK
        timestamptz ScrapDate
        uuid OrderId "Nullable, Ref -> order.Orders"
        uuid ResponsibleMechanicId "Ref -> order.AppUsers"
        text Reason
        numeric TotalCostLoss
        uuid ApprovedByUserId "Nullable, Ref -> order.AppUsers"
    }

    ScrapRecordDetails {
        uuid Id PK
        uuid ScrapRecordId FK
        uuid CatalogItemId FK
        int Quantity
        numeric UnitCost
    }
```

---

## 2. ERD Schema `order` (Xác thực, Đơn hàng, Công nợ & Kế toán)

```mermaid
erDiagram
    AppUsers ||--o{ RefreshTokens : "sở hữu"
    AppUsers ||--o{ Orders : "tạo đơn / gia công"
    AppUsers ||--o{ DebtPayments : "lập phiếu thu"
    AppUsers ||--o{ Expenses : "ghi chi phí"
    AppUsers ||--o{ PayrollRecords : "nhận lương"
    AppUsers ||--o{ AccountingPeriods : "khóa sổ"
    Customers ||--o{ Orders : "đặt hàng"
    Customers ||--o{ DebtPayments : "thanh toán nợ"
    Orders ||--o{ OrderDetails : "gồm chi tiết"
    Orders ||--o{ DebtPaymentAllocations : "được gạch nợ"
    DebtPayments ||--o{ DebtPaymentAllocations : "phân bổ FIFO"

    AppUsers {
        uuid Id PK
        varchar Username UK
        varchar PasswordHash
        varchar FullName
        varchar Phone
        varchar Role "Admin | Staff | Accountant"
        numeric BaseSalary
        varchar SalaryType "Monthly | Daily"
        boolean IsActive
        varchar SecurityStamp
    }

    RefreshTokens {
        uuid Id PK
        uuid UserId FK
        varchar TokenHash UK
        timestamptz ExpiresAt
        timestamptz CreatedAt
        timestamptz RevokedAt
        varchar ReplacedByTokenHash
    }

    Customers {
        uuid Id PK
        varchar Name
        varchar Phone
        varchar Address
        varchar CustomerType "Mechanic | Retail"
        numeric TotalDebt
    }

    Orders {
        uuid Id PK
        varchar OrderCode UK
        varchar IdempotencyKey UK
        uuid CustomerId FK
        uuid CreatedByUserId FK
        uuid AssignedMechanicId FK
        timestamptz OrderDate
        varchar WorkStatus "Received | Processing | Completed | Delivered"
        varchar PaymentStatus "Unpaid | Partial | Paid"
        numeric TotalAmount
        numeric PaidAmount
        numeric DebtAmount
        text Note
        boolean IsCancelled
        text CancelReason
        timestamptz CancelledAt
        uuid CancelledByUserId FK
    }

    OrderDetails {
        uuid Id PK
        uuid OrderId FK
        uuid CatalogItemId "Ref -> catalog.CatalogItems"
        varchar ItemNameSnapshot
        varchar ItemType "Product | Service"
        varchar TaxGroup "Goods_1_5 | Service_WithMaterial_4_5 | Service_NoMaterial_7"
        int Quantity
        numeric UnitPrice
        numeric CostPriceSnapshot "Ẩn với Staff"
        numeric MechanicCommission
    }

    DebtPayments {
        uuid Id PK
        varchar PaymentCode UK
        uuid CustomerId FK
        timestamptz PaymentDate
        numeric Amount
        varchar PaymentMethod "Cash | BankTransfer"
        varchar BankTransactionRef
        text Note
        uuid CreatedByUserId FK
    }

    DebtPaymentAllocations {
        uuid Id PK
        uuid DebtPaymentId FK
        uuid OrderId FK
        numeric AllocatedAmount
    }

    Expenses {
        uuid Id PK
        timestamptz ExpenseDate
        varchar Category "Electricity | Water | Consumables | Other"
        numeric Amount
        text Description
        varchar InvoiceRef
        uuid CreatedByUserId FK
    }

    PayrollRecords {
        uuid Id PK
        uuid UserId FK
        int Month
        int Year
        numeric WorkingDays
        numeric BaseSalaryAmount
        numeric CommissionAmount
        numeric Bonus
        numeric Deduction
        numeric FinalSalary
        boolean IsPaid
    }

    AccountingPeriods {
        uuid Id PK
        int Year
        int Month
        boolean IsClosed
        timestamptz ClosedAt
        uuid ClosedByUserId FK
    }
```

---

## 3. Tóm tắt Liên kết Cross-Schema (Logic Reference)

| Bảng nguồn | Cột tham chiếu | Bảng đích (Schema khác) | Mục đích nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `order.OrderDetails` | `CatalogItemId` | `catalog.CatalogItems.Id` | Trừ kho SQL Atomic Update, lấy `CostPriceSnapshot` và ghi Thẻ kho `Sale` / `SaleReturn`. |
| `catalog.StockImports` | `CreatedByUserId` | `order.AppUsers.Id` | Truy vết nhân viên/chủ tiệm tạo phiếu nhập kho. |
| `catalog.InventoryTransactions` | `CreatedByUserId` | `order.AppUsers.Id` | Truy vết người phát sinh biến động Thẻ kho `S2-HKD`. |
| `catalog.ScrapRecords` | `OrderId` | `order.Orders.Id` | Gắn phiếu hỏng phôi với đơn gia công (nếu hỏng trong lúc làm đơn). |
| `catalog.ScrapRecords` | `ResponsibleMechanicId`, `ApprovedByUserId` | `order.AppUsers.Id` | Xác định thợ làm hỏng phôi và Admin duyệt tổn thất. |

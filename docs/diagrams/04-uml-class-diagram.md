# 04 — UML CLASS DIAGRAM (SƠ ĐỒ LỚP HỆ THỐNG)

Sơ đồ lớp mô tả cấu trúc hướng đối tượng theo kiến trúc **Clean Architecture + Modular Monolith (.NET 10)** của dự án `BE/StoreManager`, đồng bộ với mã nguồn thực tế (`Shared.Kernel`, `Module.Catalog`, `Module.Order`, `StoreManager.Api`) và thiết kế mở rộng trong [04-DATABASE.md](../04-DATABASE.md) & [13-BACKEND-ROADMAP.md](../13-BACKEND-ROADMAP.md).

---

## 1. Shared.Kernel & Tầng API / Infrastructure (Đã triển khai)

```mermaid
classDiagram
    direction TB

    namespace Shared_Kernel {
        class UserRole {
            <<enumeration>>
            Admin
            Staff
            Accountant
        }

        class ItemType {
            <<enumeration>>
            Product
            Service
        }

        class TaxGroup {
            <<enumeration>>
            Goods_1_5
            Service_WithMaterial_4_5
            Service_NoMaterial_7
        }

        class IUnitOfWork {
            <<interface>>
            +BeginTransactionAsync(ct) Task
            +CommitAsync(ct) Task
            +RollbackAsync(ct) Task
        }

        class AuthPolicies {
            <<static>>
            +AdminOnly : string
            +AdminOrAccountant : string
            +WorkshopStaff : string
        }

        class JwtOptions {
            +SecretKey : string
            +Issuer : string
            +Audience : string
            +AccessTokenMinutes : int
            +RefreshTokenDays : int
        }
    }

    namespace StoreManager_Api {
        class UnitOfWork {
            -NpgsqlConnection _connection
            -CatalogDbContext _catalogDb
            -OrderDbContext _orderDb
            +BeginTransactionAsync(ct) Task
            +CommitAsync(ct) Task
            +RollbackAsync(ct) Task
        }

        class IJwtTokenService {
            <<interface>>
            +GenerateAccessToken(user) string
            +GenerateRefreshToken() string
            +HashToken(rawToken) string
        }

        class JwtTokenService {
            -JwtOptions _options
            +GenerateAccessToken(user) string
            +GenerateRefreshToken() string
            +HashToken(rawToken) string
        }

        class SecurityStampValidator {
            <<static>>
            +ValidateAsync(context) Task
            +GetCacheKey(userId) string
        }

        class AuthController {
            +Login(request, ct) Task~ActionResult~
            +Refresh(request, ct) Task~ActionResult~
            +Logout(request, ct) Task~IActionResult~
            +UpdateUserStatus(id, request, ct) Task~IActionResult~
        }

        class CatalogController {
            -CanViewCostPrice : bool
            +GetCategories(ct) Task~ActionResult~
            +CreateCategory(request, ct) Task~ActionResult~
            +GetVehicleModels(brand, ct) Task~ActionResult~
            +CreateVehicleModel(request, ct) Task~ActionResult~
            +GetItems(filters, ct) Task~IActionResult~
            +GetItemById(id, ct) Task~IActionResult~
            +CreateItem(request, ct) Task~IActionResult~
            +UpdateItem(id, request, ct) Task~IActionResult~
        }

        class InventoryController {
            +GetTransactions(filters, ct) Task~ActionResult~
            +GetImports(status, ct) Task~ActionResult~
            +CreateImport(request, ct) Task~IActionResult~
            +CompleteImport(id, ct) Task~IActionResult~
            +CancelDraftImport(id, ct) Task~IActionResult~
        }
    }

    IUnitOfWork <|.. UnitOfWork
    IJwtTokenService <|.. JwtTokenService
    JwtTokenService --> JwtOptions
    AuthController --> IJwtTokenService
    AuthController --> SecurityStampValidator
    InventoryController --> IUnitOfWork
```

---

## 2. Domain Model — `Module.Catalog` (Schema: `catalog`)

```mermaid
classDiagram
    direction LR

    class InventoryTransactionType {
        <<enumeration>>
        Import
        Sale
        SaleReturn
        ScrapInternal
        StockTakeAdjustment
    }

    class StockImportStatus {
        <<enumeration>>
        Draft
        Completed
        Cancelled
    }

    class Category {
        +Guid Id
        +string Name
        +ItemType Type
    }

    class VehicleModel {
        +Guid Id
        +string Brand
        +string ModelName
        +string? YearRange
    }

    class CatalogItem {
        +Guid Id
        +string Sku
        +string Name
        +Guid CategoryId
        +ItemType ItemType
        +TaxGroup DefaultTaxGroup
        +string? Specification
        +string? SupplierBrand
        +string? ShelfLocation
        +decimal CostPrice
        +decimal MechanicPrice
        +decimal RetailPrice
        +int StockQuantity
        +int MinStockAlert
        +string? ImageUrl
        +bool IsActive
        +uint Version
    }

    class ItemCompatibility {
        +Guid CatalogItemId
        +Guid VehicleModelId
    }

    class StockImport {
        +Guid Id
        +string ImportCode
        +string SupplierName
        +string? InvoiceNumber
        +DateTimeOffset? InvoiceDate
        +DateTimeOffset ImportDate
        +decimal TotalAmount
        +StockImportStatus Status
        +string? Note
        +Guid CreatedByUserId
    }

    class StockImportDetail {
        +Guid Id
        +Guid StockImportId
        +Guid CatalogItemId
        +int Quantity
        +int RemainingQuantity
        +decimal UnitImportPrice
    }

    class InventoryTransaction {
        +Guid Id
        +Guid CatalogItemId
        +DateTimeOffset TransactionDate
        +InventoryTransactionType TransactionType
        +Guid? ReferenceId
        +string? ReferenceCode
        +int QuantityChange
        +int BalanceAfter
        +decimal UnitCost
        +string? Note
        +Guid CreatedByUserId
    }

    class ScrapRecord {
        <<Giai đoạn 4>>
        +Guid Id
        +string ScrapCode
        +DateTimeOffset ScrapDate
        +Guid? OrderId
        +Guid ResponsibleMechanicId
        +string Reason
        +decimal TotalCostLoss
        +Guid? ApprovedByUserId
    }

    class ScrapRecordDetail {
        <<Giai đoạn 4>>
        +Guid Id
        +Guid ScrapRecordId
        +Guid CatalogItemId
        +int Quantity
        +decimal UnitCost
    }

    class AdminCatalogItemDto {
        <<record - Có CostPrice>>
        +Guid Id
        +string Sku
        +decimal CostPrice
        +decimal MechanicPrice
        +decimal RetailPrice
        +int StockQuantity
    }

    class StaffCatalogItemDto {
        <<record - Ẩn CostPrice>>
        +Guid Id
        +string Sku
        +decimal MechanicPrice
        +decimal RetailPrice
        +int StockQuantity
    }

    Category "1" --> "*" CatalogItem
    CatalogItem "1" *-- "*" ItemCompatibility
    VehicleModel "1" --> "*" ItemCompatibility
    StockImport "1" *-- "*" StockImportDetail
    CatalogItem "1" --> "*" StockImportDetail
    CatalogItem "1" --> "*" InventoryTransaction
    ScrapRecord "1" *-- "*" ScrapRecordDetail
    CatalogItem "1" --> "*" ScrapRecordDetail
    StockImport --> StockImportStatus
    InventoryTransaction --> InventoryTransactionType
    CatalogItem ..> AdminCatalogItemDto : "Map cho Admin/Accountant"
    CatalogItem ..> StaffCatalogItemDto : "Map cho Staff"
```

---

## 3. Domain Model — `Module.Order` (Schema: `order`)

```mermaid
classDiagram
    direction LR

    class SalaryType {
        <<enumeration>>
        Monthly
        Daily
    }

    class CustomerType {
        <<enumeration>>
        Mechanic
        Retail
    }

    class WorkStatus {
        <<enumeration>>
        Received
        Processing
        Completed
        Delivered
    }

    class PaymentStatus {
        <<enumeration>>
        Unpaid
        Partial
        Paid
    }

    class PaymentMethod {
        <<enumeration>>
        Cash
        BankTransfer
    }

    class ExpenseCategory {
        <<enumeration>>
        Electricity
        Water
        Consumables
        Other
    }

    class AppUser {
        +Guid Id
        +string Username
        +string PasswordHash
        +string FullName
        +string? Phone
        +UserRole Role
        +decimal BaseSalary
        +SalaryType SalaryType
        +bool IsActive
        +string SecurityStamp
    }

    class RefreshToken {
        +Guid Id
        +Guid UserId
        +string TokenHash
        +DateTimeOffset ExpiresAt
        +DateTimeOffset CreatedAt
        +DateTimeOffset? RevokedAt
        +string? ReplacedByTokenHash
        +bool IsActive
    }

    class Customer {
        <<Giai đoạn 2>>
        +Guid Id
        +string Name
        +string? Phone
        +string? Address
        +CustomerType CustomerType
        +decimal TotalDebt
    }

    class Order {
        <<Giai đoạn 2>>
        +Guid Id
        +string OrderCode
        +string IdempotencyKey
        +Guid CustomerId
        +Guid CreatedByUserId
        +Guid? AssignedMechanicId
        +DateTimeOffset OrderDate
        +WorkStatus WorkStatus
        +PaymentStatus PaymentStatus
        +decimal TotalAmount
        +decimal PaidAmount
        +decimal DebtAmount
        +string? Note
        +bool IsCancelled
        +string? CancelReason
        +DateTimeOffset? CancelledAt
        +Guid? CancelledByUserId
    }

    class OrderDetail {
        <<Giai đoạn 2>>
        +Guid Id
        +Guid OrderId
        +Guid CatalogItemId
        +string ItemNameSnapshot
        +ItemType ItemType
        +TaxGroup TaxGroup
        +int Quantity
        +decimal UnitPrice
        +decimal CostPriceSnapshot
        +decimal MechanicCommission
    }

    class DebtPayment {
        <<Giai đoạn 3>>
        +Guid Id
        +string PaymentCode
        +Guid CustomerId
        +DateTimeOffset PaymentDate
        +decimal Amount
        +PaymentMethod PaymentMethod
        +string? BankTransactionRef
        +string? Note
        +Guid CreatedByUserId
    }

    class DebtPaymentAllocation {
        <<Giai đoạn 3>>
        +Guid Id
        +Guid DebtPaymentId
        +Guid OrderId
        +decimal AllocatedAmount
    }

    class Expense {
        <<Giai đoạn 4>>
        +Guid Id
        +DateTimeOffset ExpenseDate
        +ExpenseCategory Category
        +decimal Amount
        +string Description
        +string? InvoiceRef
        +Guid CreatedByUserId
    }

    class PayrollRecord {
        <<Giai đoạn 4>>
        +Guid Id
        +Guid UserId
        +int Month
        +int Year
        +decimal WorkingDays
        +decimal BaseSalaryAmount
        +decimal CommissionAmount
        +decimal Bonus
        +decimal Deduction
        +decimal FinalSalary
        +bool IsPaid
    }

    class AccountingPeriod {
        <<Giai đoạn 3>>
        +Guid Id
        +int Year
        +int Month
        +bool IsClosed
        +DateTimeOffset? ClosedAt
        +Guid? ClosedByUserId
    }

    AppUser "1" *-- "*" RefreshToken
    AppUser --> SalaryType
    Customer --> CustomerType
    Customer "1" --> "*" Order
    Customer "1" --> "*" DebtPayment
    AppUser "1" --> "*" Order : "CreatedBy / Assigned"
    Order "1" *-- "*" OrderDetail
    Order --> WorkStatus
    Order --> PaymentStatus
    DebtPayment "1" *-- "*" DebtPaymentAllocation
    Order "1" --> "*" DebtPaymentAllocation
    DebtPayment --> PaymentMethod
    AppUser "1" --> "*" Expense
    Expense --> ExpenseCategory
    AppUser "1" --> "*" PayrollRecord
    AppUser "1" --> "*" AccountingPeriod : "ClosedBy"
```

---

## 4. Ghi chú Đối chiếu Code Hiện tại vs Lộ trình

- **Đã có code trong `BE/StoreManager`:** `Shared.Kernel` (`UserRole`, `ItemType`, `TaxGroup`, `IUnitOfWork`, `AuthPolicies`, `JwtOptions`), `Module.Catalog` (`Category`, `VehicleModel`, `CatalogItem`, `ItemCompatibility`, `StockImport`, `StockImportDetail`, `InventoryTransaction`, `AdminCatalogItemDto`, `StaffCatalogItemDto`), `Module.Order` (`AppUser`, `RefreshToken`, `SalaryType`), và `StoreManager.Api` (`UnitOfWork`, `JwtTokenService`, `SecurityStampValidator`, `AuthController`, `CatalogController`, `InventoryController`).
- **Được gắn stereotype `<<Giai đoạn 2/3/4>>`:** Các entity đã có trong thiết kế [04-DATABASE.md](../04-DATABASE.md) và [13-BACKEND-ROADMAP.md](../13-BACKEND-ROADMAP.md), sẽ được triển khai ở các giai đoạn tiếp theo.

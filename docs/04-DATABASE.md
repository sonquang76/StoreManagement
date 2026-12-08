# 04 — THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE SCHEMA)

Database: **`workshop_db`** (PostgreSQL 16), chia làm 2 schema độc lập: `catalog` và `order`.

---

## 1. Schema `catalog` (Danh mục, Kho & Vật tư)

| Bảng | Các cột chính | Ghi chú nghiệp vụ |
| :--- | :--- | :--- |
| **`Categories`** | `Id`, `Name`, `Type` (`Product` \| `Service`) | Nhóm hơi/piston, nhóm dên, đầu bò, dịch vụ gia công |
| **`VehicleModels`** | `Id`, `Brand`, `ModelName`, `YearRange` | Honda, Yamaha; Wave Alpha, Exciter 150; 2017-2023 |
| **`CatalogItems`** | `Id`, `Sku`, `Name`, `CategoryId`, `ItemType`, `DefaultTaxGroup`, `Specification`, `SupplierBrand`, `ShelfLocation`, `CostPrice`, `MechanicPrice`, `RetailPrice`, `StockQuantity`, `MinStockAlert`, `ImageUrl`, `IsActive`, `xmin` | `CostPrice` ẩn với Staff; `StockQuantity = 0` nếu là `Service`; `xmin` làm Optimistic Concurrency Token |
| **`ItemCompatibilities`** | `CatalogItemId`, `VehicleModelId` | Bảng trung gian N-N tra cứu phụ tùng dùng chung nhiều xe |
| **`StockImports`** | `Id`, `ImportCode`, `SupplierName`, `InvoiceNumber`, `InvoiceDate`, `ImportDate`, `TotalAmount`, `Status` (`Draft` \| `Completed` \| `Cancelled`), `Note`, `CreatedByUserId` | Lưu thông tin HĐĐT đầu vào phục vụ TT133 |
| **`StockImportDetails`** | `Id`, `StockImportId`, `CatalogItemId`, `Quantity`, `RemainingQuantity`, `UnitImportPrice` | `RemainingQuantity` phục vụ tính giá vốn **FIFO** |
| **`InventoryTransactions`** | `Id`, `CatalogItemId`, `TransactionDate`, `TransactionType` (`Import` \| `Sale` \| `SaleReturn` \| `ScrapInternal` \| `StockTakeAdjustment`), `ReferenceId`, `ReferenceCode`, `QuantityChange`, `BalanceAfter`, `UnitCost`, `Note`, `CreatedByUserId` | **Thẻ kho (S2-HKD)** — Ledger bất biến truy xuất tồn tại mọi thời điểm |
| **`ScrapRecords`** | `Id`, `ScrapCode`, `ScrapDate`, `OrderId` (nullable), `ResponsibleMechanicId`, `Reason`, `TotalCostLoss`, `ApprovedByUserId` | Phiếu xuất hủy / lỗi gia công |
| **`ScrapRecordDetails`** | `Id`, `ScrapRecordId`, `CatalogItemId`, `Quantity`, `UnitCost` | Chi tiết vật tư hỏng |

---

## 2. Schema `order` (Bán hàng, Công nợ, Kế toán & Nhân sự)

| Bảng | Các cột chính | Ghi chú nghiệp vụ |
| :--- | :--- | :--- |
| **`AppUsers`** | `Id`, `Username`, `PasswordHash`, `FullName`, `Phone`, `Role` (`Admin` \| `Staff` \| `Accountant`), `BaseSalary`, `SalaryType` (`Monthly` \| `Daily`), `IsActive`, `SecurityStamp` | `SecurityStamp` đổi mới khi khóa TK/đổi MK để thu hồi JWT cũ |
| **`Customers`** | `Id`, `Name`, `Phone`, `Address`, `CustomerType` (`Mechanic` \| `Retail`), `TotalDebt` | Phân loại Thợ mối B2B và Khách lẻ |
| **`Orders`** | `Id`, `OrderCode`, `IdempotencyKey`, `CustomerId`, `CreatedByUserId`, `AssignedMechanicId`, `OrderDate`, `WorkStatus` (`Received` \| `Processing` \| `Completed` \| `Delivered`), `PaymentStatus` (`Unpaid` \| `Partial` \| `Paid`), `TotalAmount`, `PaidAmount`, `DebtAmount`, `Note`, `IsCancelled`, `CancelReason`, `CancelledAt`, `CancelledByUserId` | `IdempotencyKey` chống trùng đơn; Hủy mềm thay cho xóa cứng |
| **`OrderDetails`** | `Id`, `OrderId`, `CatalogItemId`, `ItemNameSnapshot`, `ItemType`, `TaxGroup` (`Goods_1_5` \| `Service_NoMaterial_7` \| `Service_WithMaterial_4_5`), `Quantity`, `UnitPrice`, `CostPriceSnapshot`, `MechanicCommission` | Lưu cứng `TaxGroup` và `CostPriceSnapshot` tại thời điểm chốt đơn |
| **`DebtPayments`** | `Id`, `PaymentCode`, `CustomerId`, `PaymentDate`, `Amount`, `PaymentMethod` (`Cash` \| `BankTransfer`), `BankTransactionRef`, `Note`, `CreatedByUserId` | Phiếu thu công nợ gộp B2B |
| **`DebtPaymentAllocations`** | `Id`, `DebtPaymentId`, `OrderId`, `AllocatedAmount` | Chi tiết phân bổ gạch nợ FIFO / chỉ định |
| **`Expenses`** | `Id`, `ExpenseDate`, `Category` (`Electricity` \| `Water` \| `Consumables` \| `Other`), `Amount`, `Description`, `InvoiceRef`, `CreatedByUserId` | Nguồn dữ liệu Sổ chi phí **S3-HKD** |
| **`PayrollRecords`** | `Id`, `UserId`, `Month`, `Year`, `WorkingDays`, `BaseSalaryAmount`, `CommissionAmount`, `Bonus`, `Deduction`, `FinalSalary`, `IsPaid` | Nguồn dữ liệu Sổ tiền lương **S5-HKD** |
| **`AccountingPeriods`** | `Id`, `Year`, `Month`, `IsClosed`, `ClosedAt`, `ClosedByUserId` | Khóa sổ kỳ kế toán (Read-Only khi `IsClosed = true`) |

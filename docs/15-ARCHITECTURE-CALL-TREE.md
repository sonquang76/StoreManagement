# 15 — CÂY KIẾN TRÚC & LUỒNG GỌI CLASS THEO CHỨC NĂNG (REPOSITORY-DERIVED)

> **Quy tắc bắt buộc (xem `AGENTS.md` mục 5.4):** Mỗi khi thêm/sửa class, endpoint hoặc thay đổi luồng gọi trong `BE/`, phải cập nhật lại tài liệu này ngay trong cùng lượt thay đổi.

---

## 1. Bản đồ 4 Project hiện tại (`BE/StoreManager`)

| Project | File / Class thực tế | Vai trò chính |
| :--- | :--- | :--- |
| **`Shared.Kernel`** | `UserRole.cs` (`UserRole`) | Enum 3 vai trò (`Admin`, `Staff`, `Accountant`) |
| **`Shared.Kernel`** | `Enums/ItemType.cs` (`ItemType`) | Enum phân loại `Product` (Phụ tùng) \| `Service` (Dịch vụ gia công) |
| **`Shared.Kernel`** | `Enums/TaxGroup.cs` (`TaxGroup`) | Enum nhóm thuế TT40 (`Goods_1_5`, `Service_WithMaterial_4_5`, `Service_NoMaterial_7`) |
| **`Shared.Kernel`** | `Abstractions/IUnitOfWork.cs` (`IUnitOfWork`) | Hợp đồng Transaction dùng chung |
| **`Shared.Kernel`** | `Auth/JwtOptions.cs` (`JwtOptions`) | Bind cấu hình `JwtSettings` |
| **`Shared.Kernel`** | `Auth/AuthPolicies.cs` (`AuthPolicies`) | Hằng số Policy RBAC (`AdminOnly`, `AdminOrAccountant`, `WorkshopStaff`) |
| **`Module.Catalog`** | `Domain/Enums/StockImportStatus.cs` | Trạng thái phiếu nhập (`Draft`, `Completed`, `Cancelled`) |
| **`Module.Catalog`** | `Domain/Enums/InventoryTransactionType.cs` | Loại biến động Thẻ kho (`Import`, `Sale`, `SaleReturn`, `ScrapInternal`, `StockTakeAdjustment`) |
| **`Module.Catalog`** | `Domain/Entities/Category.cs` | Nhóm phụ tùng / dịch vụ (`catalog."Categories"`) |
| **`Module.Catalog`** | `Domain/Entities/VehicleModel.cs` | Dòng xe / đời xe (`catalog."VehicleModels"`) |
| **`Module.Catalog`** | `Domain/Entities/CatalogItem.cs` | Phụ tùng / Dịch vụ (`catalog."CatalogItems"`, có `Version` ánh xạ `xmin`) |
| **`Module.Catalog`** | `Domain/Entities/ItemCompatibility.cs` | Bảng N-N tương thích phụ tùng – dòng xe (`catalog."ItemCompatibilities"`) |
| **`Module.Catalog`** | `Domain/Entities/StockImport.cs` & `StockImportDetail.cs` | Phiếu nhập kho & chi tiết (`catalog."StockImports"`, `StockImportDetails`) |
| **`Module.Catalog`** | `Domain/Entities/InventoryTransaction.cs` | Sổ Thẻ kho S2-HKD bất biến (`catalog."InventoryTransactions"`) |
| **`Module.Catalog`** | `Application/DTOs/CatalogDtos.cs` | Tách `AdminCatalogItemDto` (có `CostPrice`) & `StaffCatalogItemDto` (ẩn `CostPrice`) |
| **`Module.Catalog`** | `Application/DTOs/InventoryDtos.cs` | DTOs Phiếu nhập kho & Thẻ kho |
| **`Module.Catalog`** | `Infrastructure/CatalogDbContext.cs` (`CatalogDbContext`) | EF Core DbContext schema `"catalog"` |
| **`Module.Order`** | `Domain/Enum/SalaryType.cs` (`SalaryType`) | Enum lương (`Monthly`, `Daily`) |
| **`Module.Order`** | `Domain/Entities/AppUser.cs` (`AppUser`) | Entity bảng `order."AppUsers"` |
| **`Module.Order`** | `Domain/Entities/RefreshToken.cs` (`RefreshToken`) | Entity bảng `order."RefreshTokens"` |
| **`Module.Order`** | `Application/Abstractions/IJwtTokenService.cs` (`IJwtTokenService`) | Interface sinh & băm token |
| **`Module.Order`** | `Application/DTOs/AuthDtos.cs` | `LoginRequest`, `RefreshTokenRequest`, `UpdateUserStatusRequest`, `UserInfoDto`, `AuthResponse` |
| **`Module.Order`** | `Infrastructure/OrderDbContext.cs` (`OrderDbContext`) | EF Core DbContext schema `"order"` |
| **`StoreManager.Api`** | `Program.cs` (`Program.Main`) | Đăng ký DI, `JwtBearer`, `AuthPolicies`, `CORS (FrontendDev)`, chạy Seed & Middleware Pipeline |
| **`StoreManager.Api`** | `Infrastructure/Seed/DatabaseSeeder.cs` (`DatabaseSeeder`) | Tự chạy `MigrateAsync()` & seed 3 user mặc định (`admin`, `staff1`, `ketoan1`) khi Dev |
| **`StoreManager.Api`** | `Infrastructure/UnitOfWork.cs` (`UnitOfWork`) | Shared `NpgsqlTransaction` cho 2 `DbContext` |
| **`StoreManager.Api`** | `Infrastructure/Auth/JwtTokenService.cs` (`JwtTokenService`) | Ký JWT 15p + sinh & hash SHA-256 RefreshToken |
| **`StoreManager.Api`** | `Infrastructure/Auth/SecurityStampValidator.cs` (`SecurityStampValidator`) | Validate `IsActive` & `SecurityStamp` (cache `IMemoryCache` 2 phút) |
| **`StoreManager.Api`** | `Controllers/AuthController.cs` (`AuthController`) | Endpoints `/api/v1/auth/*` & `/api/v1/users/{id}/status` |
| **`StoreManager.Api`** | `Controllers/CatalogController.cs` (`CatalogController`) | Endpoints `/api/v1/catalog/*` (tra cứu đa thuộc tính, tách DTO theo Role) |
| **`StoreManager.Api`** | `Controllers/InventoryController.cs` (`InventoryController`) | Endpoints `/api/v1/inventory/*` (nhập kho ACID, tính giá vốn BQ, Thẻ kho) |

---

## 2. Cây Luồng Gọi Theo Từng Chức Năng (Call Tree & Debug Points)

### 2.1. `POST /api/v1/auth/login` (Đăng nhập)
```text
Client (POST /api/v1/auth/login)
  └── AuthController.Login(LoginRequest)               [StoreManager.Api/Controllers/AuthController.cs]
        ├── AuthDtos (LoginRequest -> AuthResponse)    [Module.Order/Application/DTOs/AuthDtos.cs]
        ├── OrderDbContext.AppUsers                    [Module.Order/Infrastructure/OrderDbContext.cs]
        │     └── AppUser (PasswordHash, IsActive)     [Module.Order/Domain/Entities/AppUser.cs]
        ├── BCrypt.Net.BCrypt.Verify(...)              [Check sai mật khẩu -> 401]
        ├── IJwtTokenService -> JwtTokenService        [StoreManager.Api/Infrastructure/Auth/JwtTokenService.cs]
        │     ├── JwtOptions (SecretKey, 15m, 7d)      [Shared.Kernel/Auth/JwtOptions.cs]
        │     ├── GenerateAccessToken(user)
        │     ├── GenerateRefreshToken()
        │     └── HashToken(rawRefreshToken)           [SHA-256]
        └── OrderDbContext.RefreshTokens.Add(...)      [Module.Order/Domain/Entities/RefreshToken.cs]
              └── SaveChangesAsync() -> PostgreSQL (order."RefreshTokens")
```

### 2.2. `POST /api/v1/auth/refresh` (Gia hạn & Rotation)
```text
Client (POST /api/v1/auth/refresh)
  └── AuthController.Refresh(RefreshTokenRequest)
        ├── IJwtTokenService.HashToken(rawToken)       -> JwtTokenService
        ├── OrderDbContext.RefreshTokens.Include(User) -> RefreshToken + AppUser
        │     └── Check IsActive && User.IsActive      [Sai -> 401]
        ├── Rotation: RevokedAt = UtcNow, ReplacedByTokenHash = newHash
        ├── OrderDbContext.RefreshTokens.Add(tokenMoi) -> SaveChangesAsync()
        └── JwtTokenService.GenerateAccessToken(User)  -> AuthResponse (200 OK)
```

### 2.3. `POST /api/v1/auth/logout` (Đăng xuất)
```text
Client (POST /api/v1/auth/logout)
  └── AuthController.Logout(RefreshTokenRequest)
        ├── JwtTokenService.HashToken(rawToken)
        └── OrderDbContext.RefreshTokens
              └── Nếu tìm thấy & RevokedAt == null -> RevokedAt = UtcNow -> SaveChangesAsync() -> 204
```

### 2.4. `PATCH /api/v1/users/{id:guid}/status` (Admin khóa/mở tài khoản)
```text
Client (PATCH /api/v1/users/{id}/status + Bearer JWT)
  ├── Program.cs: UseAuthentication()                  [Verify chữ ký & ClockSkew = 0]
  │     └── SecurityStampValidator.ValidateAsync()     [IMemoryCache TTL 2p -> OrderDbContext.AppUsers]
  ├── Program.cs: UseAuthorization()                   [Check Policy AuthPolicies.AdminOnly -> Role == Admin]
  └── AuthController.UpdateUserStatus(id, UpdateUserStatusRequest)
        ├── OrderDbContext.AppUsers                    -> Đổi IsActive & xoay SecurityStamp mới
        ├── SaveChangesAsync()                         -> PostgreSQL
        └── IMemoryCache.Remove("sec_stamp:{id}")      -> Chặn JWT cũ của user bị khóa ngay lập tức (204)
```

### 2.5. Shared ACID Transaction (`UnitOfWork` — Sẵn sàng cho Giai đoạn 1–2)
```text
Caller (Module.Order)
  └── IUnitOfWork                                      [Shared.Kernel/Abstractions/IUnitOfWork.cs]
        └── UnitOfWork                                 [StoreManager.Api/Infrastructure/UnitOfWork.cs]
              ├── NpgsqlConnection (Scoped / Request)  [Program.cs]
              ├── BeginTransactionAsync()
              │     ├── CatalogDbContext.Database.UseTransactionAsync(...)  [schema "catalog"]
              │     └── OrderDbContext.Database.UseTransactionAsync(...)    [schema "order"]
              ├── CommitAsync() -> CatalogDb.SaveChanges + OrderDb.SaveChanges + Transaction.Commit
              └── RollbackAsync() -> Transaction.Rollback (hoàn tác 100% cả 2 schema)
```

### 2.6. `GET /api/v1/catalog/items` (Tra cứu phụ tùng & Bảo mật DTO theo Role)
```text
Client (GET /api/v1/catalog/items?keyword=&brand=&model=&spec=&lowStockOnly=)
  ├── Program.cs: UseAuthentication() + SecurityStampValidator
  └── CatalogController.GetItems(...)                  [StoreManager.Api/Controllers/CatalogController.cs]
        ├── Check Role: Admin/Accountant vs Staff
        ├── CatalogDbContext.CatalogItems (AsNoTracking + JOIN Category, ItemCompatibilities -> VehicleModels)
        ├── Nếu Admin/Accountant -> Project AdminCatalogItemDto (CÓ CostPrice)
        └── Nếu Staff            -> Project StaffCatalogItemDto (KHÔNG CÓ CostPrice từ câu SQL SELECT)
```

### 2.7. `POST /api/v1/inventory/imports` & `POST .../complete` (Nhập kho ACID & Thẻ kho S2-HKD)
```text
Client (POST /api/v1/inventory/imports)
  ├── Program.cs: UseAuthorization(Policy = WorkshopStaff)
  │     └── Staff chỉ được tạo Draft (CompleteImmediately=true -> 403 Forbid); Admin được duyệt ngay
  └── InventoryController.CreateImport / CompleteImport [StoreManager.Api/Controllers/InventoryController.cs]
        └── IUnitOfWork.BeginTransactionAsync()
              ├── CatalogDbContext.StockImports + StockImportDetails
              ├── Khi Complete:
              │     ├── Tính lại CatalogItem.CostPrice (Bình quân gia quyền)
              │     ├── Cộng CatalogItem.StockQuantity & gán RemainingQuantity (FIFO)
              │     └── Ghi InventoryTransaction (Type = Import, BalanceAfter = StockQuantity)
              └── IUnitOfWork.CommitAsync() -> PostgreSQL (schema "catalog")
```

# 14 — CẨM NANG MENTOR BACKEND (.NET 10 MODULAR MONOLITH) — GIAI ĐOẠN 0

> Tài liệu này tổng hợp **toàn bộ 16 file C# đã xây dựng ở Giai đoạn 0**, giải thích theo góc nhìn **Mentor hướng dẫn 1-1**: tại sao file đó tồn tại, nếu thiếu nó thì chuyện gì xảy ra, ví dụ thực tế tại **Xưởng 360**, và giải thích chi tiết từng cú pháp (syntax) C#/.NET được dùng trong từng file.

---

## BẢN ĐỒ TỔNG THỂ: TẠI SAO CHIA LÀM 4 PROJECT?

Hãy tưởng tượng **Xưởng 360** là một tòa nhà 4 phòng ban:

1. **`Shared.Kernel` (Phòng Quy Ước Chung):** Chứa những thứ ai cũng phải biết và dùng chung — như chức danh nhân viên (`UserRole`), tên quyền (`AuthPolicies`), cái điều khiển transaction (`IUnitOfWork`), và khuôn cấu hình JWT (`JwtOptions`). Phòng này **không phụ thuộc vào ai**.
2. **`Module.Catalog` (Kho Phụ Tùng):** Chỉ lo phụ tùng, tồn kho, thẻ kho, xuất hủy phôi. Dữ liệu nằm riêng trong schema `"catalog"` của PostgreSQL. Không được chọc thẳng vào bảng đơn hàng.
3. **`Module.Order` (Quầy Thu Ngân & Nhân Sự):** Lo tài khoản nhân viên (`AppUsers`), phiên đăng nhập (`RefreshTokens`), đơn hàng, công nợ. Dữ liệu nằm riêng trong schema `"order"`. Không được chọc thẳng vào bảng tồn kho.
4. **`StoreManager.Api` (Cổng Tiếp Tân & Điều Phối):** Là nơi đón HTTP Request từ React FE, kiểm tra vé (JWT + `SecurityStamp`), điều phối `AuthController`, và là nơi duy nhất cầm chìa khóa của cả 2 phòng (`UnitOfWork` nối `CatalogDbContext` + `OrderDbContext`).

---

## PHẦN 1: `Shared.Kernel` (Hợp đồng & Quy ước dùng chung)

---

### 1.1. `Shared.Kernel/UserRole.cs`

#### Mục đích tồn tại
Định nghĩa cố định 3 vai trò nhân sự trong Xưởng 360. Đặt ở `Shared.Kernel` để cả `Module.Order` (lưu vào DB), `Module.Catalog` (sau này ẩn giá vốn với `Staff`), và `StoreManager.Api` (kiểm tra quyền ở API) đều dùng chung một chuẩn duy nhất.

#### Ví dụ thực tế
Thay vì mỗi nhân viên tự viết tay chức danh lên thẻ tên (người viết `"admin"`, người viết `"Adimn"`, người viết `"Quản lý"`), xưởng đúc sẵn đúng **3 loại thẻ cứng**: `Admin`, `Staff`, `Accountant`. Không ai có thể tự chế ra chức danh thứ 4.

#### Code
```csharp
using System;
using System.Collections.Generic;
using System.Text;

namespace Shared.Kernel
{
    public enum UserRole
    {
        Admin = 1,
        Staff = 2,
        Accountant = 3
    }
}
```

#### Summary
Khai báo kiểu liệt kê `UserRole` gồm 3 vai trò: `Admin` (Chủ tiệm), `Staff` (Thợ máy/Bán hàng), `Accountant` (Kế toán).

#### Giải thích Syntax chi tiết
- `namespace Shared.Kernel`: Khai báo không gian tên (địa chỉ gói) để các file khác gọi bằng `using Shared.Kernel;`.
- `public enum UserRole`:
  - `public`: Mọi project khác có tham chiếu `Shared.Kernel` đều nhìn thấy.
  - `enum` (Enumeration): Kiểu dữ liệu liệt kê các hằng số có tên rõ ràng.
- `Admin = 1, Staff = 2, Accountant = 3`: Gán giá trị số nguyên tường minh bắt đầu từ `1`. Trong C#, biến `enum` chưa gán giá trị mặc định sẽ mang số `0` — gán từ `1` giúp tránh lỗi logic khi giá trị mặc định `0` vô tình khớp với `Admin`.

---

### 1.2. `Shared.Kernel/Abstractions/IUnitOfWork.cs`

#### Mục đích tồn tại
Đóng vai trò là **"công tắc điều khiển transaction từ xa"** đặt ở `Shared.Kernel`.
- `Module.Order` cần mở/chốt/hủy 1 transaction chung với `Module.Catalog` khi chốt đơn hàng.
- Nhưng theo luật kiến trúc, `Module.Order` **không được phép tham chiếu ngược lên `StoreManager.Api`** (nơi chứa `UnitOfWork` thật). Vì thế ta đặt interface `IUnitOfWork` ở `Shared.Kernel` để `Module.Order` chỉ cần gọi vào interface này.

#### Ví dụ thực tế
Khi khách chốt đơn mua bugi + công doa nòng:
1. `Module.Catalog` trừ kho 1 cái bugi.
2. `Module.Order` ghi hóa đơn mới.
Nếu trừ kho xong mà ghi hóa đơn bị rớt mạng, kho bị mất oan 1 bugi! `IUnitOfWork` giống như lệnh **"Cùng ghi sổ một lượt — lỗi ở bước nào là xé bỏ hết làm lại từ đầu" (ACID)**.

#### Code
```csharp
using System;
using System.Collections.Generic;
using System.Data.Common;
using System.Text;

namespace Shared.Kernel.Abstractions
{
    public interface IUnitOfWork : IAsyncDisposable
    {
        DbConnection Connection { get; }
        DbTransaction? CurrentTransaction { get; }
        Task BeginTransactionAsync(CancellationToken cancellationToken = default);
        Task CommitAsync(CancellationToken cancellationToken = default);
        Task RollbackAsync(CancellationToken cancellationToken = default);
    }
}
```

#### Summary
Bản hợp đồng định nghĩa 3 thao tác quản lý Transaction dùng chung (`BeginTransactionAsync`, `CommitAsync`, `RollbackAsync`), phơi ra kết nối/transaction hiện tại và hỗ trợ tự dọn dẹp bất đồng bộ (`IAsyncDisposable`).

#### Giải thích Syntax chi tiết
- `using System.Data.Common;`: Nhập thư viện chứa lớp trừu tượng chung cho mọi loại DB (`DbConnection`, `DbTransaction`) để không bị dính cứng vào riêng PostgreSQL ở tầng `Shared.Kernel`.
- `public interface IUnitOfWork : IAsyncDisposable`:
  - `interface`: Bản hợp đồng chỉ liệt kê tên thuộc tính và hàm, không viết phần thân `{ ... }`.
  - `: IAsyncDisposable`: Kế thừa giao diện chuẩn của .NET, ép bất kỳ class nào thực thi `IUnitOfWork` phải có hàm `DisposeAsync()` để đóng kết nối DB bất đồng bộ khi request kết thúc.
- `DbConnection Connection { get; }`: Property **chỉ đọc** (chỉ có `get`, không có `set`), bên ngoài chỉ lấy kết nối ra dùng chứ không gán đè kết nối khác vào được.
- `DbTransaction? CurrentTransaction { get; }`: Dấu `?` (**Nullable Reference Type**) báo hiệu thuộc tính này có thể mang giá trị `null` (khi chưa gọi `BeginTransactionAsync`).
- `Task BeginTransactionAsync(CancellationToken cancellationToken = default);`:
  - `Task`: Hàm chạy bất đồng bộ (`async`) và không trả về dữ liệu (giống `void` nhưng dùng cho `async`).
  - `CancellationToken cancellationToken = default`: Tham số tùy chọn cho phép hủy thao tác DB nếu người dùng đột ngột tắt trình duyệt. `= default` nghĩa là không bắt buộc truyền vào.

---

### 1.3. `Shared.Kernel/Auth/JwtOptions.cs`

#### Mục đích tồn tại
Làm khuôn mẫu chứa các thông số cấu hình JWT đọc từ `appsettings.json` (`SecretKey`, `Issuer`, `Audience`, thời hạn token 15 phút / 7 ngày). Nếu không có class này, bạn phải đọc thủ công kiểu `Configuration["JwtSettings:SecretKey"]` rải rác khắp nơi, rất dễ gõ sai tên key.

#### Ví dụ thực tế
Giống như **"tờ nội quy đóng dấu thẻ ra vào xưởng"**: ghi rõ ai là người phát hành (`Issuer`: Xưởng 360), thẻ dùng ở đâu (`Audience`: Web FE), con dấu bí mật để chống làm giả (`SecretKey`), thẻ ra vào sống `15 phút`, còn thẻ gia hạn sống `7 ngày`.

#### Code
```csharp
namespace Shared.Kernel.Auth;

public class JwtOptions
{
    public const string SectionName = "JwtSettings";

    public required string SecretKey { get; set; }
    public required string Issuer { get; set; }
    public required string Audience { get; set; }
    public int AccessTokenMinutes { get; set; } = 15;
    public int RefreshTokenDays { get; set; } = 7;
}
```

#### Summary
Lớp Options lưu cấu hình phát hành và kiểm tra JWT Token, ánh xạ trực tiếp từ mục `"JwtSettings"` trong `appsettings.json`.

#### Giải thích Syntax chi tiết
- `namespace Shared.Kernel.Auth;`: **File-scoped namespace** (C# 10+), dùng dấu `;` thay cho cặp `{ ... }` bọc cả file, giúp code đỡ thụt lề.
- `public const string SectionName = "JwtSettings";`:
  - `const`: Hằng số cố định tại thời điểm biên dịch, không thể thay đổi lúc chạy và gắn liền với tên class (`JwtOptions.SectionName`), không cần `new`.
- `public required string SecretKey { get; set; }`:
  - `required` (C# 11+): Bắt buộc phải có giá trị khi khởi tạo object, giúp phát hiện thiếu cấu hình ngay từ sớm.
- `public int AccessTokenMinutes { get; set; } = 15;`: **Property Initializer** — gán giá trị mặc định là `15` nếu file cấu hình không ghi rõ.

---

### 1.4. `Shared.Kernel/Auth/AuthPolicies.cs`

#### Mục đích tồn tại
Tập trung tên các Policy phân quyền (RBAC) vào 1 chỗ duy nhất để gắn lên Controller (ví dụ `[Authorize(Policy = AuthPolicies.AdminOnly)]`). Nếu gõ chuỗi trực tiếp kiểu `[Authorize(Policy = "AdminOnly")]`, chỉ cần gõ nhầm thành `"AdmnOnly"` là app chạy sai hoặc sập lúc runtime mà trình biên dịch không hề báo lỗi.

#### Ví dụ thực tế
Giống như biển tên dán trước cửa các phòng: `"Chỉ Chủ Xưởng"`, `"Chủ Xưởng & Kế Toán"`, `"Phòng Gia Công (Chủ & Thợ)"`.

#### Code
```csharp
namespace Shared.Kernel.Auth;

public static class AuthPolicies
{
    public const string AdminOnly = "AdminOnly";
    public const string AdminOrAccountant = "AdminOrAccountant";
    public const string WorkshopStaff = "WorkshopStaff";
}
```

#### Summary
Chứa 3 hằng số tên Policy phân quyền tương ứng với 3 nhóm quyền nghiệp vụ của Xưởng 360.

#### Giải thích Syntax chi tiết
- `public static class AuthPolicies`: `static class` không cho phép `new AuthPolicies()`, chỉ dùng để gom nhóm các hằng số hoặc hàm tiện ích dùng chung.
- `public const string ...`: Bắt buộc dùng `const` (thay vì `static readonly`) thì mới truyền được vào trong cặp ngoặc của Attribute `[Authorize(Policy = ...)]`.

---

## PHẦN 2: `Module.Catalog` (Phân hệ Kho & Phụ tùng)

---

### 2.1. `Module.Catalog/Infrastructure/CatalogDbContext.cs`

#### Mục đích tồn tại
Là "cầu nối" riêng của EF Core cho `Module.Catalog` nói chuyện với PostgreSQL. Ép toàn bộ các bảng phụ tùng, nhập kho, thẻ kho (`Categories`, `CatalogItems`, `InventoryTransactions`...) phải chui vào schema `"catalog"`, tách biệt hoàn toàn với `"order"`.

#### Ví dụ thực tế
Cùng một cuốn sổ cái của xưởng (`workshop_db`), nhưng `CatalogDbContext` chỉ được phép mở phần **Sổ Kho** (`schema = "catalog"`), tuyệt đối không được lật sang trang Sổ Công Nợ hay Lương Nhân Viên.

#### Code
```csharp
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace Module.Catalog.Infrastructure
{
    public class CatalogDbContext : DbContext
    {
        public CatalogDbContext(DbContextOptions<CatalogDbContext> options) : base(options)
        {
        }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            // Ép toàn bộ bảng của Module.Catalog nằm trong schema "catalog"
            modelBuilder.HasDefaultSchema("catalog");
        }
    }
}
```

#### Summary
Đại diện cho phiên làm việc Database của `Module.Catalog`, hiện tại thiết lập schema mặc định `"catalog"` cho toàn bộ bảng sẽ thêm ở Giai đoạn 1.

#### Giải thích Syntax chi tiết
- `public class CatalogDbContext : DbContext`: Kế thừa lớp `DbContext` của Entity Framework Core để có tính năng truy vấn LINQ, theo dõi thay đổi và Migration.
- `public CatalogDbContext(DbContextOptions<CatalogDbContext> options) : base(options)`:
  - `DbContextOptions<CatalogDbContext>`: Dùng **Generic `<T>`** để đánh dấu cấu hình này là của riêng `CatalogDbContext` (không nhầm với `OrderDbContext` khi đăng ký DI).
  - `: base(options)`: Chuyển tiếp biến `options` lên cho constructor của lớp cha `DbContext` xử lý.
- `protected override void OnModelCreating(ModelBuilder modelBuilder)`:
  - `protected`: Chỉ lớp này và lớp con kế thừa mới gọi được.
  - `override`: Ghi đè phương thức cấu hình mô hình bảng của lớp cha `DbContext`.
- `modelBuilder.HasDefaultSchema("catalog");`: Chỉ định schema mặc định trong PostgreSQL là `"catalog"`.

---

## PHẦN 3: `Module.Order` (Phân hệ Đơn hàng, Công nợ & Nhân sự Auth)

---

### 3.1. `Module.Order/Domain/Enum/SalaryType.cs`

#### Mục đích tồn tại
Phân loại hình thức trả lương cho nhân sự xưởng (lương tháng cố định hay tính theo ngày công thực tế), phục vụ bảng `AppUsers` và tính bảng lương `S5-HKD` ở Giai đoạn sau.

#### Ví dụ thực tế
Thợ chính ăn lương cứng theo tháng (`Monthly = 1`), thợ phụ thời vụ tính công theo ngày làm việc (`Daily = 2`).

#### Code
```csharp
using System;
using System.Collections.Generic;
using System.Text;

namespace Module.Order.Domain.Enum
{
    public enum SalaryType
    {
        Monthly = 1,
        Daily = 2
    }
}
```

#### Summary
Kiểu liệt kê định nghĩa 2 hình thức tính lương: `Monthly` (theo tháng) và `Daily` (theo ngày).

#### Giải thích Syntax chi tiết
- `public enum SalaryType`: Giống `UserRole`, định nghĩa tập hợp giá trị cố định (`1` và `2`) để tránh gõ sai chuỗi khi tính bảng lương.

---

### 3.2. `Module.Order/Domain/Entities/AppUser.cs`

#### Mục đích tồn tại
Là **Entity** đại diện cho 1 dòng dữ liệu trong bảng `order."AppUsers"`. Chứa tài khoản đăng nhập, mật khẩu đã băm (`PasswordHash`), vai trò (`Role`), trạng thái hoạt động (`IsActive`), và `SecurityStamp` để thu hồi JWT ngay lập tức khi cần.

#### Ví dụ thực tế
Giống như **hồ sơ nhân viên** lưu trong tủ khóa: ghi rõ tên đăng nhập, mật khẩu đã mã hóa (không ai đọc được mật khẩu gốc), chức vụ, lương cơ bản, và một **mã số thẻ từ hiện tại (`SecurityStamp`)**. Nếu nhân viên nghỉ việc, chủ tiệm chỉ cần bấm khóa hồ sơ (`IsActive = false`) + đổi mã số thẻ từ là thẻ cũ tự động hết tác dụng.

#### Code
```csharp
using Module.Order.Domain.Enum;
using Shared.Kernel;
using System;
using System.Collections.Generic;
using System.Text;

namespace Module.Order.Domain.Entities
{
    public class AppUser
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public required string Username { get; set; }
        public required string PasswordHash { get; set; }
        public required string FullName { get; set; }
        public string? Phone { get; set; }
        public UserRole Role { get; set; } = UserRole.Staff;
        public decimal BaseSalary { get; set; }
        public SalaryType SalaryType { get; set; } = SalaryType.Monthly;
        public bool IsActive { get; set; } = true;
        public string SecurityStamp { get; set; } = Guid.NewGuid().ToString("N");
        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
        public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    }
}
```

#### Summary
Entity ánh xạ bảng `AppUsers` lưu thông tin tài khoản, phân quyền RBAC, lương cơ bản và dấu bảo mật `SecurityStamp` của từng nhân viên.

#### Giải thích Syntax chi tiết
- `public Guid Id { get; set; } = Guid.NewGuid();`: Khóa chính dạng UUID 128-bit, tự sinh mã mới mỗi khi `new AppUser` (an toàn hơn ID số `1, 2, 3` dễ bị đoán).
- `public required string Username { get; set; }`: Từ khóa `required` ép buộc code gọi tạo User phải điền `Username`, `PasswordHash`, `FullName` — quên là báo lỗi biên dịch ngay.
- `public decimal BaseSalary { get; set; }`: Bắt buộc dùng `decimal` (không dùng `double` hay `float`) cho mọi con số tiền tệ để không bao giờ bị sai số lẻ thập phân.
- `Guid.NewGuid().ToString("N")`: Sinh chuỗi Guid 32 ký tự viết liền không có dấu gạch nối `-` (nhờ format `"N"`).
- `DateTimeOffset.UtcNow`: Mốc thời gian chuẩn quốc tế UTC kèm thông tin múi giờ, tương thích chuẩn với cột `timestamptz` của PostgreSQL.
- `public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();`: **Navigation Property** biểu diễn quan hệ **1 User có nhiều RefreshToken**; khởi tạo sẵn danh sách rỗng để tránh lỗi null.

---

### 3.3. `Module.Order/Domain/Entities/RefreshToken.cs`

#### Mục đích tồn tại
Access Token (JWT) chỉ sống **15 phút** để giảm rủi ro nếu bị lộ. Để người dùng (nhất là thợ đứng máy) không phải đăng nhập lại mỗi 15 phút, hệ thống cấp thêm **Refresh Token** sống **7 ngày** và lưu bản băm (`TokenHash`) vào bảng này. Mỗi lần đổi Access Token mới, token cũ bị đánh dấu thu hồi (`RevokedAt`) và đổi sang token mới (**Refresh Token Rotation**).

#### Ví dụ thực tế
Access Token là **vé vào cửa có hạn 15 phút**. Refresh Token giống như **cuống vé đổi vé mới** ở quầy tiếp tân: mỗi lần mang cuống vé cũ ra đổi lấy vé 15 phút mới, tiếp tân gạch chéo bỏ cuống cũ (`RevokedAt`), ghi lại số seri cuống mới (`ReplacedByTokenHash`), và đưa bạn cuống mới. Nếu kẻ trộm lấy cắp cuống cũ mang ra đổi lại lần nữa $\rightarrow$ bị từ chối ngay!

#### Code
```csharp
using System;
using System.Collections.Generic;
using System.Text;

namespace Module.Order.Domain.Entities
{
    public class RefreshToken
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid UserId { get; set; }
        public required string TokenHash { get; set; }
        public DateTimeOffset ExpiresAt { get; set; }
        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
        public DateTimeOffset? RevokedAt { get; set; }
        public string? ReplacedByTokenHash { get; set; }
        public AppUser User { get; set; } = null!;
        public bool IsExpired => DateTimeOffset.UtcNow >= ExpiresAt;
        public bool IsRevoked => RevokedAt is not null;
        public bool IsActive => !IsRevoked && !IsExpired;
    }
}
```

#### Summary
Entity ánh xạ bảng `RefreshTokens` quản lý vòng đời gia hạn phiên đăng nhập, theo dõi trạng thái thu hồi/hết hạn và hỗ trợ cơ chế Rotation.

#### Giải thích Syntax chi tiết
- `public DateTimeOffset? RevokedAt { get; set; }`: Dấu `?` trên kiểu giá trị (`Nullable<DateTimeOffset>`) cho phép `RevokedAt` mang giá trị `null` khi token chưa bị thu hồi.
- `public AppUser User { get; set; } = null!;`:
  - Navigation Property trỏ ngược về `AppUser`.
  - `= null!;`: Toán tử **Null-forgiving (`!`)** bảo trình biên dịch rằng *"EF Core sẽ tự nạp `User` lúc truy vấn DB, đừng cảnh báo null tại đây"*.
- `public bool IsExpired => DateTimeOffset.UtcNow >= ExpiresAt;`: **Computed Property** (chỉ đọc, tính động mỗi lần gọi nhờ dấu `=>`), không lưu thành cột trong DB.
- `public bool IsRevoked => RevokedAt is not null;`: Pattern matching `is not null` kiểm tra xem đã có mốc thời gian thu hồi chưa.

---

### 3.4. `Module.Order/Application/Abstractions/IJwtTokenService.cs`

#### Mục đích tồn tại
Định nghĩa giao diện xử lý Token cho `Module.Order` sử dụng.
Tại sao không viết code tạo JWT thẳng trong `Module.Order`? Vì để tạo JWT cần gói thư viện `System.IdentityModel.Tokens.Jwt` (đã cài sẵn ở `StoreManager.Api`). Tách ra Interface giúp `Module.Order` **sạch sẽ, nhẹ cân** và dễ viết Unit Test giả lập (mock) sau này.

#### Ví dụ thực tế
`Module.Order` chỉ cần biết **"có cái máy in vé tên là `IJwtTokenService` với 3 nút bấm: In vé 15p, In cuống vé 7 ngày, và Mã hóa cuống vé"** — còn bên trong máy in dùng mực gì thì `StoreManager.Api` lo.

#### Code
```csharp
using Module.Order.Domain.Entities;

namespace Module.Order.Application.Abstractions;

public interface IJwtTokenService
{
    string GenerateAccessToken(AppUser user);
    string GenerateRefreshToken();
    string HashToken(string rawToken);
}
```

#### Summary
Interface khai báo 3 hành động: sinh chuỗi JWT Access Token, sinh chuỗi Refresh Token ngẫu nhiên, và băm Refresh Token thành chuỗi Hash để lưu DB.

#### Giải thích Syntax chi tiết
- `string GenerateAccessToken(AppUser user);`: Nhận vào `AppUser`, trả về chuỗi JWT (`string`).
- `string GenerateRefreshToken();`: Không cần đầu vào, trả về chuỗi ngẫu nhiên bảo mật.
- `string HashToken(string rawToken);`: Nhận chuỗi thô, trả về chuỗi đã băm 1 chiều (SHA-256).

---

### 3.5. `Module.Order/Application/DTOs/AuthDtos.cs`

#### Mục đích tồn tại
Đóng gói dữ liệu trao đổi giữa React FE và API Auth.
**Nguyên tắc vàng:** Tuyệt đối **không bao giờ** nhận thẳng hay trả thẳng Entity (`AppUser`) ra ngoài API! Nếu trả thẳng `AppUser`, kẻ xấu hoặc người xem Network tab sẽ thấy cả `PasswordHash`, `SecurityStamp`, `BaseSalary`! DTO giúp lọc đúng những gì cần nhận và cần trả.

#### Ví dụ thực tế
Khi khách đặt đồ, bạn đưa cho khách **tờ biên nhận (`AuthResponse`)** chỉ ghi Tên, Chức vụ, Vé vào cửa — chứ không đưa cả **hồ sơ nhân sự gốc (`AppUser`)** có ghi lương tháng và mật khẩu của người ta.

#### Code
```csharp
namespace Module.Order.Application.DTOs;

public sealed record LoginRequest(string Username, string Password);

public sealed record RefreshTokenRequest(string RefreshToken);

public sealed record UpdateUserStatusRequest(bool IsActive);

public sealed record UserInfoDto(Guid Id, string Username, string FullName, string Role);

public sealed record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTimeOffset ExpiresAt,
    UserInfoDto User);
```

#### Summary
Khai báo 5 DTO bất biến cho luồng xác thực: Request đăng nhập, Request làm mới/đăng xuất, Request khóa/mở tài khoản, thông tin User rút gọn và Response trả cặp token.

#### Giải thích Syntax chi tiết
- `public sealed record LoginRequest(string Username, string Password);`:
  - **Positional Record**: Cú pháp viết tắt cực gọn của C#, tự sinh constructor và các property chỉ đọc (`init`). Rất chuẩn cho DTO vì DTO chỉ dùng để vận chuyển dữ liệu chứ không sửa đổi linh tinh trên đường đi.
  - `sealed`: Khóa không cho class/record khác kế thừa lại.

---

### 3.6. `Module.Order/Infrastructure/OrderDbContext.cs`

#### Mục đích tồn tại
Cầu nối EF Core của riêng `Module.Order`, ép toàn bộ bảng nằm trong schema `"order"`, đồng thời cấu hình chi tiết cho từng bảng (độ dài tối đa của chuỗi, cột nào không được trùng, cột tiền tệ lấy mấy số thập phân, khóa ngoại nối bảng nào).

#### Ví dụ thực tế
Là **bản thiết kế chi tiết cho Sổ Quầy Thu Ngân & Nhân Sự**: quy định rõ `Username` không được trùng, `BaseSalary` phải giữ đúng 2 số lẻ thập phân (`decimal(18, 2)`), `Role` khi ghi xuống DB thì ghi hẳn chữ `"Admin"`/`"Staff"` cho dễ đọc thay vì số `1`/`2`.

#### Code
```csharp
using Microsoft.EntityFrameworkCore;
using Module.Order.Domain.Entities;

namespace Module.Order.Infrastructure;

public class OrderDbContext : DbContext
{
    public OrderDbContext(DbContextOptions<OrderDbContext> options) : base(options)
    {
    }

    public DbSet<AppUser> AppUsers => Set<AppUser>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("order");

        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.ToTable("AppUsers");
            entity.HasKey(u => u.Id);

            entity.HasIndex(u => u.Username).IsUnique();
            entity.Property(u => u.Username).HasMaxLength(50).IsRequired();
            entity.Property(u => u.PasswordHash).HasMaxLength(255).IsRequired();
            entity.Property(u => u.FullName).HasMaxLength(100).IsRequired();
            entity.Property(u => u.Phone).HasMaxLength(20);
            entity.Property(u => u.SecurityStamp).HasMaxLength(64).IsRequired();

            entity.Property(u => u.Role).HasConversion<string>().HasMaxLength(20);
            entity.Property(u => u.SalaryType).HasConversion<string>().HasMaxLength(20);
            entity.Property(u => u.BaseSalary).HasPrecision(18, 2);
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.ToTable("RefreshTokens");
            entity.HasKey(t => t.Id);

            entity.HasIndex(t => t.TokenHash).IsUnique();
            entity.Property(t => t.TokenHash).HasMaxLength(128).IsRequired();
            entity.Property(t => t.ReplacedByTokenHash).HasMaxLength(128);

            entity.Ignore(t => t.IsExpired);
            entity.Ignore(t => t.IsRevoked);
            entity.Ignore(t => t.IsActive);

            entity.HasOne(t => t.User)
                  .WithMany(u => u.RefreshTokens)
                  .HasForeignKey(t => t.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
```

#### Summary
Khai báo `DbSet` cho `AppUsers` và `RefreshTokens`, cấu hình Fluent API về ràng buộc Unique Index, độ dài chuỗi, Enum dạng string, `decimal(18, 2)` cho lương và quan hệ 1-N giữa User với RefreshToken.

#### Giải thích Syntax chi tiết
- `public DbSet<AppUser> AppUsers => Set<AppUser>();`: Khai báo bảng `AppUsers` để viết câu truy vấn LINQ. Dùng `=> Set<AppUser>()` để tránh lỗi cảnh báo null của compiler.
- `entity.HasIndex(u => u.Username).IsUnique();`: Tạo chỉ mục duy nhất trong PostgreSQL — đảm bảo 2 người không thể đăng ký cùng một `Username`.
- `entity.Property(u => u.Role).HasConversion<string>()`: Ép EF Core tự động chuyển Enum thành chữ (`"Admin"`, `"Staff"`, `"Accountant"`) khi lưu xuống PostgreSQL và chuyển ngược lại thành Enum khi đọc lên.
- `entity.Property(u => u.BaseSalary).HasPrecision(18, 2);`: Quy định cột DB là `numeric(18, 2)` đúng chuẩn tiền tệ trong `06-CODING-STANDARDS.md`.
- `entity.Ignore(t => t.IsExpired);`: Báo EF Core bỏ qua 3 thuộc tính tính toán (`IsExpired`, `IsRevoked`, `IsActive`), không tạo cột dư thừa trong PostgreSQL.
- `entity.HasOne(t => t.User).WithMany(u => u.RefreshTokens).HasForeignKey(t => t.UserId).OnDelete(DeleteBehavior.Cascade);`: Thiết lập khóa ngoại `UserId` cho quan hệ **1 User - nhiều RefreshToken**; `Cascade` nghĩa là nếu xóa User thì các token của User đó cũng tự xóa theo.

---

## PHẦN 4: `StoreManager.Api` (Hạ tầng thực thi, Bảo mật & API Endpoints)

---

### 4.1. `StoreManager.Api/Infrastructure/UnitOfWork.cs`

#### Mục đích tồn tại
Đây là **"bộ máy thật"** thực thi hợp đồng `IUnitOfWork`. Vì `StoreManager.Api` là nơi duy nhất nhìn thấy cả `CatalogDbContext` lẫn `OrderDbContext`, `UnitOfWork` nhận vào **1 `NpgsqlConnection` chung** của HTTP Request hiện tại, mở **1 `DbTransaction` duy nhất**, rồi gắn chung cái transaction đó cho cả 2 `DbContext`.

#### Ví dụ thực tế
Khi khách chốt đơn mua hàng + công gia công:
- `BeginTransactionAsync()`: Kéo cả 2 anh Thủ kho (`CatalogDbContext`) và Thu ngân (`OrderDbContext`) ngồi vào cùng 1 bàn, mở 1 tờ nháp chung.
- Cả 2 cùng ghi vào tờ nháp.
- `CommitAsync()`: Hai anh ghi xong hết không lỗi gì $\rightarrow$ cùng ký tên đóng dấu lưu chính thức xuống DB cùng một khoảnh khắc!
- `RollbackAsync()`: Một trong hai anh làm lỗi $\rightarrow$ xé bỏ tờ nháp, không ai bị mất hàng hay lệch tiền.

#### Code
```csharp
using Module.Catalog.Infrastructure;
using Module.Order.Infrastructure;
using Npgsql;
using Shared.Kernel.Abstractions;
using System.Data;
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
namespace StoreManager.Api.Infrastructure
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly NpgsqlConnection _connection;
        private readonly CatalogDbContext _catalogDb;
        private readonly OrderDbContext _orderDb;
        private DbTransaction? _transaction;
        public UnitOfWork(
            NpgsqlConnection connection,
            CatalogDbContext catalogDb,
            OrderDbContext orderDb)
        {
            _connection = connection;
            _catalogDb = catalogDb;
            _orderDb = orderDb;
        }
        public DbConnection Connection => _connection;
        public DbTransaction? CurrentTransaction => _transaction;
        public async Task BeginTransactionAsync(CancellationToken cancellationToken = default)
        {
            if (_transaction is not null) return;
            if (_connection.State != ConnectionState.Open)
                await _connection.OpenAsync(cancellationToken);
            _transaction = await _connection.BeginTransactionAsync(cancellationToken);
            // Gắn chung 1 Transaction cho cả 2 DbContext
            await _catalogDb.Database.UseTransactionAsync(_transaction, cancellationToken);
            await _orderDb.Database.UseTransactionAsync(_transaction, cancellationToken);
        }
        public async Task CommitAsync(CancellationToken cancellationToken = default)
        {
            if (_transaction is null) return;
            await _catalogDb.SaveChangesAsync(cancellationToken);
            await _orderDb.SaveChangesAsync(cancellationToken);
            await _transaction.CommitAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
        public async Task RollbackAsync(CancellationToken cancellationToken = default)
        {
            if (_transaction is null) return;
            await _transaction.RollbackAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
        public async ValueTask DisposeAsync()
        {
            if (_transaction is not null)
                await _transaction.DisposeAsync();
            await _connection.DisposeAsync();
        }
    }
}
```

#### Summary
Quản lý vòng đời kết nối PostgreSQL và chia sẻ chung một `DbTransaction` giữa `CatalogDbContext` và `OrderDbContext` để đảm bảo tính toàn vẹn ACID liên module.

#### Giải thích Syntax chi tiết
- `private readonly NpgsqlConnection _connection;`: `readonly` chỉ cho phép gán 1 lần duy nhất trong constructor. Quy ước biến `private` có dấu `_` ở đầu.
- `public DbConnection Connection => _connection;`: **Expression-bodied property**, viết gọn thay cho `{ get { return _connection; } }`.
- `if (_transaction is not null) return;`: **Guard Clause** — nếu transaction đã mở rồi thì thoát ngay, tránh mở chồng chéo.
- `await _catalogDb.Database.UseTransactionAsync(_transaction, cancellationToken);`: Extension method của EF Core, ép `CatalogDbContext` dùng ké transaction đang mở thay vì tự tạo transaction riêng.
- `public async ValueTask DisposeAsync()`: Hàm dọn dẹp bắt buộc của `IAsyncDisposable`. Trả về `ValueTask` (nhẹ RAM hơn `Task` khi hoàn thành nhanh) để ASP.NET Core tự động dọn transaction và đóng kết nối DB cuối mỗi HTTP Request.

---

### 4.2. `StoreManager.Api/Infrastructure/Auth/JwtTokenService.cs`

#### Mục đích tồn tại
Đây là **"cỗ máy in vé và băm mã thật"** thực thi `IJwtTokenService`. Nhiệm vụ:
1. Gói thông tin nhân viên (`Id`, `Username`, `Role`, `security_stamp`) vào JWT và ký bằng thuật toán HMAC-SHA256.
2. Tạo chuỗi Refresh Token ngẫu nhiên khó đoán.
3. Băm Refresh Token bằng SHA-256 trước khi cất vào DB (đề phòng lỡ lộ bảng `RefreshTokens` thì kẻ xấu cũng không dùng được token thô).

#### Ví dụ thực tế
Khi bạn đăng nhập thành công, anh bảo vệ dùng con dấu bí mật của xưởng đóng vào tấm vé JWT có ghi: *"Anh Tùng - Thợ máy (`Staff`) - Thẻ số `abc123` - Hết hạn sau 15 phút"*. Nếu ai sửa chữ `Staff` thành `Admin` trên vé, chữ ký số sẽ sai bét và bị đá văng ngay ở cửa API.

#### Code
```csharp
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Module.Order.Application.Abstractions;
using Module.Order.Domain.Entities;
using Shared.Kernel.Auth;

namespace StoreManager.Api.Infrastructure.Auth;

public class JwtTokenService(IOptions<JwtOptions> jwtOptions) : IJwtTokenService
{
    private readonly JwtOptions _settings = jwtOptions.Value;

    public string GenerateAccessToken(AppUser user)
    {
        Claim[] userClaims =
        [
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.UniqueName, user.Username),
            new(ClaimTypes.Role, user.Role.ToString()),
            new("security_stamp", user.SecurityStamp),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        ];

        var keyBytes = Encoding.UTF8.GetBytes(_settings.SecretKey);
        var signingKey = new SymmetricSecurityKey(keyBytes);
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var jwt = new JwtSecurityToken(
            issuer: _settings.Issuer,
            audience: _settings.Audience,
            claims: userClaims,
            expires: DateTime.UtcNow.AddMinutes(_settings.AccessTokenMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(jwt);
    }

    public string GenerateRefreshToken()
    {
        Span<byte> buffer = stackalloc byte[64];
        RandomNumberGenerator.Fill(buffer);
        return Convert.ToBase64String(buffer);
    }

    public string HashToken(string rawToken)
    {
        var inputBytes = Encoding.UTF8.GetBytes(rawToken);
        var digest = SHA256.HashData(inputBytes);
        return Convert.ToHexString(digest);
    }
}
```

#### Summary
Triển khai tạo JWT Access Token (hạn 15 phút chứa `Role` và `security_stamp`), tạo Refresh Token ngẫu nhiên chuẩn mật mã và băm SHA-256.

#### Giải thích Syntax chi tiết
- `public class JwtTokenService(IOptions<JwtOptions> jwtOptions) : IJwtTokenService`: **Primary Constructor** (C# 12+), tiêm `IOptions<JwtOptions>` thẳng trên dòng khai báo class.
- `Claim[] userClaims = [ new(...), ... ];`:
  - `[ ... ]`: **Collection Expression** (C# 12+), viết gọn thay cho `new Claim[] { ... }`.
  - `new(...)`: **Target-typed `new`** (C# 9+), trình biên dịch tự suy ra là `new Claim(...)`.
- `issuer: _settings.Issuer, ...`: **Named Arguments** — ghi rõ tên tham số để tránh truyền nhầm thứ tự.
- `Span<byte> buffer = stackalloc byte[64];`: Cấp phát 64 byte trực tiếp trên **Stack** (không tốn bộ nhớ Heap, không làm mệt Garbage Collector — cực kỳ tốt cho VPS 2GB RAM).
- `SHA256.HashData(inputBytes)` & `Convert.ToHexString(digest)`: Băm 1 chiều thành 32 byte rồi chuyển thành chuỗi Hex 64 ký tự viết hoa.

---

### 4.3. `StoreManager.Api/Infrastructure/Auth/SecurityStampValidator.cs`

#### Mục đích tồn tại
**Điểm yếu cố hữu của JWT:** JWT không lưu ở Server, nên nếu anh Tùng vừa bị đuổi việc và Admin bấm khóa tài khoản (`IsActive = false`), thì cái JWT 15 phút anh Tùng đang cầm trong máy vẫn còn hợp lệ cho tới khi hết 15 phút!
`SecurityStampValidator` giải quyết dứt điểm lỗ hổng này bằng cách: mỗi request gửi lên đều đối chiếu nhanh `security_stamp` trong JWT với DB — **và để không làm chậm DB mỗi lần bấm nút, kết quả được cache trên RAM 2 phút bằng `IMemoryCache`**. Khi Admin bấm khóa tài khoản ở `AuthController`, cache của người đó bị xóa ngay $\rightarrow$ bị chặn lập tức (và ở mọi trường hợp khác cũng bị chặn tối đa sau $\le 2$ phút).

#### Ví dụ thực tế
Thay vì mỗi lần nhân viên bước qua cửa bảo vệ phải chạy vào phòng nhân sự lục hồ sơ gốc (tốn thời gian DB), anh bảo vệ dán **tờ giấy nhớ trên bàn (Cache 2 phút)** ghi: *"Tùng - Đang làm - Mã thẻ `abc123`"*. Cứ 2 phút anh bảo vệ kiểm tra lại phòng nhân sự 1 lần; hoặc hễ sếp gọi điện báo *"Đuổi Tùng rồi!"*, anh bảo vệ xé ngay tờ giấy nhớ đó (`cache.Remove`) để chặn Tùng ngay tức khắc.

#### Code
```csharp
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Module.Order.Infrastructure;

namespace StoreManager.Api.Infrastructure.Auth;

public static class SecurityStampValidator
{
    private sealed record UserSecurityState(bool IsActive, string SecurityStamp);

    public static string GetCacheKey(Guid userId) => $"sec_stamp:{userId}";

    public static async Task ValidateAsync(TokenValidatedContext context)
    {
        var sub = context.Principal?.FindFirstValue(JwtRegisteredClaimNames.Sub)
                  ?? context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
        var tokenStamp = context.Principal?.FindFirstValue("security_stamp");

        if (!Guid.TryParse(sub, out var userId) || string.IsNullOrEmpty(tokenStamp))
        {
            context.Fail("Token thiếu thông tin xác thực.");
            return;
        }

        var cache = context.HttpContext.RequestServices.GetRequiredService<IMemoryCache>();
        var cacheKey = GetCacheKey(userId);

        var userState = await cache.GetOrCreateAsync(cacheKey, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(2);

            var db = context.HttpContext.RequestServices.GetRequiredService<OrderDbContext>();
            return await db.AppUsers
                .AsNoTracking()
                .Where(u => u.Id == userId)
                .Select(u => new UserSecurityState(u.IsActive, u.SecurityStamp))
                .FirstOrDefaultAsync(context.HttpContext.RequestAborted);
        });

        if (userState is null || !userState.IsActive || userState.SecurityStamp != tokenStamp)
        {
            context.Fail("Tài khoản đã bị khóa hoặc token đã bị thu hồi.");
        }
    }
}
```

#### Summary
Hàm hook vào sự kiện `OnTokenValidated` của `JwtBearer`, kiểm tra `IsActive` và `SecurityStamp` của người dùng thông qua `IMemoryCache` (TTL 2 phút) để thu hồi quyền truy cập của JWT cũ ngay khi tài khoản bị khóa.

#### Giải thích Syntax chi tiết
- `private sealed record UserSecurityState(bool IsActive, string SecurityStamp);`: Tạo kiểu dữ liệu nhỏ gọn chỉ chứa đúng 2 trường cần thiết để cất trong RAM Cache cho nhẹ bộ nhớ.
- `public static string GetCacheKey(Guid userId) => $"sec_stamp:{userId}";`: **String Interpolation (`$"..."`)** tạo key cache thống nhất cho cả lúc đọc (`SecurityStampValidator`) và lúc xóa (`AuthController`).
- `context.Principal?.FindFirstValue(...) ?? ...`: Dùng `?.` để tránh crash nếu null, và `??` để tìm dự phòng ở `ClaimTypes.NameIdentifier` (vì mặc định `JwtBearer` có thể map `sub` sang `NameIdentifier`).
- `Guid.TryParse(sub, out var userId)`: Vừa kiểm tra chuỗi `sub` có đúng định dạng `Guid` không, vừa khai báo và gán biến `userId` ngay tại chỗ (`out var`).
- `await cache.GetOrCreateAsync(cacheKey, async entry => { ... })`: Nếu key có trong RAM thì trả ra luôn; nếu hết hạn 2 phút hoặc chưa có thì chạy hàm lambda bên trong để query PostgreSQL và lưu lại đúng 2 phút (`AbsoluteExpirationRelativeToNow`).
- `.AsNoTracking().Select(...)`: Tối ưu EF Core — chỉ đọc 2 cột `IsActive` & `SecurityStamp`, không theo dõi thay đổi và không kéo cột `PasswordHash` lên RAM.

---

### 4.4. `StoreManager.Api/Controllers/AuthController.cs`

#### Mục đích tồn tại
Là "quầy giao dịch xác thực" tiếp nhận trực tiếp các HTTP Request liên quan đến đăng nhập, gia hạn phiên, đăng xuất và khóa/mở tài khoản nhân viên từ React FE.

#### Ví dụ thực tế
- `POST /api/v1/auth/login`: Nhân viên đọc tên + mật khẩu $\rightarrow$ kiểm tra khớp BCrypt $\rightarrow$ cấp vé 15p + cuống vé 7 ngày.
- `POST /api/v1/auth/refresh`: Hết 15p, app FE tự động mang cuống vé 7 ngày ra đổi lấy cặp mới (xoay vòng token để chống trộm).
- `POST /api/v1/auth/logout`: Nhân viên bấm đăng xuất $\rightarrow$ gạch bỏ cuống vé đó trong DB.
- `PATCH /api/v1/users/{id}/status`: Chủ xưởng (`AdminOnly`) khóa tài khoản nhân viên nghỉ việc $\rightarrow$ đổi `SecurityStamp` + xé giấy nhớ cache $\rightarrow$ văng ra ngoài ngay!

#### Code
```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using Module.Order.Application.Abstractions;
using Module.Order.Application.DTOs;
using Module.Order.Domain.Entities;
using Module.Order.Infrastructure;
using Shared.Kernel.Auth;
using StoreManager.Api.Infrastructure.Auth;

namespace StoreManager.Api.Controllers;

[ApiController]
[Route("api/v1")]
public class AuthController(
    OrderDbContext orderDb,
    IJwtTokenService jwtService,
    IOptions<JwtOptions> jwtOptions,
    IMemoryCache cache) : ControllerBase
{
    private readonly JwtOptions _jwt = jwtOptions.Value;

    [AllowAnonymous]
    [HttpPost("auth/login")]
    public async Task<ActionResult<AuthResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken ct)
    {
        var user = await orderDb.AppUsers
            .FirstOrDefaultAsync(u => u.Username == request.Username, ct);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return Unauthorized(new { message = "Sai tên đăng nhập hoặc mật khẩu." });

        if (!user.IsActive)
            return Unauthorized(new { message = "Tài khoản đã bị khóa." });

        var accessToken = jwtService.GenerateAccessToken(user);
        var rawRefreshToken = jwtService.GenerateRefreshToken();

        orderDb.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = jwtService.HashToken(rawRefreshToken),
            ExpiresAt = DateTimeOffset.UtcNow.AddDays(_jwt.RefreshTokenDays)
        });
        await orderDb.SaveChangesAsync(ct);

        return Ok(new AuthResponse(
            accessToken,
            rawRefreshToken,
            DateTimeOffset.UtcNow.AddMinutes(_jwt.AccessTokenMinutes),
            new UserInfoDto(user.Id, user.Username, user.FullName, user.Role.ToString())));
    }

    [AllowAnonymous]
    [HttpPost("auth/refresh")]
    public async Task<ActionResult<AuthResponse>> Refresh(
        [FromBody] RefreshTokenRequest request,
        CancellationToken ct)
    {
        var tokenHash = jwtService.HashToken(request.RefreshToken);
        var existingToken = await orderDb.RefreshTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash, ct);

        if (existingToken is null || !existingToken.IsActive || !existingToken.User.IsActive)
            return Unauthorized(new { message = "Refresh token không hợp lệ hoặc đã hết hạn." });

        var newRawRefreshToken = jwtService.GenerateRefreshToken();
        var newTokenHash = jwtService.HashToken(newRawRefreshToken);

        // Refresh Token Rotation: thu hồi token cũ, cấp token mới
        existingToken.RevokedAt = DateTimeOffset.UtcNow;
        existingToken.ReplacedByTokenHash = newTokenHash;

        orderDb.RefreshTokens.Add(new RefreshToken
        {
            UserId = existingToken.UserId,
            TokenHash = newTokenHash,
            ExpiresAt = DateTimeOffset.UtcNow.AddDays(_jwt.RefreshTokenDays)
        });
        await orderDb.SaveChangesAsync(ct);

        var accessToken = jwtService.GenerateAccessToken(existingToken.User);
        return Ok(new AuthResponse(
            accessToken,
            newRawRefreshToken,
            DateTimeOffset.UtcNow.AddMinutes(_jwt.AccessTokenMinutes),
            new UserInfoDto(
                existingToken.User.Id,
                existingToken.User.Username,
                existingToken.User.FullName,
                existingToken.User.Role.ToString())));
    }

    [AllowAnonymous]
    [HttpPost("auth/logout")]
    public async Task<IActionResult> Logout(
        [FromBody] RefreshTokenRequest request,
        CancellationToken ct)
    {
        var tokenHash = jwtService.HashToken(request.RefreshToken);
        var existingToken = await orderDb.RefreshTokens
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash, ct);

        if (existingToken is not null && existingToken.RevokedAt is null)
        {
            existingToken.RevokedAt = DateTimeOffset.UtcNow;
            await orderDb.SaveChangesAsync(ct);
        }

        return NoContent();
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPatch("users/{id:guid}/status")]
    public async Task<IActionResult> UpdateUserStatus(
        Guid id,
        [FromBody] UpdateUserStatusRequest request,
        CancellationToken ct)
    {
        var user = await orderDb.AppUsers.FirstOrDefaultAsync(u => u.Id == id, ct);
        if (user is null)
            return NotFound(new { message = "Không tìm thấy người dùng." });

        user.IsActive = request.IsActive;
        user.SecurityStamp = Guid.NewGuid().ToString("N");

        await orderDb.SaveChangesAsync(ct);
        cache.Remove(SecurityStampValidator.GetCacheKey(user.Id));

        return NoContent();
    }
}
```

#### Summary
Controller quản lý 4 API Auth theo chuẩn `docs/05-API.md`: `login`, `refresh` (Rotation), `logout` và `users/{id}/status` (chỉ Admin được gọi, tự xóa cache `SecurityStamp`).

#### Giải thích Syntax chi tiết
- `[ApiController]` & `[Route("api/v1")]`: Bật tự động kiểm tra JSON hợp lệ cho Web API và gắn tiền tố URL `/api/v1`.
- `[AllowAnonymous]` vs `[Authorize(Policy = AuthPolicies.AdminOnly)]`:
  - `[AllowAnonymous]`: Cho phép truy cập khi chưa đăng nhập.
  - `[Authorize(Policy = ...)]`: Phải có JWT hợp lệ **và** đúng vai trò `Admin` mới chạy được hàm, nếu không ASP.NET trả `401` hoặc `403`.
- `[HttpPatch("users/{id:guid}/status")]`: `{id:guid}` là **Route Constraint** — lọc ngay từ URL, chỉ chấp nhận `id` đúng định dạng `Guid`.
- `[FromBody]`: Đọc dữ liệu JSON từ thân HTTP Request đổ vào biến `request`.
- `Task<ActionResult<AuthResponse>>`: Vừa trả được mã lỗi (`Unauthorized`, `NotFound`), vừa trả được JSON chuẩn `AuthResponse` (`Ok(...)`).
- `new { message = "..." }`: **Anonymous Type** — tạo nhanh object JSON báo lỗi mà không cần tạo thêm file class.
- `.Include(t => t.User)`: **Eager Loading** — bảo EF Core `JOIN` luôn bảng `AppUsers` trong cùng 1 câu SQL để dùng ngay `existingToken.User`.
- `return NoContent();`: Trả HTTP `204` (thành công, không cần gửi dữ liệu về).

---

### 4.5. `StoreManager.Api/Program.cs`

#### Mục đích tồn tại
Là **bộ não khởi động** của toàn bộ Backend. Nó làm 2 nhiệm vụ theo đúng thứ tự:
1. **Nửa trên (trước `builder.Build()`):** Lắp ráp toàn bộ "nguyên liệu" vào DI Container (`NpgsqlConnection` dùng chung, 2 `DbContext`, `UnitOfWork`, `JwtOptions`, `IMemoryCache`, xác thực `JwtBearer`, 3 Policy RBAC).
2. **Nửa dưới (sau `builder.Build()`):** Sắp xếp dây chuyền Middleware đón từng HTTP Request đi qua (`HTTPS` $\rightarrow$ `Authentication` kiểm tra vé $\rightarrow$ `Authorization` kiểm tra quyền $\rightarrow$ `MapControllers` đưa vào đúng Controller).

#### Ví dụ thực tế
Nửa trên giống như **tuyển người và sắm máy móc trước giờ mở cửa xưởng** (lúc `builder.Build()` là tiếng chuông báo giờ mở cửa — không tuyển thêm được nữa). Nửa dưới là **quy trình đón khách khi xưởng đang chạy**: khách vào cổng phải đi qua **Bảo vệ xem vé (`UseAuthentication`)** trước, rồi mới qua **Kiểm tra phòng ban được phép vào (`UseAuthorization`)**, cuối cùng mới gặp **Thợ/Thu ngân (`MapControllers`)**.

#### Code
```csharp
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Module.Catalog.Infrastructure;
using Module.Order.Application.Abstractions;
using Module.Order.Infrastructure;
using Npgsql;
using Shared.Kernel;
using Shared.Kernel.Abstractions;
using Shared.Kernel.Auth;
using StoreManager.Api.Infrastructure;
using StoreManager.Api.Infrastructure.Auth;
using StoreManager.Api.Infrastructure.Seed;

namespace StoreManager.Api
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.

            builder.Services.AddControllers();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();

            var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Thiếu ConnectionStrings:DefaultConnection");
            builder.Services.AddScoped(_ => new NpgsqlConnection(connectionString));
            builder.Services.AddDbContext<CatalogDbContext>((sp, opt) =>
            {
                var conn = sp.GetRequiredService<NpgsqlConnection>();
                opt.UseNpgsql(conn, npgsql => npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "catalog"));
            });
            builder.Services.AddDbContext<OrderDbContext>((sp, opt) =>
            {
                var conn = sp.GetRequiredService<NpgsqlConnection>();
                opt.UseNpgsql(conn, npgsql => npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "order"));
            });
            builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

            // 4. Đăng ký Auth, JWT, IMemoryCache và RBAC Policies
            builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
            builder.Services.AddMemoryCache();
            builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();

            var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
                ?? throw new InvalidOperationException("Thiếu cấu hình JwtSettings trong appsettings.json");

            builder.Services
                .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = jwtOptions.Issuer,
                        ValidateAudience = true,
                        ValidAudience = jwtOptions.Audience,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.Zero,
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SecretKey))
                    };

                    options.Events = new JwtBearerEvents
                    {
                        OnTokenValidated = SecurityStampValidator.ValidateAsync
                    };
                });

            builder.Services.AddAuthorizationBuilder()
                .AddPolicy(AuthPolicies.AdminOnly, p => p.RequireRole(nameof(UserRole.Admin)))
                .AddPolicy(AuthPolicies.AdminOrAccountant, p => p.RequireRole(nameof(UserRole.Admin), nameof(UserRole.Accountant)))
                .AddPolicy(AuthPolicies.WorkshopStaff, p => p.RequireRole(nameof(UserRole.Admin), nameof(UserRole.Staff)));

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("FrontendDev", policy =>
                    policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
                          .AllowAnyHeader()
                          .AllowAnyMethod());
            });

            var app = builder.Build();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
                await DatabaseSeeder.SeedAsync(app.Services);
            }
            else
            {
                app.UseHttpsRedirection();
            }

            app.UseCors("FrontendDev");

            app.UseAuthentication();
            app.UseAuthorization();

            app.MapControllers();

            await app.RunAsync();
        }
    }
}
```

#### Summary
Điểm khởi chạy ứng dụng ASP.NET Core: cấu hình DI cho `NpgsqlConnection` dùng chung, 2 `DbContext` tách schema lịch sử migration, `IUnitOfWork`, xác thực JWT + `SecurityStampValidator`, 3 Policy RBAC và thiết lập pipeline middleware.

#### Giải thích Syntax chi tiết
- `?? throw new InvalidOperationException(...)`: Toán tử `??` (**Null-coalescing**) — nếu chuỗi kết nối hoặc cấu hình JWT bị `null` (quên cấu hình), ném lỗi dừng app ngay lúc khởi động để dễ phát hiện.
- `builder.Services.AddScoped(_ => new NpgsqlConnection(connectionString));`:
  - `AddScoped`: Vòng đời theo **từng HTTP Request** (trong cùng 1 request luôn dùng chung đúng 1 kết nối `NpgsqlConnection` này; sang request khác mới tạo cái mới).
  - `_ => ...`: Lambda expression với dấu gạch dưới `_` (**Discard**) vì không cần dùng tham số đầu vào `IServiceProvider`.
- `(sp, opt) => { ... }`: Lambda 2 tham số, dùng `sp.GetRequiredService<NpgsqlConnection>()` để rút đúng kết nối chung vừa đăng ký ở trên, rồi ép lịch sử Migration của từng module vào đúng schema `"catalog"` hoặc `"order"`.
- `builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();`: Nối interface `IUnitOfWork` với class thật `UnitOfWork`. Hễ Controller/Service nào xin `IUnitOfWork`, DI tự tạo `UnitOfWork` đưa vào.
- `ClockSkew = TimeSpan.Zero`: Xóa bỏ 5 phút "du di" mặc định của .NET để token 15 phút là đúng 15 phút hết hạn ngay.
- `OnTokenValidated = SecurityStampValidator.ValidateAsync`: **Method Group Conversion** — truyền tên hàm (không dấu `()`) để làm callback tự chạy mỗi khi token qua được vòng kiểm tra chữ ký.
- `nameof(UserRole.Admin)`: Trả về chuỗi `"Admin"` lúc biên dịch, an toàn hơn tự gõ chuỗi `"Admin"`.
- `app.UseAuthentication();` trước `app.UseAuthorization();`: Bắt buộc phải xác thực danh tính trước rồi mới xét quyền hạn.

---

### 4.6. `StoreManager.Api/Infrastructure/Seed/DatabaseSeeder.cs`

#### Mục đích tồn tại
Khi mới tạo database trống (`workshop_db`), bảng `AppUsers` chưa có bất kỳ tài khoản nào để gọi API `/api/v1/auth/login`. `DatabaseSeeder` tự động chạy `MigrateAsync()` tạo bảng còn thiếu và tạo sẵn 3 tài khoản mẫu (`admin`, `staff1`, `ketoan1`) khi chạy ở môi trường Development.

#### Ví dụ thực tế
Giống như **bộ chìa khóa gốc bàn giao cho chủ tiệm ngày khai trương**: mở xưởng lên là có sẵn 1 chìa Chủ xưởng (`admin`), 1 chìa Thợ (`staff1`), 1 chìa Kế toán (`ketoan1`) để thử nghiệm ngay mọi chức năng phân quyền.

#### Code
```csharp
using Microsoft.EntityFrameworkCore;
using Module.Order.Domain.Entities;
using Module.Order.Domain.Enum;
using Module.Order.Infrastructure;
using Shared.Kernel;

namespace StoreManager.Api.Infrastructure.Seed;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        var orderDb = scope.ServiceProvider.GetRequiredService<OrderDbContext>();

        await orderDb.Database.MigrateAsync();

        if (await orderDb.AppUsers.AnyAsync())
            return;

        AppUser[] defaultUsers =
        [
            new AppUser
            {
                Username = "admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Xuong360@123"),
                FullName = "Chủ Xưởng 360",
                Phone = "0900000001",
                Role = UserRole.Admin,
                BaseSalary = 15_000_000m,
                SalaryType = SalaryType.Monthly,
                IsActive = true
            },
            new AppUser
            {
                Username = "staff1",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Xuong360@123"),
                FullName = "Nguyễn Văn Thợ",
                Phone = "0900000002",
                Role = UserRole.Staff,
                BaseSalary = 8_000_000m,
                SalaryType = SalaryType.Monthly,
                IsActive = true
            },
            new AppUser
            {
                Username = "ketoan1",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Xuong360@123"),
                FullName = "Trần Thị Kế Toán",
                Phone = "0900000003",
                Role = UserRole.Accountant,
                BaseSalary = 10_000_000m,
                SalaryType = SalaryType.Monthly,
                IsActive = true
            }
        ];

        orderDb.AppUsers.AddRange(defaultUsers);
        await orderDb.SaveChangesAsync();
    }
}
```

#### Summary
Lớp helper khởi tạo dữ liệu mẫu ở môi trường Development: tự chạy Migration còn thiếu và nạp 3 user mặc định đại diện cho 3 vai trò (`Admin`, `Staff`, `Accountant`) nếu bảng `AppUsers` đang trống.

#### Giải thích Syntax chi tiết
- `await using var scope = services.CreateAsyncScope();`: Vì `OrderDbContext` có vòng đời `Scoped` (gắn với từng Request), không thể lấy trực tiếp từ `app.Services` (`Root`) lúc khởi động, nên phải mở tạm một `AsyncScope` riêng và tự đóng lại ngay khi xong nhờ `await using`.
- `await orderDb.Database.MigrateAsync();`: Tương đương chạy `Update-Database` bằng code khi app khởi động.
- `if (await orderDb.AppUsers.AnyAsync()) return;`: Kiểm tra xem bảng đã có dòng nào chưa — nếu có rồi thì thoát ngay để tránh seed trùng lặp mỗi lần restart app.
- `15_000_000m`: Dấu gạch dưới `_` (**Digit Separator**) giúp đọc số tiền lớn dễ như dấu chấm phân cách hàng nghìn; chữ `m` ở cuối ép kiểu hằng số thành `decimal` (thay vì `int`).

---

## TỔNG KẾT LUỒNG CHẠY TỪ ĐẦU ĐẾN CUỐI (DỄ NHỚ)

```text
1. React FE gửi Request kèm Header "Authorization: Bearer <JWT>"
        │
        ▼
2. Program.cs (UseAuthentication) ──► Kiểm tra chữ ký HMAC & hạn 15 phút
        │
        ▼
3. SecurityStampValidator ──► Check RAM Cache (2p) / OrderDbContext xem IsActive & SecurityStamp còn khớp không
        │
        ▼
4. Program.cs (UseAuthorization) ──► Kiểm tra Policy RBAC (AdminOnly / AdminOrAccountant / WorkshopStaff)
        │
        ▼
5. Controller (AuthController / OrderController...)
        ├── Chỉ đụng 1 module? ──► Dùng thẳng OrderDbContext hoặc CatalogDbContext
        └── Đụng cả 2 module (Chốt đơn)? ──► Gọi IUnitOfWork (UnitOfWork) gắn chung 1 Transaction ACID!
```

using Microsoft.EntityFrameworkCore;
using Module.Catalog.Domain.Entities;
using Module.Catalog.Domain.Enums;
using Module.Catalog.Infrastructure;
using Module.Order.Domain.Entities;
using Module.Order.Domain.Enum;
using Module.Order.Infrastructure;
using Shared.Kernel;
using Shared.Kernel.Enums;

namespace StoreManager.Api.Infrastructure.Seed;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        var orderDb = scope.ServiceProvider.GetRequiredService<OrderDbContext>();
        var catalogDb = scope.ServiceProvider.GetRequiredService<CatalogDbContext>();

        // 1. Chỉ chạy Migration khi có Migration mới chưa áp dụng
        if ((await orderDb.Database.GetPendingMigrationsAsync()).Any())
            await orderDb.Database.MigrateAsync();

        if ((await catalogDb.Database.GetPendingMigrationsAsync()).Any())
            await catalogDb.Database.MigrateAsync();

        // 2. Seed AppUsers mặc định (3 vai trò)
        Guid adminId;
        if (!await orderDb.AppUsers.AnyAsync())
        {
            var admin = new AppUser
            {
                Username = "admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Xuong360@123"),
                FullName = "Chủ Xưởng 360",
                Phone = "0900000001",
                Role = UserRole.Admin,
                BaseSalary = 15_000_000m,
                SalaryType = SalaryType.Monthly,
                IsActive = true
            };
            adminId = admin.Id;

            orderDb.AppUsers.AddRange(
                admin,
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
                });

            await orderDb.SaveChangesAsync();
        }
        else
        {
            adminId = await orderDb.AppUsers
                .Where(u => u.Role == UserRole.Admin)
                .Select(u => u.Id)
                .FirstOrDefaultAsync();
        }

        // 3. Seed dữ liệu Danh mục & Phụ tùng mẫu (Giai đoạn 1)
        if (!await catalogDb.Categories.AnyAsync())
        {
            var catPiston = new Category { Name = "Hơi & Piston", Type = ItemType.Product };
            var catSpark = new Category { Name = "Điện & Đánh lửa", Type = ItemType.Product };
            var catMachining = new Category { Name = "Gia công cơ khí", Type = ItemType.Service };
            catalogDb.Categories.AddRange(catPiston, catSpark, catMachining);

            var wave = new VehicleModel { Brand = "Honda", ModelName = "Wave Alpha 110", YearRange = "2017-2024" };
            var exciter = new VehicleModel { Brand = "Yamaha", ModelName = "Exciter 150", YearRange = "2015-2023" };
            var winner = new VehicleModel { Brand = "Honda", ModelName = "Winner X", YearRange = "2019-2024" };
            catalogDb.VehicleModels.AddRange(wave, exciter, winner);

            var itemPiston = new CatalogItem
            {
                Sku = "PT-PST-W110-C1",
                Name = "Bộ Piston Bạc Wave 110 Cos 1",
                Category = catPiston,
                ItemType = ItemType.Product,
                DefaultTaxGroup = TaxGroup.Goods_1_5,
                Specification = "Cos 1 (50.25mm)",
                SupplierBrand = "ART / Honda",
                ShelfLocation = "Kệ A2-03",
                CostPrice = 145_000m,
                MechanicPrice = 185_000m,
                RetailPrice = 220_000m,
                StockQuantity = 10,
                MinStockAlert = 4
            };
            itemPiston.ItemCompatibilities.Add(new ItemCompatibility { VehicleModel = wave });

            var itemSpark = new CatalogItem
            {
                Sku = "PT-BUGI-NGK-CPR8",
                Name = "Bugi NGK CPR8EA-9",
                Category = catSpark,
                ItemType = ItemType.Product,
                DefaultTaxGroup = TaxGroup.Goods_1_5,
                Specification = "Chân dài 10mm",
                SupplierBrand = "NGK Japan",
                ShelfLocation = "Kệ B1-01",
                CostPrice = 42_000m,
                MechanicPrice = 58_000m,
                RetailPrice = 75_000m,
                StockQuantity = 3, // Dưới định mức MinStockAlert = 5 để test lowStockOnly
                MinStockAlert = 5
            };
            itemSpark.ItemCompatibilities.Add(new ItemCompatibility { VehicleModel = exciter });
            itemSpark.ItemCompatibilities.Add(new ItemCompatibility { VehicleModel = winner });

            var svcBore = new CatalogItem
            {
                Sku = "DV-DOA-NONG",
                Name = "Công doa nòng xi-lanh & xoáy xupap",
                Category = catMachining,
                ItemType = ItemType.Service,
                DefaultTaxGroup = TaxGroup.Service_NoMaterial_7,
                Specification = "Xe số / Xe tay ga phổ thông",
                ShelfLocation = "Máy doa #1",
                CostPrice = 0m,
                MechanicPrice = 120_000m,
                RetailPrice = 150_000m,
                StockQuantity = 0,
                MinStockAlert = 0
            };

            catalogDb.CatalogItems.AddRange(itemPiston, itemSpark, svcBore);

            catalogDb.InventoryTransactions.AddRange(
                new InventoryTransaction
                {
                    CatalogItem = itemPiston,
                    TransactionType = InventoryTransactionType.StockTakeAdjustment,
                    ReferenceCode = "INIT-2026",
                    QuantityChange = 10,
                    BalanceAfter = 10,
                    UnitCost = 145_000m,
                    Note = "Khởi tạo tồn kho đầu kỳ",
                    CreatedByUserId = adminId
                },
                new InventoryTransaction
                {
                    CatalogItem = itemSpark,
                    TransactionType = InventoryTransactionType.StockTakeAdjustment,
                    ReferenceCode = "INIT-2026",
                    QuantityChange = 3,
                    BalanceAfter = 3,
                    UnitCost = 42_000m,
                    Note = "Khởi tạo tồn kho đầu kỳ",
                    CreatedByUserId = adminId
                });

            await catalogDb.SaveChangesAsync();
        }
    }
}

using Microsoft.EntityFrameworkCore;
using Module.Catalog.Domain.Entities;

namespace Module.Catalog.Infrastructure;

public class CatalogDbContext : DbContext
{
    public CatalogDbContext(DbContextOptions<CatalogDbContext> options) : base(options)
    {
    }

    public DbSet<Category> Categories => Set<Category>();
    public DbSet<VehicleModel> VehicleModels => Set<VehicleModel>();
    public DbSet<CatalogItem> CatalogItems => Set<CatalogItem>();
    public DbSet<ItemCompatibility> ItemCompatibilities => Set<ItemCompatibility>();
    public DbSet<StockImport> StockImports => Set<StockImport>();
    public DbSet<StockImportDetail> StockImportDetails => Set<StockImportDetail>();
    public DbSet<InventoryTransaction> InventoryTransactions => Set<InventoryTransaction>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.HasDefaultSchema("catalog");

        modelBuilder.Entity<Category>(entity =>
        {
            entity.ToTable("Categories");
            entity.HasKey(c => c.Id);
            entity.Property(c => c.Name).HasMaxLength(100).IsRequired();
            entity.Property(c => c.Type).HasConversion<string>().HasMaxLength(20);
        });

        modelBuilder.Entity<VehicleModel>(entity =>
        {
            entity.ToTable("VehicleModels");
            entity.HasKey(v => v.Id);
            entity.Property(v => v.Brand).HasMaxLength(50).IsRequired();
            entity.Property(v => v.ModelName).HasMaxLength(100).IsRequired();
            entity.Property(v => v.YearRange).HasMaxLength(50);
            entity.HasIndex(v => new { v.Brand, v.ModelName });
        });

        modelBuilder.Entity<CatalogItem>(entity =>
        {
            entity.ToTable("CatalogItems");
            entity.HasKey(i => i.Id);

            entity.HasIndex(i => i.Sku).IsUnique();
            entity.Property(i => i.Sku).HasMaxLength(50).IsRequired();
            entity.Property(i => i.Name).HasMaxLength(200).IsRequired();
            entity.Property(i => i.Specification).HasMaxLength(150);
            entity.Property(i => i.SupplierBrand).HasMaxLength(100);
            entity.Property(i => i.ShelfLocation).HasMaxLength(50);
            entity.Property(i => i.ImageUrl).HasMaxLength(500);

            entity.Property(i => i.ItemType).HasConversion<string>().HasMaxLength(20);
            entity.Property(i => i.DefaultTaxGroup).HasConversion<string>().HasMaxLength(32);

            entity.Property(i => i.CostPrice).HasPrecision(18, 2);
            entity.Property(i => i.MechanicPrice).HasPrecision(18, 2);
            entity.Property(i => i.RetailPrice).HasPrecision(18, 2);

            // Ánh xạ sang cột hệ thống "xmin" của PostgreSQL làm Optimistic Concurrency Token
            entity.Property(i => i.Version).IsRowVersion();

            entity.HasOne(i => i.Category)
                  .WithMany(c => c.CatalogItems)
                  .HasForeignKey(i => i.CategoryId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ItemCompatibility>(entity =>
        {
            entity.ToTable("ItemCompatibilities");
            entity.HasKey(ic => new { ic.CatalogItemId, ic.VehicleModelId });

            entity.HasOne(ic => ic.CatalogItem)
                  .WithMany(i => i.ItemCompatibilities)
                  .HasForeignKey(ic => ic.CatalogItemId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(ic => ic.VehicleModel)
                  .WithMany(v => v.ItemCompatibilities)
                  .HasForeignKey(ic => ic.VehicleModelId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<StockImport>(entity =>
        {
            entity.ToTable("StockImports");
            entity.HasKey(s => s.Id);

            entity.HasIndex(s => s.ImportCode).IsUnique();
            entity.Property(s => s.ImportCode).HasMaxLength(50).IsRequired();
            entity.Property(s => s.SupplierName).HasMaxLength(150).IsRequired();
            entity.Property(s => s.InvoiceNumber).HasMaxLength(50);
            entity.Property(s => s.Note).HasMaxLength(500);
            entity.Property(s => s.TotalAmount).HasPrecision(18, 2);
            entity.Property(s => s.Status).HasConversion<string>().HasMaxLength(20);
        });

        modelBuilder.Entity<StockImportDetail>(entity =>
        {
            entity.ToTable("StockImportDetails");
            entity.HasKey(d => d.Id);

            entity.Property(d => d.UnitImportPrice).HasPrecision(18, 2);

            entity.HasOne(d => d.StockImport)
                  .WithMany(s => s.Details)
                  .HasForeignKey(d => d.StockImportId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(d => d.CatalogItem)
                  .WithMany()
                  .HasForeignKey(d => d.CatalogItemId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<InventoryTransaction>(entity =>
        {
            entity.ToTable("InventoryTransactions");
            entity.HasKey(t => t.Id);

            entity.Property(t => t.TransactionType).HasConversion<string>().HasMaxLength(30);
            entity.Property(t => t.ReferenceCode).HasMaxLength(50);
            entity.Property(t => t.Note).HasMaxLength(500);
            entity.Property(t => t.UnitCost).HasPrecision(18, 2);

            entity.HasIndex(t => new { t.CatalogItemId, t.TransactionDate });

            entity.HasOne(t => t.CatalogItem)
                  .WithMany()
                  .HasForeignKey(t => t.CatalogItemId)
                  .OnDelete(DeleteBehavior.Restrict);
        });
    }
}

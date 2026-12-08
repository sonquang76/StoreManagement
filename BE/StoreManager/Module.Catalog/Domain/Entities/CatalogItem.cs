using Shared.Kernel.Enums;

namespace Module.Catalog.Domain.Entities;

public class CatalogItem
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Sku { get; set; }
    public required string Name { get; set; }

    public Guid CategoryId { get; set; }
    public Category Category { get; set; } = null!;

    public ItemType ItemType { get; set; } = ItemType.Product;
    public TaxGroup DefaultTaxGroup { get; set; } = TaxGroup.Goods_1_5;

    public string? Specification { get; set; }
    public string? SupplierBrand { get; set; }
    public string? ShelfLocation { get; set; }

    public decimal CostPrice { get; set; }
    public decimal MechanicPrice { get; set; }
    public decimal RetailPrice { get; set; }

    public int StockQuantity { get; set; }
    public int MinStockAlert { get; set; }

    public string? ImageUrl { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    // PostgreSQL system column "xmin" dùng làm Optimistic Concurrency Token
    public uint Version { get; set; }

    public ICollection<ItemCompatibility> ItemCompatibilities { get; set; } = new List<ItemCompatibility>();
}

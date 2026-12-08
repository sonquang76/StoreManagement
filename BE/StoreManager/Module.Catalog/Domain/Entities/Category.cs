using Shared.Kernel.Enums;

namespace Module.Catalog.Domain.Entities;

public class Category
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Name { get; set; }
    public ItemType Type { get; set; } = ItemType.Product;

    public ICollection<CatalogItem> CatalogItems { get; set; } = new List<CatalogItem>();
}

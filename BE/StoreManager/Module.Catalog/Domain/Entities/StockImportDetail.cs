namespace Module.Catalog.Domain.Entities;

public class StockImportDetail
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid StockImportId { get; set; }
    public StockImport StockImport { get; set; } = null!;

    public Guid CatalogItemId { get; set; }
    public CatalogItem CatalogItem { get; set; } = null!;

    public int Quantity { get; set; }
    public int RemainingQuantity { get; set; }
    public decimal UnitImportPrice { get; set; }
}

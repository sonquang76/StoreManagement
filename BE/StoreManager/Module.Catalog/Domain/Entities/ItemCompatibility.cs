namespace Module.Catalog.Domain.Entities;

public class ItemCompatibility
{
    public Guid CatalogItemId { get; set; }
    public CatalogItem CatalogItem { get; set; } = null!;

    public Guid VehicleModelId { get; set; }
    public VehicleModel VehicleModel { get; set; } = null!;
}

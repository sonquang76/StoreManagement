namespace Module.Catalog.Domain.Entities;

public class VehicleModel
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Brand { get; set; }
    public required string ModelName { get; set; }
    public string? YearRange { get; set; }

    public ICollection<ItemCompatibility> ItemCompatibilities { get; set; } = new List<ItemCompatibility>();
}

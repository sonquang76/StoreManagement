using Module.Catalog.Domain.Enums;

namespace Module.Catalog.Domain.Entities;

public class InventoryTransaction
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid CatalogItemId { get; set; }
    public CatalogItem CatalogItem { get; set; } = null!;

    public DateTimeOffset TransactionDate { get; set; } = DateTimeOffset.UtcNow;
    public InventoryTransactionType TransactionType { get; set; }

    public Guid? ReferenceId { get; set; }
    public string? ReferenceCode { get; set; }

    public int QuantityChange { get; set; }
    public int BalanceAfter { get; set; }
    public decimal UnitCost { get; set; }

    public string? Note { get; set; }
    public Guid CreatedByUserId { get; set; }
}

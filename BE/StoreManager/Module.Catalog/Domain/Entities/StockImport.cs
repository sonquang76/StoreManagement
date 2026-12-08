using Module.Catalog.Domain.Enums;

namespace Module.Catalog.Domain.Entities;

public class StockImport
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string ImportCode { get; set; }
    public required string SupplierName { get; set; }
    public string? InvoiceNumber { get; set; }
    public DateTimeOffset? InvoiceDate { get; set; }
    public DateTimeOffset ImportDate { get; set; } = DateTimeOffset.UtcNow;

    public decimal TotalAmount { get; set; }
    public StockImportStatus Status { get; set; } = StockImportStatus.Draft;
    public string? Note { get; set; }

    public Guid CreatedByUserId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;

    public ICollection<StockImportDetail> Details { get; set; } = new List<StockImportDetail>();
}

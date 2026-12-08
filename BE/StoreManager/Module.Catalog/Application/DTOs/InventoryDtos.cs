namespace Module.Catalog.Application.DTOs;

public sealed record CreateStockImportItemRequest(
    Guid CatalogItemId,
    int Quantity,
    decimal UnitImportPrice);

public sealed record CreateStockImportRequest(
    string? ImportCode,
    string SupplierName,
    string? InvoiceNumber,
    DateTimeOffset? InvoiceDate,
    string? Note,
    bool CompleteImmediately,
    IReadOnlyList<CreateStockImportItemRequest> Items);

public sealed record StockImportDetailDto(
    Guid Id,
    Guid CatalogItemId,
    string Sku,
    string ItemName,
    int Quantity,
    int RemainingQuantity,
    decimal UnitImportPrice);

public sealed record StockImportDto(
    Guid Id,
    string ImportCode,
    string SupplierName,
    string? InvoiceNumber,
    DateTimeOffset? InvoiceDate,
    DateTimeOffset ImportDate,
    decimal TotalAmount,
    string Status,
    string? Note,
    Guid CreatedByUserId,
    IReadOnlyList<StockImportDetailDto> Details);

public sealed record InventoryTransactionDto(
    Guid Id,
    Guid CatalogItemId,
    string Sku,
    string ItemName,
    DateTimeOffset TransactionDate,
    string TransactionType,
    Guid? ReferenceId,
    string? ReferenceCode,
    int QuantityChange,
    int BalanceAfter,
    decimal UnitCost,
    string? Note,
    Guid CreatedByUserId);

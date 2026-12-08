using Shared.Kernel.Enums;

namespace Module.Catalog.Application.DTOs;

public sealed record CategoryDto(Guid Id, string Name, string Type);

public sealed record CreateCategoryRequest(string Name, ItemType Type);

public sealed record VehicleModelDto(Guid Id, string Brand, string ModelName, string? YearRange);

public sealed record CreateVehicleModelRequest(string Brand, string ModelName, string? YearRange);

public sealed record CompatibleVehicleDto(Guid Id, string Brand, string ModelName, string? YearRange);

/// <summary>
/// DTO dành riêng cho Staff: tuyệt đối KHÔNG chứa CostPrice (giá vốn).
/// </summary>
public sealed record StaffCatalogItemDto(
    Guid Id,
    string Sku,
    string Name,
    Guid CategoryId,
    string CategoryName,
    string ItemType,
    string DefaultTaxGroup,
    string? Specification,
    string? SupplierBrand,
    string? ShelfLocation,
    decimal MechanicPrice,
    decimal RetailPrice,
    int StockQuantity,
    int MinStockAlert,
    bool IsLowStock,
    string? ImageUrl,
    bool IsActive,
    IReadOnlyList<CompatibleVehicleDto> CompatibleVehicles);

/// <summary>
/// DTO dành cho Admin / Accountant: bao gồm CostPrice (giá vốn).
/// </summary>
public sealed record AdminCatalogItemDto(
    Guid Id,
    string Sku,
    string Name,
    Guid CategoryId,
    string CategoryName,
    string ItemType,
    string DefaultTaxGroup,
    string? Specification,
    string? SupplierBrand,
    string? ShelfLocation,
    decimal CostPrice,
    decimal MechanicPrice,
    decimal RetailPrice,
    int StockQuantity,
    int MinStockAlert,
    bool IsLowStock,
    string? ImageUrl,
    bool IsActive,
    IReadOnlyList<CompatibleVehicleDto> CompatibleVehicles);

public sealed record CreateCatalogItemRequest(
    string Sku,
    string Name,
    Guid CategoryId,
    ItemType ItemType,
    TaxGroup DefaultTaxGroup,
    string? Specification,
    string? SupplierBrand,
    string? ShelfLocation,
    decimal CostPrice,
    decimal MechanicPrice,
    decimal RetailPrice,
    int MinStockAlert,
    string? ImageUrl,
    IReadOnlyList<Guid>? VehicleModelIds);

public sealed record UpdateCatalogItemRequest(
    string Sku,
    string Name,
    Guid CategoryId,
    ItemType ItemType,
    TaxGroup DefaultTaxGroup,
    string? Specification,
    string? SupplierBrand,
    string? ShelfLocation,
    decimal CostPrice,
    decimal MechanicPrice,
    decimal RetailPrice,
    int MinStockAlert,
    string? ImageUrl,
    bool IsActive,
    IReadOnlyList<Guid>? VehicleModelIds);

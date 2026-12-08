using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Module.Catalog.Application.DTOs;
using Module.Catalog.Domain.Entities;
using Module.Catalog.Infrastructure;
using Shared.Kernel;
using Shared.Kernel.Auth;
using Shared.Kernel.Enums;

namespace StoreManager.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/catalog")]
public class CatalogController(CatalogDbContext catalogDb) : ControllerBase
{
    private bool CanViewCostPrice =>
        User.IsInRole(nameof(UserRole.Admin)) || User.IsInRole(nameof(UserRole.Accountant));

    [HttpGet("categories")]
    public async Task<ActionResult<IReadOnlyList<CategoryDto>>> GetCategories(CancellationToken ct)
    {
        var list = await catalogDb.Categories
            .AsNoTracking()
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto(c.Id, c.Name, c.Type.ToString()))
            .ToListAsync(ct);

        return Ok(list);
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPost("categories")]
    public async Task<ActionResult<CategoryDto>> CreateCategory(
        [FromBody] CreateCategoryRequest request,
        CancellationToken ct)
    {
        var category = new Category
        {
            Name = request.Name.Trim(),
            Type = request.Type
        };

        catalogDb.Categories.Add(category);
        await catalogDb.SaveChangesAsync(ct);

        return CreatedAtAction(
            nameof(GetCategories),
            new CategoryDto(category.Id, category.Name, category.Type.ToString()));
    }

    [HttpGet("vehicle-models")]
    public async Task<ActionResult<IReadOnlyList<VehicleModelDto>>> GetVehicleModels(
        [FromQuery] string? brand,
        CancellationToken ct)
    {
        var query = catalogDb.VehicleModels.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(brand))
        {
            var term = brand.Trim().ToLower();
            query = query.Where(v => v.Brand.ToLower().Contains(term));
        }

        var list = await query
            .OrderBy(v => v.Brand)
            .ThenBy(v => v.ModelName)
            .Select(v => new VehicleModelDto(v.Id, v.Brand, v.ModelName, v.YearRange))
            .ToListAsync(ct);

        return Ok(list);
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPost("vehicle-models")]
    public async Task<ActionResult<VehicleModelDto>> CreateVehicleModel(
        [FromBody] CreateVehicleModelRequest request,
        CancellationToken ct)
    {
        var model = new VehicleModel
        {
            Brand = request.Brand.Trim(),
            ModelName = request.ModelName.Trim(),
            YearRange = string.IsNullOrWhiteSpace(request.YearRange) ? null : request.YearRange.Trim()
        };

        catalogDb.VehicleModels.Add(model);
        await catalogDb.SaveChangesAsync(ct);

        return CreatedAtAction(
            nameof(GetVehicleModels),
            new VehicleModelDto(model.Id, model.Brand, model.ModelName, model.YearRange));
    }

    [HttpGet("items")]
    public async Task<IActionResult> GetItems(
        [FromQuery] string? keyword,
        [FromQuery] string? brand,
        [FromQuery] string? model,
        [FromQuery] string? spec,
        [FromQuery] Guid? categoryId,
        [FromQuery] ItemType? itemType,
        [FromQuery] bool lowStockOnly = false,
        CancellationToken ct = default)
    {
        var query = catalogDb.CatalogItems
            .AsNoTracking()
            .Where(i => i.IsActive);

        if (!string.IsNullOrWhiteSpace(keyword))
        {
            var kw = keyword.Trim().ToLower();
            query = query.Where(i =>
                i.Sku.ToLower().Contains(kw) ||
                i.Name.ToLower().Contains(kw) ||
                (i.ShelfLocation != null && i.ShelfLocation.ToLower().Contains(kw)) ||
                (i.SupplierBrand != null && i.SupplierBrand.ToLower().Contains(kw)));
        }

        if (!string.IsNullOrWhiteSpace(brand))
        {
            var b = brand.Trim().ToLower();
            query = query.Where(i =>
                i.ItemCompatibilities.Any(ic => ic.VehicleModel.Brand.ToLower().Contains(b)));
        }

        if (!string.IsNullOrWhiteSpace(model))
        {
            var m = model.Trim().ToLower();
            query = query.Where(i =>
                i.ItemCompatibilities.Any(ic => ic.VehicleModel.ModelName.ToLower().Contains(m)));
        }

        if (!string.IsNullOrWhiteSpace(spec))
        {
            var s = spec.Trim().ToLower();
            query = query.Where(i => i.Specification != null && i.Specification.ToLower().Contains(s));
        }

        if (categoryId.HasValue)
            query = query.Where(i => i.CategoryId == categoryId.Value);

        if (itemType.HasValue)
            query = query.Where(i => i.ItemType == itemType.Value);

        if (lowStockOnly)
            query = query.Where(i => i.ItemType == ItemType.Product && i.StockQuantity <= i.MinStockAlert);

        query = query.OrderBy(i => i.Name);

        // Bảo mật DTO: Staff không được SELECT hay nhận CostPrice từ tầng DB & API
        if (CanViewCostPrice)
        {
            var adminItems = await query.Select(i => new AdminCatalogItemDto(
                i.Id,
                i.Sku,
                i.Name,
                i.CategoryId,
                i.Category.Name,
                i.ItemType.ToString(),
                i.DefaultTaxGroup.ToString(),
                i.Specification,
                i.SupplierBrand,
                i.ShelfLocation,
                i.CostPrice,
                i.MechanicPrice,
                i.RetailPrice,
                i.StockQuantity,
                i.MinStockAlert,
                i.ItemType == ItemType.Product && i.StockQuantity <= i.MinStockAlert,
                i.ImageUrl,
                i.IsActive,
                i.ItemCompatibilities
                    .Select(ic => new CompatibleVehicleDto(
                        ic.VehicleModel.Id,
                        ic.VehicleModel.Brand,
                        ic.VehicleModel.ModelName,
                        ic.VehicleModel.YearRange))
                    .ToList()))
                .ToListAsync(ct);

            return Ok(adminItems);
        }

        var staffItems = await query.Select(i => new StaffCatalogItemDto(
            i.Id,
            i.Sku,
            i.Name,
            i.CategoryId,
            i.Category.Name,
            i.ItemType.ToString(),
            i.DefaultTaxGroup.ToString(),
            i.Specification,
            i.SupplierBrand,
            i.ShelfLocation,
            i.MechanicPrice,
            i.RetailPrice,
            i.StockQuantity,
            i.MinStockAlert,
            i.ItemType == ItemType.Product && i.StockQuantity <= i.MinStockAlert,
            i.ImageUrl,
            i.IsActive,
            i.ItemCompatibilities
                .Select(ic => new CompatibleVehicleDto(
                    ic.VehicleModel.Id,
                    ic.VehicleModel.Brand,
                    ic.VehicleModel.ModelName,
                    ic.VehicleModel.YearRange))
                .ToList()))
            .ToListAsync(ct);

        return Ok(staffItems);
    }

    [HttpGet("items/{id:guid}")]
    public async Task<IActionResult> GetItemById(Guid id, CancellationToken ct)
    {
        var query = catalogDb.CatalogItems
            .AsNoTracking()
            .Where(i => i.Id == id);

        if (CanViewCostPrice)
        {
            var adminItem = await query.Select(i => new AdminCatalogItemDto(
                i.Id,
                i.Sku,
                i.Name,
                i.CategoryId,
                i.Category.Name,
                i.ItemType.ToString(),
                i.DefaultTaxGroup.ToString(),
                i.Specification,
                i.SupplierBrand,
                i.ShelfLocation,
                i.CostPrice,
                i.MechanicPrice,
                i.RetailPrice,
                i.StockQuantity,
                i.MinStockAlert,
                i.ItemType == ItemType.Product && i.StockQuantity <= i.MinStockAlert,
                i.ImageUrl,
                i.IsActive,
                i.ItemCompatibilities
                    .Select(ic => new CompatibleVehicleDto(
                        ic.VehicleModel.Id,
                        ic.VehicleModel.Brand,
                        ic.VehicleModel.ModelName,
                        ic.VehicleModel.YearRange))
                    .ToList()))
                .FirstOrDefaultAsync(ct);

            return adminItem is null ? NotFound() : Ok(adminItem);
        }

        var staffItem = await query.Select(i => new StaffCatalogItemDto(
            i.Id,
            i.Sku,
            i.Name,
            i.CategoryId,
            i.Category.Name,
            i.ItemType.ToString(),
            i.DefaultTaxGroup.ToString(),
            i.Specification,
            i.SupplierBrand,
            i.ShelfLocation,
            i.MechanicPrice,
            i.RetailPrice,
            i.StockQuantity,
            i.MinStockAlert,
            i.ItemType == ItemType.Product && i.StockQuantity <= i.MinStockAlert,
            i.ImageUrl,
            i.IsActive,
            i.ItemCompatibilities
                .Select(ic => new CompatibleVehicleDto(
                    ic.VehicleModel.Id,
                    ic.VehicleModel.Brand,
                    ic.VehicleModel.ModelName,
                    ic.VehicleModel.YearRange))
                .ToList()))
            .FirstOrDefaultAsync(ct);

        return staffItem is null ? NotFound() : Ok(staffItem);
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPost("items")]
    public async Task<IActionResult> CreateItem(
        [FromBody] CreateCatalogItemRequest request,
        CancellationToken ct)
    {
        var skuNormalized = request.Sku.Trim().ToUpperInvariant();
        if (await catalogDb.CatalogItems.AnyAsync(i => i.Sku == skuNormalized, ct))
            return Conflict(new { message = $"Mã SKU '{skuNormalized}' đã tồn tại." });

        if (!await catalogDb.Categories.AnyAsync(c => c.Id == request.CategoryId, ct))
            return BadRequest(new { message = "CategoryId không tồn tại." });

        var item = new CatalogItem
        {
            Sku = skuNormalized,
            Name = request.Name.Trim(),
            CategoryId = request.CategoryId,
            ItemType = request.ItemType,
            DefaultTaxGroup = request.DefaultTaxGroup,
            Specification = request.Specification?.Trim(),
            SupplierBrand = request.SupplierBrand?.Trim(),
            ShelfLocation = request.ShelfLocation?.Trim(),
            CostPrice = request.CostPrice,
            MechanicPrice = request.MechanicPrice,
            RetailPrice = request.RetailPrice,
            StockQuantity = 0, // Tồn kho chỉ tăng qua Phiếu nhập kho (StockImports)
            MinStockAlert = request.ItemType == ItemType.Service ? 0 : request.MinStockAlert,
            ImageUrl = request.ImageUrl?.Trim(),
            IsActive = true
        };

        if (request.VehicleModelIds is { Count: > 0 })
        {
            var validModelIds = await catalogDb.VehicleModels
                .Where(v => request.VehicleModelIds.Contains(v.Id))
                .Select(v => v.Id)
                .ToListAsync(ct);

            foreach (var modelId in validModelIds)
                item.ItemCompatibilities.Add(new ItemCompatibility { VehicleModelId = modelId });
        }

        catalogDb.CatalogItems.Add(item);
        await catalogDb.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetItemById), new { id = item.Id }, new { id = item.Id, item.Sku });
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPut("items/{id:guid}")]
    public async Task<IActionResult> UpdateItem(
        Guid id,
        [FromBody] UpdateCatalogItemRequest request,
        CancellationToken ct)
    {
        var item = await catalogDb.CatalogItems
            .Include(i => i.ItemCompatibilities)
            .FirstOrDefaultAsync(i => i.Id == id, ct);

        if (item is null)
            return NotFound();

        var skuNormalized = request.Sku.Trim().ToUpperInvariant();
        if (await catalogDb.CatalogItems.AnyAsync(i => i.Sku == skuNormalized && i.Id != id, ct))
            return Conflict(new { message = $"Mã SKU '{skuNormalized}' đã được sử dụng cho mặt hàng khác." });

        if (!await catalogDb.Categories.AnyAsync(c => c.Id == request.CategoryId, ct))
            return BadRequest(new { message = "CategoryId không tồn tại." });

        item.Sku = skuNormalized;
        item.Name = request.Name.Trim();
        item.CategoryId = request.CategoryId;
        item.ItemType = request.ItemType;
        item.DefaultTaxGroup = request.DefaultTaxGroup;
        item.Specification = request.Specification?.Trim();
        item.SupplierBrand = request.SupplierBrand?.Trim();
        item.ShelfLocation = request.ShelfLocation?.Trim();
        item.CostPrice = request.CostPrice;
        item.MechanicPrice = request.MechanicPrice;
        item.RetailPrice = request.RetailPrice;
        item.MinStockAlert = request.ItemType == ItemType.Service ? 0 : request.MinStockAlert;
        item.ImageUrl = request.ImageUrl?.Trim();
        item.IsActive = request.IsActive;

        item.ItemCompatibilities.Clear();
        if (request.VehicleModelIds is { Count: > 0 })
        {
            var validModelIds = await catalogDb.VehicleModels
                .Where(v => request.VehicleModelIds.Contains(v.Id))
                .Select(v => v.Id)
                .ToListAsync(ct);

            foreach (var modelId in validModelIds)
                item.ItemCompatibilities.Add(new ItemCompatibility { CatalogItemId = item.Id, VehicleModelId = modelId });
        }

        await catalogDb.SaveChangesAsync(ct);
        return NoContent();
    }
}

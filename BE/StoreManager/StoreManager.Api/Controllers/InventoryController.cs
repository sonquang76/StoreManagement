using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Module.Catalog.Application.DTOs;
using Module.Catalog.Domain.Entities;
using Module.Catalog.Domain.Enums;
using Module.Catalog.Infrastructure;
using Shared.Kernel;
using Shared.Kernel.Abstractions;
using Shared.Kernel.Auth;
using Shared.Kernel.Enums;

namespace StoreManager.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/inventory")]
public class InventoryController(CatalogDbContext catalogDb, IUnitOfWork unitOfWork) : ControllerBase
{
    private Guid GetCurrentUserId()
    {
        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
                  ?? User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(sub, out var id)
            ? id
            : throw new UnauthorizedAccessException("Token thiếu định danh người dùng.");
    }

    [Authorize(Policy = AuthPolicies.AdminOrAccountant)]
    [HttpGet("transactions")]
    public async Task<ActionResult<IReadOnlyList<InventoryTransactionDto>>> GetTransactions(
        [FromQuery] Guid? catalogItemId,
        [FromQuery] InventoryTransactionType? type,
        [FromQuery] DateTimeOffset? from,
        [FromQuery] DateTimeOffset? to,
        CancellationToken ct)
    {
        var query = catalogDb.InventoryTransactions.AsNoTracking();

        if (catalogItemId.HasValue)
            query = query.Where(t => t.CatalogItemId == catalogItemId.Value);

        if (type.HasValue)
            query = query.Where(t => t.TransactionType == type.Value);

        if (from.HasValue)
            query = query.Where(t => t.TransactionDate >= from.Value);

        if (to.HasValue)
            query = query.Where(t => t.TransactionDate <= to.Value);

        var list = await query
            .OrderByDescending(t => t.TransactionDate)
            .Select(t => new InventoryTransactionDto(
                t.Id,
                t.CatalogItemId,
                t.CatalogItem.Sku,
                t.CatalogItem.Name,
                t.TransactionDate,
                t.TransactionType.ToString(),
                t.ReferenceId,
                t.ReferenceCode,
                t.QuantityChange,
                t.BalanceAfter,
                t.UnitCost,
                t.Note,
                t.CreatedByUserId))
            .ToListAsync(ct);

        return Ok(list);
    }

    [Authorize(Policy = AuthPolicies.AdminOrAccountant)]
    [HttpGet("imports")]
    public async Task<ActionResult<IReadOnlyList<StockImportDto>>> GetImports(
        [FromQuery] StockImportStatus? status,
        CancellationToken ct)
    {
        var query = catalogDb.StockImports.AsNoTracking();

        if (status.HasValue)
            query = query.Where(s => s.Status == status.Value);

        var list = await query
            .OrderByDescending(s => s.ImportDate)
            .Select(s => new StockImportDto(
                s.Id,
                s.ImportCode,
                s.SupplierName,
                s.InvoiceNumber,
                s.InvoiceDate,
                s.ImportDate,
                s.TotalAmount,
                s.Status.ToString(),
                s.Note,
                s.CreatedByUserId,
                s.Details.Select(d => new StockImportDetailDto(
                    d.Id,
                    d.CatalogItemId,
                    d.CatalogItem.Sku,
                    d.CatalogItem.Name,
                    d.Quantity,
                    d.RemainingQuantity,
                    d.UnitImportPrice)).ToList()))
            .ToListAsync(ct);

        return Ok(list);
    }

    [Authorize(Policy = AuthPolicies.WorkshopStaff)]
    [HttpPost("imports")]
    public async Task<IActionResult> CreateImport(
        [FromBody] CreateStockImportRequest request,
        CancellationToken ct)
    {
        if (request.Items is null || request.Items.Count == 0)
            return BadRequest(new { message = "Phiếu nhập kho phải có ít nhất 1 mặt hàng." });

        // Staff chỉ được tạo phiếu nháp (Draft); chỉ Admin mới được duyệt hoàn tất ngay
        if (request.CompleteImmediately && !User.IsInRole(nameof(UserRole.Admin)))
            return Forbid();

        if (request.Items.Any(i => i.Quantity <= 0 || i.UnitImportPrice < 0))
            return BadRequest(new { message = "Số lượng nhập phải > 0 và đơn giá nhập không được âm." });

        var itemIds = request.Items.Select(i => i.CatalogItemId).Distinct().ToList();
        var itemsMap = await catalogDb.CatalogItems
            .Where(i => itemIds.Contains(i.Id))
            .ToDictionaryAsync(i => i.Id, ct);

        if (itemsMap.Count != itemIds.Count)
            return BadRequest(new { message = "Có mặt hàng không tồn tại trong danh mục." });

        if (itemsMap.Values.Any(i => i.ItemType != ItemType.Product))
            return BadRequest(new { message = "Chỉ được nhập kho đối với Phụ tùng/Vật tư (Product), không nhập Dịch vụ." });

        var code = string.IsNullOrWhiteSpace(request.ImportCode)
            ? $"NK-{DateTimeOffset.UtcNow:yyyyMMddHHmmss}"
            : request.ImportCode.Trim().ToUpperInvariant();

        if (await catalogDb.StockImports.AnyAsync(s => s.ImportCode == code, ct))
            return Conflict(new { message = $"Mã phiếu nhập '{code}' đã tồn tại." });

        var currentUserId = GetCurrentUserId();
        var stockImport = new StockImport
        {
            ImportCode = code,
            SupplierName = request.SupplierName.Trim(),
            InvoiceNumber = request.InvoiceNumber?.Trim(),
            InvoiceDate = request.InvoiceDate,
            Note = request.Note?.Trim(),
            Status = StockImportStatus.Draft,
            TotalAmount = request.Items.Sum(i => i.Quantity * i.UnitImportPrice),
            CreatedByUserId = currentUserId,
            Details = request.Items.Select(i => new StockImportDetail
            {
                CatalogItemId = i.CatalogItemId,
                Quantity = i.Quantity,
                RemainingQuantity = 0,
                UnitImportPrice = i.UnitImportPrice
            }).ToList()
        };

        await unitOfWork.BeginTransactionAsync(ct);
        try
        {
            catalogDb.StockImports.Add(stockImport);

            if (request.CompleteImmediately)
            {
                ApplyImportCompletion(stockImport, itemsMap, currentUserId);
            }

            await unitOfWork.CommitAsync(ct);
        }
        catch
        {
            await unitOfWork.RollbackAsync(ct);
            throw;
        }

        return CreatedAtAction(
            nameof(GetImports),
            new { id = stockImport.Id },
            new { stockImport.Id, stockImport.ImportCode, Status = stockImport.Status.ToString() });
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPost("imports/{id:guid}/complete")]
    public async Task<IActionResult> CompleteImport(Guid id, CancellationToken ct)
    {
        var stockImport = await catalogDb.StockImports
            .Include(s => s.Details)
            .FirstOrDefaultAsync(s => s.Id == id, ct);

        if (stockImport is null)
            return NotFound();

        if (stockImport.Status != StockImportStatus.Draft)
            return BadRequest(new { message = "Chỉ có thể duyệt hoàn tất phiếu nhập đang ở trạng thái Draft." });

        var itemIds = stockImport.Details.Select(d => d.CatalogItemId).Distinct().ToList();
        var itemsMap = await catalogDb.CatalogItems
            .Where(i => itemIds.Contains(i.Id))
            .ToDictionaryAsync(i => i.Id, ct);

        var currentUserId = GetCurrentUserId();

        await unitOfWork.BeginTransactionAsync(ct);
        try
        {
            ApplyImportCompletion(stockImport, itemsMap, currentUserId);
            await unitOfWork.CommitAsync(ct);
        }
        catch
        {
            await unitOfWork.RollbackAsync(ct);
            throw;
        }

        return Ok(new { stockImport.Id, stockImport.ImportCode, Status = stockImport.Status.ToString() });
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPost("imports/{id:guid}/cancel")]
    public async Task<IActionResult> CancelDraftImport(Guid id, CancellationToken ct)
    {
        var stockImport = await catalogDb.StockImports.FirstOrDefaultAsync(s => s.Id == id, ct);
        if (stockImport is null)
            return NotFound();

        if (stockImport.Status != StockImportStatus.Draft)
            return BadRequest(new { message = "Không thể hủy phiếu nhập đã hoàn tất hoặc đã hủy." });

        stockImport.Status = StockImportStatus.Cancelled;
        await catalogDb.SaveChangesAsync(ct);

        return NoContent();
    }

    private void ApplyImportCompletion(
        StockImport stockImport,
        Dictionary<Guid, CatalogItem> itemsMap,
        Guid currentUserId)
    {
        var now = DateTimeOffset.UtcNow;

        foreach (var detail in stockImport.Details)
        {
            var item = itemsMap[detail.CatalogItemId];

            // Tính lại giá vốn bình quân gia quyền
            var oldStock = item.StockQuantity;
            var newStock = oldStock + detail.Quantity;
            if (newStock > 0)
            {
                var totalValue = (oldStock * item.CostPrice) + (detail.Quantity * detail.UnitImportPrice);
                item.CostPrice = Math.Round(totalValue / newStock, 2, MidpointRounding.AwayFromZero);
            }

            item.StockQuantity = newStock;
            detail.RemainingQuantity = detail.Quantity;

            catalogDb.InventoryTransactions.Add(new InventoryTransaction
            {
                CatalogItemId = item.Id,
                TransactionDate = now,
                TransactionType = InventoryTransactionType.Import,
                ReferenceId = stockImport.Id,
                ReferenceCode = stockImport.ImportCode,
                QuantityChange = detail.Quantity,
                BalanceAfter = item.StockQuantity,
                UnitCost = detail.UnitImportPrice,
                Note = $"Nhập kho từ {stockImport.SupplierName}",
                CreatedByUserId = currentUserId
            });
        }

        stockImport.Status = StockImportStatus.Completed;
        stockImport.ImportDate = now;
    }
}

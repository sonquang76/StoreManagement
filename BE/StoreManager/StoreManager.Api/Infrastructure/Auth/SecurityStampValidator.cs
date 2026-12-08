using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Module.Order.Infrastructure;

namespace StoreManager.Api.Infrastructure.Auth;

public static class SecurityStampValidator
{
    private sealed record UserSecurityState(bool IsActive, string SecurityStamp);

    public static string GetCacheKey(Guid userId) => $"sec_stamp:{userId}";

    public static async Task ValidateAsync(TokenValidatedContext context)
    {
        var sub = context.Principal?.FindFirstValue(JwtRegisteredClaimNames.Sub)
                  ?? context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
        var tokenStamp = context.Principal?.FindFirstValue("security_stamp");

        if (!Guid.TryParse(sub, out var userId) || string.IsNullOrEmpty(tokenStamp))
        {
            context.Fail("Token thiếu thông tin xác thực.");
            return;
        }

        var cache = context.HttpContext.RequestServices.GetRequiredService<IMemoryCache>();
        var cacheKey = GetCacheKey(userId);

        var userState = await cache.GetOrCreateAsync(cacheKey, async entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(2);

            var db = context.HttpContext.RequestServices.GetRequiredService<OrderDbContext>();
            return await db.AppUsers
                .AsNoTracking()
                .Where(u => u.Id == userId)
                .Select(u => new UserSecurityState(u.IsActive, u.SecurityStamp))
                .FirstOrDefaultAsync(context.HttpContext.RequestAborted);
        });

        if (userState is null || !userState.IsActive || userState.SecurityStamp != tokenStamp)
        {
            context.Fail("Tài khoản đã bị khóa hoặc token đã bị thu hồi.");
        }
    }
}

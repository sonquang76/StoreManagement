using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using Module.Order.Application.Abstractions;
using Module.Order.Application.DTOs;
using Module.Order.Domain.Entities;
using Module.Order.Infrastructure;
using Shared.Kernel.Auth;
using StoreManager.Api.Infrastructure.Auth;

namespace StoreManager.Api.Controllers;

[ApiController]
[Route("api/v1")]
public class AuthController(
    OrderDbContext orderDb,
    IJwtTokenService jwtService,
    IOptions<JwtOptions> jwtOptions,
    IMemoryCache cache) : ControllerBase
{
    private readonly JwtOptions _jwt = jwtOptions.Value;

    [AllowAnonymous]
    [HttpPost("auth/login")]
    public async Task<ActionResult<AuthResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken ct)
    {
        var user = await orderDb.AppUsers
            .FirstOrDefaultAsync(u => u.Username == request.Username, ct);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return Unauthorized(new { message = "Sai tên đăng nhập hoặc mật khẩu." });

        if (!user.IsActive)
            return Unauthorized(new { message = "Tài khoản đã bị khóa." });

        var accessToken = jwtService.GenerateAccessToken(user);
        var rawRefreshToken = jwtService.GenerateRefreshToken();

        orderDb.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = jwtService.HashToken(rawRefreshToken),
            ExpiresAt = DateTimeOffset.UtcNow.AddDays(_jwt.RefreshTokenDays)
        });
        await orderDb.SaveChangesAsync(ct);

        return Ok(new AuthResponse(
            accessToken,
            rawRefreshToken,
            DateTimeOffset.UtcNow.AddMinutes(_jwt.AccessTokenMinutes),
            new UserInfoDto(user.Id, user.Username, user.FullName, user.Role.ToString())));
    }

    [AllowAnonymous]
    [HttpPost("auth/refresh")]
    public async Task<ActionResult<AuthResponse>> Refresh(
        [FromBody] RefreshTokenRequest request,
        CancellationToken ct)
    {
        var tokenHash = jwtService.HashToken(request.RefreshToken);
        var existingToken = await orderDb.RefreshTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash, ct);

        if (existingToken is null || !existingToken.IsActive || !existingToken.User.IsActive)
            return Unauthorized(new { message = "Refresh token không hợp lệ hoặc đã hết hạn." });

        var newRawRefreshToken = jwtService.GenerateRefreshToken();
        var newTokenHash = jwtService.HashToken(newRawRefreshToken);

        // Refresh Token Rotation: thu hồi token cũ, cấp token mới
        existingToken.RevokedAt = DateTimeOffset.UtcNow;
        existingToken.ReplacedByTokenHash = newTokenHash;

        orderDb.RefreshTokens.Add(new RefreshToken
        {
            UserId = existingToken.UserId,
            TokenHash = newTokenHash,
            ExpiresAt = DateTimeOffset.UtcNow.AddDays(_jwt.RefreshTokenDays)
        });
        await orderDb.SaveChangesAsync(ct);

        var accessToken = jwtService.GenerateAccessToken(existingToken.User);
        return Ok(new AuthResponse(
            accessToken,
            newRawRefreshToken,
            DateTimeOffset.UtcNow.AddMinutes(_jwt.AccessTokenMinutes),
            new UserInfoDto(
                existingToken.User.Id,
                existingToken.User.Username,
                existingToken.User.FullName,
                existingToken.User.Role.ToString())));
    }

    [AllowAnonymous]
    [HttpPost("auth/logout")]
    public async Task<IActionResult> Logout(
        [FromBody] RefreshTokenRequest request,
        CancellationToken ct)
    {
        var tokenHash = jwtService.HashToken(request.RefreshToken);
        var existingToken = await orderDb.RefreshTokens
            .FirstOrDefaultAsync(t => t.TokenHash == tokenHash, ct);

        if (existingToken is not null && existingToken.RevokedAt is null)
        {
            existingToken.RevokedAt = DateTimeOffset.UtcNow;
            await orderDb.SaveChangesAsync(ct);
        }

        return NoContent();
    }

    [Authorize(Policy = AuthPolicies.AdminOnly)]
    [HttpPatch("users/{id:guid}/status")]
    public async Task<IActionResult> UpdateUserStatus(
        Guid id,
        [FromBody] UpdateUserStatusRequest request,
        CancellationToken ct)
    {
        var user = await orderDb.AppUsers.FirstOrDefaultAsync(u => u.Id == id, ct);
        if (user is null)
            return NotFound(new { message = "Không tìm thấy người dùng." });

        user.IsActive = request.IsActive;
        user.SecurityStamp = Guid.NewGuid().ToString("N");

        await orderDb.SaveChangesAsync(ct);
        cache.Remove(SecurityStampValidator.GetCacheKey(user.Id));

        return NoContent();
    }
}

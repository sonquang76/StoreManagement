namespace Module.Order.Application.DTOs;

public sealed record LoginRequest(string Username, string Password);

public sealed record RefreshTokenRequest(string RefreshToken);

public sealed record UpdateUserStatusRequest(bool IsActive);

public sealed record UserInfoDto(Guid Id, string Username, string FullName, string Role);

public sealed record AuthResponse(
    string AccessToken,
    string RefreshToken,
    DateTimeOffset ExpiresAt,
    UserInfoDto User);

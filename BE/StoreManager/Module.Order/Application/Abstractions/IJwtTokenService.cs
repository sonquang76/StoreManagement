using Module.Order.Domain.Entities;

namespace Module.Order.Application.Abstractions;

public interface IJwtTokenService
{
    string GenerateAccessToken(AppUser user);
    string GenerateRefreshToken();
    string HashToken(string rawToken);
}

namespace Shared.Kernel.Auth;

public class JwtOptions
{
    public const string SectionName = "JwtSettings";

    public required string SecretKey { get; set; }
    public required string Issuer { get; set; }
    public required string Audience { get; set; }
    public int AccessTokenMinutes { get; set; } = 15;
    public int RefreshTokenDays { get; set; } = 7;
}

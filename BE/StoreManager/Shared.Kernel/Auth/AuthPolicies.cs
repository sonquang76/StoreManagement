namespace Shared.Kernel.Auth;

public static class AuthPolicies
{
    public const string AdminOnly = "AdminOnly";
    public const string AdminOrAccountant = "AdminOrAccountant";
    public const string WorkshopStaff = "WorkshopStaff";
}

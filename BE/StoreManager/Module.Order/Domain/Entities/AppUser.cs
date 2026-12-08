using Module.Order.Domain.Enum;
using Shared.Kernel;
using System;
using System.Collections.Generic;
using System.Text;

namespace Module.Order.Domain.Entities
{
    public class AppUser
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public required string Username { get; set; }
        public required string PasswordHash { get; set; }
        public required string FullName { get; set; }
        public string? Phone { get; set; }
        public UserRole Role { get; set; } = UserRole.Staff;
        public decimal BaseSalary { get; set; }
        public SalaryType SalaryType { get; set; } = SalaryType.Monthly;
        public bool IsActive { get; set; } = true;
        public string SecurityStamp { get; set; } = Guid.NewGuid().ToString("N");
        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
        public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
    }
}

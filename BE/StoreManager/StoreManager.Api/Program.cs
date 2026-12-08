
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Module.Catalog.Infrastructure;
using Module.Order.Application.Abstractions;
using Module.Order.Infrastructure;
using Npgsql;
using Shared.Kernel;
using Shared.Kernel.Abstractions;
using Shared.Kernel.Auth;
using StoreManager.Api.Infrastructure;
using StoreManager.Api.Infrastructure.Auth;
using StoreManager.Api.Infrastructure.Seed;

namespace StoreManager.Api
{
    public class Program
    {
        public static async Task Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Add services to the container.

            builder.Services.AddControllers();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();


            var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
           ?? throw new InvalidOperationException("Thiếu ConnectionStrings:DefaultConnection");
            builder.Services.AddScoped(_ => new NpgsqlConnection(connectionString));
            builder.Services.AddDbContext<CatalogDbContext>((sp, opt) =>
            {
                var conn = sp.GetRequiredService<NpgsqlConnection>();
                opt.UseNpgsql(conn, npgsql => npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "catalog"));
            });
            builder.Services.AddDbContext<OrderDbContext>((sp, opt) =>
            {
                var conn = sp.GetRequiredService<NpgsqlConnection>();
                opt.UseNpgsql(conn, npgsql => npgsql.MigrationsHistoryTable("__EFMigrationsHistory", "order"));
            });
            builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();

            // 4. Đăng ký Auth, JWT, IMemoryCache và RBAC Policies
            builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
            builder.Services.AddMemoryCache();
            builder.Services.AddScoped<IJwtTokenService, JwtTokenService>();

            var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
                ?? throw new InvalidOperationException("Thiếu cấu hình JwtSettings trong appsettings.json");

            builder.Services
                .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = jwtOptions.Issuer,
                        ValidateAudience = true,
                        ValidAudience = jwtOptions.Audience,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.Zero,
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SecretKey))
                    };

                    options.Events = new JwtBearerEvents
                    {
                        OnTokenValidated = SecurityStampValidator.ValidateAsync
                    };
                });

            builder.Services.AddAuthorizationBuilder()
                .AddPolicy(AuthPolicies.AdminOnly, p => p.RequireRole(nameof(UserRole.Admin)))
                .AddPolicy(AuthPolicies.AdminOrAccountant, p => p.RequireRole(nameof(UserRole.Admin), nameof(UserRole.Accountant)))
                .AddPolicy(AuthPolicies.WorkshopStaff, p => p.RequireRole(nameof(UserRole.Admin), nameof(UserRole.Staff)));

            builder.Services.AddCors(options =>
            {
                options.AddPolicy("FrontendDev", policy =>
                    policy.WithOrigins("http://localhost:5173", "http://127.0.0.1:5173")
                          .AllowAnyHeader()
                          .AllowAnyMethod());
            });

            var app = builder.Build();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
                await DatabaseSeeder.SeedAsync(app.Services);
            }
            else
            {
                app.UseHttpsRedirection();
            }

            app.UseCors("FrontendDev");

            app.UseAuthentication();
            app.UseAuthorization();


            app.MapControllers();

            await app.RunAsync();
        }
    }
}

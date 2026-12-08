using Module.Catalog.Infrastructure;
using Module.Order.Infrastructure;
using Npgsql;
using Shared.Kernel.Abstractions;
using System.Data;
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
namespace StoreManager.Api.Infrastructure
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly NpgsqlConnection _connection;
        private readonly CatalogDbContext _catalogDb;
        private readonly OrderDbContext _orderDb;
        private DbTransaction? _transaction;
        public UnitOfWork(
            NpgsqlConnection connection,
            CatalogDbContext catalogDb,
            OrderDbContext orderDb)
        {
            _connection = connection;
            _catalogDb = catalogDb;
            _orderDb = orderDb;
        }
        public DbConnection Connection => _connection;
        public DbTransaction? CurrentTransaction => _transaction;
        public async Task BeginTransactionAsync(CancellationToken cancellationToken = default)
        {
            if (_transaction is not null) return;
            if (_connection.State != ConnectionState.Open)
                await _connection.OpenAsync(cancellationToken);
            _transaction = await _connection.BeginTransactionAsync(cancellationToken);
            // Gắn chung 1 Transaction cho cả 2 DbContext
            await _catalogDb.Database.UseTransactionAsync(_transaction, cancellationToken);
            await _orderDb.Database.UseTransactionAsync(_transaction, cancellationToken);
        }
        public async Task CommitAsync(CancellationToken cancellationToken = default)
        {
            if (_transaction is null) return;
            await _catalogDb.SaveChangesAsync(cancellationToken);
            await _orderDb.SaveChangesAsync(cancellationToken);
            await _transaction.CommitAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
        public async Task RollbackAsync(CancellationToken cancellationToken = default)
        {
            if (_transaction is null) return;
            await _transaction.RollbackAsync(cancellationToken);
            await _transaction.DisposeAsync();
            _transaction = null;
        }
        public async ValueTask DisposeAsync()
        {
            if (_transaction is not null)
                await _transaction.DisposeAsync();
            await _connection.DisposeAsync();
        }
    }
}

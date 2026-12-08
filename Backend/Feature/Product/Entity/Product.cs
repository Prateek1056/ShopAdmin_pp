
using System.Security.Claims;
using MongoDB.Driver;
using Net_Backend.Data;

namespace Net_Backend.Feature.Products.Entity
{
    public class Product : Record
    {
        public string Name { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public string Category { get; set; } = string.Empty;

        public int StockQuantity { get; set; }

        public string ImageUrl { get; set; } = string.Empty;

        public string ImagePublicId { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public bool IsDeleted { get; set; }
    }

    public class ProductDb : RecordDB<Product>
    {
        public ProductDb(DBConfiguration dbConfig)
            : this(dbConfig, null)
        {
        }

        public ProductDb(
            DBConfiguration dbConfig,
            ClaimsPrincipal? user)
            : base(dbConfig, user)
        {
        }

        public override string CollectionName => "Product";

        // Atomically reserve stock when an order is placed.
        // Returns false if the product is unavailable or stock is insufficient.
        public async Task<bool> ReserveStockAsync(
            string productId,
            int quantity)
        {
            if (quantity <= 0)
                return false;

            var filter = Builders<Product>.Filter
                .Eq(x => x.Id, productId)
                & Builders<Product>.Filter
                .Eq(x => x.IsDeleted, false)
                & Builders<Product>.Filter
                .Eq(x => x.IsActive, true)
                & Builders<Product>.Filter
                .Gte(x => x.StockQuantity, quantity);

            var update = Builders<Product>.Update
                .Inc(x => x.StockQuantity, -quantity);

            var result = await Collection.UpdateOneAsync(
                filter,
                update
            );

            return result.ModifiedCount == 1;
        }

        // Restore stock if an order is cancelled or order creation fails.
        public async Task RestoreStockAsync(
            string productId,
            int quantity)
        {
            if (quantity <= 0)
                return;

            var filter = Builders<Product>.Filter
                .Eq(x => x.Id, productId);

            var update = Builders<Product>.Update
                .Inc(x => x.StockQuantity, quantity);

            await Collection.UpdateOneAsync(filter, update);
        }
    }
}

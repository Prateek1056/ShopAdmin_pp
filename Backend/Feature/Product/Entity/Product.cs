using System.Security.Claims;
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
    }
}

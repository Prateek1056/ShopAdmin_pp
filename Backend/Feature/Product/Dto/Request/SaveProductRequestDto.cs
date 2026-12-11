namespace Net_Backend.Feature.Products.Dto.Request
{
    public class SaveProductRequestDto
    {
        public string? Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public string Category { get; set; } = string.Empty;

        public int StockQuantity { get; set; }

        public string? ImageUrl { get; set; }

        public bool? IsActive { get; set; }

        public string? ImagePublicId { get; internal set; }
    }
}

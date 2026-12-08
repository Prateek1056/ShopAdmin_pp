
using System.ComponentModel.DataAnnotations;

namespace Net_Backend.Feature.Orders.Dto.Request
{
    public class CreateOrderRequestDto
    {
        [Required]
        public string ProductId { get; set; } = string.Empty;

        [Range(1, 10000)]
        public int Quantity { get; set; }

        [Required]
        [StringLength(100)]
        public string CustomerName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Phone]
        public string Phone { get; set; } = string.Empty;

        [Required]
        public string AddressLine1 { get; set; } = string.Empty;

        public string AddressLine2 { get; set; } = string.Empty;

        [Required]
        public string City { get; set; } = string.Empty;

        [Required]
        public string District { get; set; } = string.Empty;

        [Required]
        public string State { get; set; } = string.Empty;

        [Required]
        public string Country { get; set; } = string.Empty;

        [Required]
        [StringLength(10, MinimumLength = 4)]
        public string PinCode { get; set; } = string.Empty;
    }
}

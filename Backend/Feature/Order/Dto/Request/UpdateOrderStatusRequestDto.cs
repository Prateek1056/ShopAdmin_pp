using Net_Backend.Feature.Orders.Entity;

namespace Net_Backend.Feature.Orders.Dto.Request
{
    public class UpdateOrderStatusRequestDto
    {
        public string OrderId { get; set; } = string.Empty;

        public OrderStatus Status { get; set; }
    }
}

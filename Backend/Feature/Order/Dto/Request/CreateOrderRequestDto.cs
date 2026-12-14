namespace Net_Backend.Feature.Orders.Dto.Request
{
    public class CreateOrderRequestDto
    {
        public string ProductId { get; set; } 

        public int Quantity { get; set; }

        public string CustomerName { get; set; } 

        public string Email { get; set; } 

        public string Phone { get; set; } 

        public string AddressLine1 { get; set; } 

        public string AddressLine2 { get; set; } 

        public string City { get; set; } 

        public string District { get; set; } 

        public string State { get; set; } 

        public string Country { get; set; } 

        public string PinCode { get; set; } 
    }
}

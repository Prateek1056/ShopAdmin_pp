
using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;
using MongoDB.Driver;
using Net_Backend.Data;
using System.Security.Claims;
using System.Text.Json.Serialization;

namespace Net_Backend.Feature.Orders.Entity
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum OrderStatus
    {
        Undefined = 0,
        Pending = 1,
        Confirmed = 2,
        Processing = 3,
        Shipped = 4,
        Delivered = 5,
        Cancelled = 6
    }

    public class Order : Record
    {
        [BsonRepresentation(BsonType.ObjectId)]
        public string UserId { get; set; } = string.Empty;

        public string CustomerName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Phone { get; set; } = string.Empty;

        public string AddressLine1 { get; set; } = string.Empty;

        public string AddressLine2 { get; set; } = string.Empty;

        public string City { get; set; } = string.Empty;

        public string District { get; set; } = string.Empty;

        public string State { get; set; } = string.Empty;

        public string Country { get; set; } = string.Empty;

        public string PinCode { get; set; } = string.Empty;

        [BsonRepresentation(BsonType.ObjectId)]
        public string ProductId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductImageUrl { get; set; } = string.Empty;

        public decimal UnitPrice { get; set; }

        public int Quantity { get; set; }

        public decimal TotalAmount { get; set; }

        public OrderStatus Status { get; set; } = OrderStatus.Pending;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }

    public class OrderDB : RecordDB<Order>
    {
        public OrderDB(
            DBConfiguration dbConfig,
            ClaimsPrincipal? user
        ) : base(dbConfig, user)
        {
        }

        public override string CollectionName => "Orders";

        public async Task<bool> TryUpdateStatusAsync(
            string id,
            OrderStatus currentStatus,
            OrderStatus newStatus)
        {
            var filter = Builders<Order>.Filter
                .Eq(x => x.Id, id)
                & Builders<Order>.Filter
                .Eq(x => x.Status, currentStatus);

            var update = Builders<Order>.Update
                .Set(x => x.Status, newStatus)
                .Set(x => x.UpdatedAt, DateTime.UtcNow);

            var result = await Collection.UpdateOneAsync(
                filter,
                update
            );

            return result.ModifiedCount == 1;
        }
    }
}

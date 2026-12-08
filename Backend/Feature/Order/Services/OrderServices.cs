
using MongoDB.Bson;
using Net_Backend.Data;
using Net_Backend.Feature.Orders.Dto.Request;
using Net_Backend.Feature.Orders.Dto.Response;
using Net_Backend.Feature.Orders.Entity;
using Net_Backend.Feature.Products.Entity;
using Net_Backend.Feature.ApplicationUser.Model;
using Net_Backend.Middleware.ReqContext;
using Net_Backend.Utilities;

namespace Net_Backend.Feature.Orders.Services
{
    public class OrderServices
    {
        private readonly OrderDB _orderDB;
        private readonly ProductDb _productDB;
        private readonly UserDB _userDB;

        public OrderServices(DBConfiguration dbConfig)
        {
            var principal = RequestUser.Principal;

            _orderDB = new OrderDB(dbConfig, principal);
            _productDB = new ProductDb(dbConfig, principal);
            _userDB = new UserDB(dbConfig, principal);
        }

        // CREATE ORDER
        public async Task<ApiResponse<OrderDto>> CreateAsync(
            CreateOrderRequestDto item)
        {
            var response = new ApiResponse<OrderDto>();

            string? productId = null;
            int reservedQuantity = 0;

            try
            {
                if (item == null)
                    return response.ErrorResponse("Invalid order data.");

                var userId = RequestUser.UserId;

                if (string.IsNullOrWhiteSpace(userId) ||
                    !ObjectId.TryParse(userId, out _))
                {
                    return response.ErrorResponse(
                        "Invalid authenticated user.");
                }

                if (!ObjectId.TryParse(item.ProductId, out _))
                    return response.ErrorResponse("Invalid product ID.");

                if (item.Quantity <= 0)
                    return response.ErrorResponse(
                        "Quantity must be greater than zero.");

                // Validate logged-in customer
                var user = await _userDB.GetAsync(userId);

                if (user == null || user.IsDeleted || !user.IsActive)
                    return response.ErrorResponse(
                        "User account not found or inactive.");

                // Get product from database
                var product = await _productDB.GetAsync(item.ProductId);

                if (product == null ||
                    product.IsDeleted ||
                    !product.IsActive)
                {
                    return response.ErrorResponse(
                        "Product is unavailable.");
                }

                // Validate delivery and customer details
                if (string.IsNullOrWhiteSpace(item.CustomerName) ||
                    string.IsNullOrWhiteSpace(item.Email) ||
                    string.IsNullOrWhiteSpace(item.Phone) ||
                    string.IsNullOrWhiteSpace(item.AddressLine1) ||
                    string.IsNullOrWhiteSpace(item.City) ||
                    string.IsNullOrWhiteSpace(item.District) ||
                    string.IsNullOrWhiteSpace(item.State) ||
                    string.IsNullOrWhiteSpace(item.Country) ||
                    string.IsNullOrWhiteSpace(item.PinCode))
                {
                    return response.ErrorResponse(
                        "Please provide all required customer and delivery details.");
                }

                // Atomically reserve product stock
                var stockReserved = await _productDB.ReserveStockAsync(
                    item.ProductId,
                    item.Quantity
                );

                if (!stockReserved)
                {
                    return response.ErrorResponse(
                        "Insufficient stock or product is unavailable.");
                }

                productId = item.ProductId;
                reservedQuantity = item.Quantity;

                // Create order snapshot using database product details
                var order = new Order
                {
                    UserId = userId,

                    CustomerName = item.CustomerName.Trim(),
                    Email = item.Email.Trim().ToLowerInvariant(),
                    Phone = item.Phone.Trim(),

                    AddressLine1 = item.AddressLine1.Trim(),
                    AddressLine2 = item.AddressLine2?.Trim() ?? "",
                    City = item.City.Trim(),
                    District = item.District.Trim(),
                    State = item.State.Trim(),
                    Country = item.Country.Trim(),
                    PinCode = item.PinCode.Trim(),

                    ProductId = product.Id!,
                    ProductName = product.Name,
                    ProductImageUrl = product.ImageUrl,
                    UnitPrice = product.Price,

                    Quantity = item.Quantity,
                    TotalAmount = product.Price * item.Quantity,

                    Status = OrderStatus.Pending,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                var created = await _orderDB.AddAsync(order);

                if (!created)
                {
                    await _productDB.RestoreStockAsync(
                        productId,
                        reservedQuantity
                    );

                    productId = null;
                    reservedQuantity = 0;

                    return response.ErrorResponse(
                        "Failed to create order.");
                }

                response.Data = MapToDto(order);
                response.Success = true;
                response.Message = "Order placed successfully.";
            }
            catch (Exception ex)
            {
                // Restore reserved stock if order creation fails
                if (!string.IsNullOrWhiteSpace(productId) &&
                    reservedQuantity > 0)
                {
                    await _productDB.RestoreStockAsync(
                        productId,
                        reservedQuantity
                    );
                }

                response.AddError(ex);
            }

            return response;
        }

        // GET LOGGED-IN USER ORDERS
        public async Task<ApiResponse<List<OrderDto>>> GetMyOrdersAsync()
        {
            var response = new ApiResponse<List<OrderDto>>();

            try
            {
                var userId = RequestUser.UserId;

                if (string.IsNullOrWhiteSpace(userId))
                    return response.ErrorResponse(
                        "User authentication required.");

                var orders = await _orderDB.GetAllAsync(
                    x => x.UserId == userId
                );

                response.Data = orders
                    .OrderByDescending(x => x.CreatedAt)
                    .Select(MapToDto)
                    .ToList();

                response.Success = true;
                response.Message = "Your orders retrieved successfully.";
            }
            catch (Exception ex)
            {
                response.AddError(ex);
            }

            return response;
        }

        // GET ALL ORDERS - ADMIN ONLY
        public async Task<ApiResponse<List<OrderDto>>> GetAllAsync()
        {
            var response = new ApiResponse<List<OrderDto>>();

            try
            {
                if (!IsAdmin())
                    return response.ErrorResponse(
                        "Only Admin can view all orders.");

                var orders = await _orderDB.GetAllAsync(
                    x => true
                );

                response.Data = orders
                    .OrderByDescending(x => x.CreatedAt)
                    .Select(MapToDto)
                    .ToList();

                response.Success = true;
                response.Message = "Orders retrieved successfully.";
            }
            catch (Exception ex)
            {
                response.AddError(ex);
            }

            return response;
        }

        // UPDATE ORDER STATUS - ADMIN ONLY
        public async Task<ApiResponse<bool>> UpdateStatusAsync(
            UpdateOrderStatusRequestDto item)
        {
            var response = new ApiResponse<bool>();

            try
            {
                if (!IsAdmin())
                    return response.ErrorResponse(
                        "Only Admin can update order status.");

                if (item == null ||
                    !ObjectId.TryParse(item.OrderId, out _))
                {
                    return response.ErrorResponse("Invalid order ID.");
                }

                if (!Enum.IsDefined(typeof(OrderStatus), item.Status))
                    return response.ErrorResponse("Invalid order status.");

                var order = await _orderDB.GetAsync(item.OrderId);

                if (order == null)
                    return response.ErrorResponse("Order not found.");

                var currentStatus = order.Status;
                var newStatus = item.Status;

                if (!IsValidTransition(currentStatus, newStatus))
                {
                    return response.ErrorResponse(
                        $"Cannot change order status from {currentStatus} to {newStatus}.");
                }

                // Compare-and-update prevents duplicate cancellation
                var updated = await _orderDB.TryUpdateStatusAsync(
                    item.OrderId,
                    currentStatus,
                    newStatus
                );

                if (!updated)
                {
                    return response.ErrorResponse(
                        "Order status was changed by another request. Please refresh and try again.");
                }

                // Restore stock only after successful cancellation
                if (newStatus == OrderStatus.Cancelled)
                {
                    await _productDB.RestoreStockAsync(
                        order.ProductId,
                        order.Quantity
                    );
                }

                response.Data = true;
                response.Success = true;
                response.Message = "Order status updated successfully.";
            }
            catch (Exception ex)
            {
                response.AddError(ex);
            }

            return response;
        }

        // ALLOWED ORDER STATUS TRANSITIONS
        private static bool IsValidTransition(
            OrderStatus current,
            OrderStatus next)
        {
            return current switch
            {
                OrderStatus.Pending =>
                    next == OrderStatus.Confirmed ||
                    next == OrderStatus.Cancelled,

                OrderStatus.Confirmed =>
                    next == OrderStatus.Processing ||
                    next == OrderStatus.Cancelled,

                OrderStatus.Processing =>
                    next == OrderStatus.Shipped ||
                    next == OrderStatus.Cancelled,

                OrderStatus.Shipped =>
                    next == OrderStatus.Delivered,

                OrderStatus.Delivered => false,

                OrderStatus.Cancelled => false,

                _ => false
            };
        }

        // CHECK ADMIN
        private static bool IsAdmin()
        {
            return RequestUser.Principal?.Identity?.IsAuthenticated == true
                && RequestUser.Principal.IsInRole(
                    nameof(UserRole.Admin));
        }

        // MAP ENTITY TO DTO
        private static OrderDto MapToDto(Order order)
        {
            return new OrderDto
            {
                Id = order.Id ?? string.Empty,
                UserId = order.UserId,

                CustomerName = order.CustomerName,
                Email = order.Email,
                Phone = order.Phone,

                AddressLine1 = order.AddressLine1,
                AddressLine2 = order.AddressLine2,
                City = order.City,
                District = order.District,
                State = order.State,
                Country = order.Country,
                PinCode = order.PinCode,

                ProductId = order.ProductId,
                ProductName = order.ProductName,
                ProductImageUrl = order.ProductImageUrl,

                UnitPrice = order.UnitPrice,
                Quantity = order.Quantity,
                TotalAmount = order.TotalAmount,

                Status = order.Status,
                CreatedAt = order.CreatedAt,
                UpdatedAt = order.UpdatedAt
            };
        }
    }
}

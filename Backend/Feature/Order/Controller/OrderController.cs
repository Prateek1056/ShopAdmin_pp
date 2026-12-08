
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using Net_Backend.Common;
using Net_Backend.Data;
using Net_Backend.Feature.ApplicationUser.Model;
using Net_Backend.Feature.Orders.Dto.Request;
using Net_Backend.Feature.Orders.Dto.Response;
using Net_Backend.Feature.Orders.Services;
using Net_Backend.Utilities;

namespace Net_Backend.Feature.Orders.Controller
{
    [Route("api/Orders")]
    [Authorize]
    public class OrderController : ApiControllerBase
    {
        private readonly OrderServices _orderServices;

        public OrderController(
            DBConfiguration dbConfig,
            OrderServices orderServices)
            : base(dbConfig)
        {
            _orderServices = orderServices;
        }

        [HttpPost("Create")]
        [Authorize(Roles = nameof(UserRole.User))]
        public async Task<ApiResponse<OrderDto>> Create(
            [FromBody] CreateOrderRequestDto? item)
        {
            var response = new ApiResponse<OrderDto>();

            try
            {
                if (!ValidateModelState(response))
                    return response;

                if (item == null)
                    return response.ErrorResponse("Invalid order data.");

                if (!ObjectId.TryParse(item.ProductId, out _))
                    return response.ErrorResponse("Invalid product ID.");

                return await _orderServices.CreateAsync(item);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Create Order Error: {ex}");

                return response.ErrorResponse(
                    "An unexpected error occurred while creating the order.");
            }
        }

        [HttpGet("MyOrders")]
        [Authorize(Roles = nameof(UserRole.User))]
        public async Task<ApiResponse<List<OrderDto>>> GetMyOrders()
        {
            return await _orderServices.GetMyOrdersAsync();
        }

        [HttpGet("GetAll")]
        [Authorize(Roles = nameof(UserRole.Admin))]
        public async Task<ApiResponse<List<OrderDto>>> GetAll()
        {
            return await _orderServices.GetAllAsync();
        }

        [HttpPost("UpdateStatus")]
        [Authorize(Roles = nameof(UserRole.Admin))]
        public async Task<ApiResponse<bool>> UpdateStatus(
            [FromBody] UpdateOrderStatusRequestDto? item)
        {
            var response = new ApiResponse<bool>();

            try
            {
                if (!ValidateModelState(response))
                    return response;

                if (item == null)
                    return response.ErrorResponse("Invalid order data.");

                if (!ObjectId.TryParse(item.OrderId, out _))
                    return response.ErrorResponse("Invalid order ID.");

                return await _orderServices.UpdateStatusAsync(item);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Update Order Status Error: {ex}");

                return response.ErrorResponse(
                    "An unexpected error occurred while updating the order status.");
            }
        }
    }
}
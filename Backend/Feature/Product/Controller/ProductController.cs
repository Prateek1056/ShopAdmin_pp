using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Bson;
using Net_Backend.Common;
using Net_Backend.Data;
using Net_Backend.Feature.ApplicationUser.Model;
using Net_Backend.Feature.Products.Dto.Request;
using Net_Backend.Feature.Products.Dto.Response;
using Net_Backend.Feature.Products.Services;
using Net_Backend.Utilities;
using Net_Backend.Services.Cloudinary;

namespace Net_Backend.Feature.Products.Controller
{
    [Route("api/Product")]
    [Authorize(Roles = nameof(UserRole.Admin))]
    public class ProductController : ApiControllerBase
    {
        private readonly ProductServices _productServices;
        private readonly CloudinaryImageService _cloudinaryImageService;
        public ProductController(
     DBConfiguration dbConfig,
     ProductServices productServices,
     CloudinaryImageService cloudinaryImageService)
     : base(dbConfig)
        {
            _productServices = productServices;
            _cloudinaryImageService = cloudinaryImageService;
        }

        // GET ALL PRODUCTS
        [AllowAnonymous]
        [HttpGet("GetAll")]
        public async Task<ApiResponse<List<ProductDto>>> GetAll()
        {
            return await _productServices.GetAllAsync();
        }

        // GET PRODUCT BY ID
        [AllowAnonymous]
        [HttpGet("GetById/{id}")]
        public async Task<ApiResponse<ProductDto>> GetById(string id)
        {
            var response = new ApiResponse<ProductDto>();

            if (!ObjectId.TryParse(id, out _))
                return response.ErrorResponse("Invalid product ID.");

            return await _productServices.GetByIdAsync(id);
        }

        // CREATE OR UPDATE PRODUCT
        [HttpPost("Save")]
        public async Task<ApiResponse<bool>> Save(
            [FromBody] SaveProductRequestDto? item)
        {
            var response = new ApiResponse<bool>();

            if (!ValidateModelState(response))
                return response;

            if (item == null)
                return response.ErrorResponse("Invalid product data.");

            if (!string.IsNullOrWhiteSpace(item.Id) &&
                !ObjectId.TryParse(item.Id, out _))
            {
                return response.ErrorResponse("Invalid product ID.");
            }

            return await _productServices.SaveAsync(item);
        }

        // SOFT DELETE PRODUCT
        [HttpPost("Delete")]
        public async Task<ApiResponse<bool>> Delete(
            [FromBody] DeleteProductRequestDto? item)
        {
            var response = new ApiResponse<bool>();

            if (!ValidateModelState(response))
                return response;

            if (item == null)
                return response.ErrorResponse("Invalid product data.");

            if (!ObjectId.TryParse(item.Id, out _))
                return response.ErrorResponse("Invalid product ID.");

            return await _productServices.DeleteAsync(item.Id);
        }

        // UPLOAD PRODUCT IMAGE
        [HttpPost("UploadImage")]
        [Consumes("multipart/form-data")]
        public async Task<ApiResponse<CloudinaryImageResult>> UploadImage(
            [FromForm] IFormFile? file)
        {
            var response = new ApiResponse<CloudinaryImageResult>();

            try
            {
                if (file == null || file.Length == 0)
                {
                    response.AddError("Please select a product image.");
                    return response;
                }

                var result = await _cloudinaryImageService
                    .UploadProductImageAsync(file);

                response.Data = result;
                response.Success = true;
                response.Message = "Product image uploaded successfully.";
            }
            catch (Exception ex)
            {
                response.AddError(ex);
            }

            return response;
        }
    }
}

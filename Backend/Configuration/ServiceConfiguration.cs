using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Net_Backend.Common.Validation;
using Net_Backend.Data;
using Net_Backend.Utilities;

namespace Net_Backend.Configuration
{
    public static class ServiceConfiguration
    {
        public static void AddAppConfiguration(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            var dbConfig = configuration
                .GetSection("DBConfiguration")
                .Get<DBConfiguration>()
                ?? throw new InvalidOperationException(
                    "DBConfiguration section is missing.");

            services.AddSingleton(dbConfig);
            services.AddSingleton<MongoDBContext>();

            services.AddValidatorsFromAssembly(typeof(ServiceConfiguration).Assembly);
            ValidatorOptions.Global.DefaultRuleLevelCascadeMode = CascadeMode.Stop;
        }

        public static IMvcBuilder AddApiValidation(this IMvcBuilder builder)
        {
            builder.AddMvcOptions(options =>
            {
                options.Filters.Add<FluentValidationActionFilter>();
            });

            builder.ConfigureApiBehaviorOptions(options =>
            {
                options.InvalidModelStateResponseFactory = context =>
                {
                    var errors = context.ModelState
                        .Where(entry => entry.Value?.Errors.Count > 0)
                        .SelectMany(entry => entry.Value!.Errors.Select(error =>
                            new ApiError(
                                entry.Key,
                                string.IsNullOrWhiteSpace(error.ErrorMessage)
                                    ? "Invalid value."
                                    : error.ErrorMessage)))
                        .ToList();

                    var response = new ApiResponse<object>
                    {
                        Success = false,
                        Message = errors.Count == 1
                            ? errors[0].Message
                            : "One or more validation errors occurred.",
                        Data = null,
                        Errors = errors
                    };

                    return new BadRequestObjectResult(response);
                };
            });

            return builder;
        }
    }
}

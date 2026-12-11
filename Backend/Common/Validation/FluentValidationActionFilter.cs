using FluentValidation;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Net_Backend.Common.Validation
{
    public class FluentValidationActionFilter : IAsyncActionFilter, IOrderedFilter
    {
        // Execute before ModelStateInvalidFilter (-2000) so FluentValidation failures
        // populate ModelState before [ApiController] short-circuits with HTTP 400.
        public int Order => -3000;

        public async Task OnActionExecutionAsync(
            ActionExecutingContext context,
            ActionExecutionDelegate next)
        {
            foreach (var argument in context.ActionArguments.Values)
            {
                if (argument is null)
                    continue;

                var argumentType = argument.GetType();
                if (IsSimpleOrUnsupportedType(argumentType))
                    continue;

                var validatorType = typeof(IValidator<>).MakeGenericType(argumentType);
                if (context.HttpContext.RequestServices.GetService(validatorType) is not IValidator validator)
                    continue;

                var validationContext = new ValidationContext<object>(argument);
                var validationResult = await validator.ValidateAsync(
                    validationContext,
                    context.HttpContext.RequestAborted);

                if (!validationResult.IsValid)
                {
                    foreach (var error in validationResult.Errors)
                    {
                        context.ModelState.AddModelError(
                            error.PropertyName,
                            error.ErrorMessage);
                    }
                }
            }

            await next();
        }

        private static bool IsSimpleOrUnsupportedType(Type type)
        {
            var underlyingType = Nullable.GetUnderlyingType(type) ?? type;

            return underlyingType.IsPrimitive
                || underlyingType.IsEnum
                || underlyingType == typeof(string)
                || underlyingType == typeof(decimal)
                || underlyingType == typeof(DateTime)
                || underlyingType == typeof(DateTimeOffset)
                || underlyingType == typeof(TimeSpan)
                || underlyingType == typeof(Guid)
                || typeof(IFormFile).IsAssignableFrom(underlyingType)
                || typeof(CancellationToken).IsAssignableFrom(underlyingType);
        }
    }
}

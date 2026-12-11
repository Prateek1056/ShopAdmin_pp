using FluentValidation;
using Net_Backend.Common.Validation;
using Net_Backend.Feature.Orders.Dto.Request;

namespace Net_Backend.Feature.Orders.Validators
{
    public class UpdateOrderStatusRequestValidator : AbstractValidator<UpdateOrderStatusRequestDto>
    {
        public UpdateOrderStatusRequestValidator()
        {
            RuleFor(x => x.OrderId)
                .NotEmpty().WithMessage("Order ID is required.")
                .ValidObjectId().WithMessage("Invalid order ID.");

            RuleFor(x => x.Status)
                .IsInEnum().WithMessage("Invalid order status.");
        }
    }
}

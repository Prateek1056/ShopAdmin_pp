using FluentValidation;
using Net_Backend.Common.Validation;
using Net_Backend.Feature.Orders.Dto.Request;

namespace Net_Backend.Feature.Orders.Validators
{
    public class CreateOrderRequestValidator : AbstractValidator<CreateOrderRequestDto>
    {
        public CreateOrderRequestValidator()
        {
            RuleFor(x => x.ProductId)
                .NotEmpty().WithMessage("Product ID is required.")
                .ValidObjectId().WithMessage("Invalid product ID.");

            RuleFor(x => x.Quantity)
                .InclusiveBetween(1, 10000)
                .WithMessage("Quantity must be between 1 and 10000.");

            RuleFor(x => x.CustomerName)
                .NotEmpty().WithMessage("Customer name is required.")
                .MaximumLength(100).WithMessage("Customer name must not exceed 100 characters.");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required.")
                .EmailAddress().WithMessage("A valid email address is required.");

            RuleFor(x => x.Phone)
                .NotEmpty().WithMessage("Phone number is required.")
                .ValidPhoneNumber();

            RuleFor(x => x.AddressLine1)
                .NotEmpty().WithMessage("Address line 1 is required.");

            RuleFor(x => x.City)
                .NotEmpty().WithMessage("City is required.");

            RuleFor(x => x.District)
                .NotEmpty().WithMessage("District is required.");

            RuleFor(x => x.State)
                .NotEmpty().WithMessage("State is required.");

            RuleFor(x => x.Country)
                .NotEmpty().WithMessage("Country is required.");

            RuleFor(x => x.PinCode)
                .NotEmpty().WithMessage("Pin code is required.")
                .Length(4, 10).WithMessage("Pin code must be between 4 and 10 characters.");
        }
    }
}

using FluentValidation;
using Net_Backend.Common.Validation;
using Net_Backend.Feature.Products.Dto.Request;

namespace Net_Backend.Feature.Products.Validators
{
    public class SaveProductRequestValidator : AbstractValidator<SaveProductRequestDto>
    {
        public SaveProductRequestValidator()
        {
            RuleFor(x => x.Id)
                .ValidObjectId().WithMessage("Invalid product ID.")
                .When(x => !string.IsNullOrWhiteSpace(x.Id));

            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Product name is required.")
                .MaximumLength(100).WithMessage("Product name must not exceed 100 characters.");

            RuleFor(x => x.Description)
                .MaximumLength(1000).WithMessage("Description must not exceed 1000 characters.");

            RuleFor(x => x.Price)
                .InclusiveBetween(0.01m, 999999999m)
                .WithMessage("Price must be between 0.01 and 999999999.");

            RuleFor(x => x.Category)
            .Must(category => new[]
            {
                "Electronics" , "Home Decor" , "Apparel" , "Accessories"
                }.Contains(category))
                .WithMessage("Please select a valid product category.");
            RuleFor(x => x.StockQuantity)
           .GreaterThanOrEqualTo(0)
           .WithMessage("Stock quantity cannot be negative.");
        }
    }
}
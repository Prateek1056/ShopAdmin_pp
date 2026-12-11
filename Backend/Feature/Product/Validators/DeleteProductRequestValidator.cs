using FluentValidation;
using Net_Backend.Common.Validation;
using Net_Backend.Feature.Products.Dto.Request;

namespace Net_Backend.Feature.Products.Validators
{
    public class DeleteProductRequestValidator : AbstractValidator<DeleteProductRequestDto>
    {
        public DeleteProductRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEmpty().WithMessage("Product ID is required.")
                .ValidObjectId().WithMessage("Invalid product ID.");
        }
    }
}

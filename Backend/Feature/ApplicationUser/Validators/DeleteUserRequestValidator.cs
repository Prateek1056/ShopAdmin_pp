using FluentValidation;
using Net_Backend.Common.Validation;
using Net_Backend.Feature.ApplicationUser.Dto.Request;

namespace Net_Backend.Feature.ApplicationUser.Validators
{
    public class DeleteUserRequestValidator : AbstractValidator<DeleteUserRequest>
    {
        public DeleteUserRequestValidator()
        {
            RuleFor(x => x.Id)
                .NotEmpty().WithMessage("User ID is required.")
                .ValidObjectId().WithMessage("Invalid user ID.");
        }
    }
}

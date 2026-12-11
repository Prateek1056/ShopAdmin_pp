using FluentValidation;
using Net_Backend.Common.Validation;
using Net_Backend.Feature.ApplicationUser.Dto.Request;

namespace Net_Backend.Feature.ApplicationUser.Validators
{
    public class SaveUserRequestValidator : AbstractValidator<SaveUserRequest>
    {
        public SaveUserRequestValidator()
        {
            RuleFor(x => x.Id)
                .ValidObjectId().WithMessage("Invalid user ID.")
                .When(x => !string.IsNullOrWhiteSpace(x.Id));

            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Name is required.")
                .Length(2, 100).WithMessage("Name must be between 2 and 100 characters.");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required.")
                .EmailAddress().WithMessage("A valid email address is required.");

            RuleFor(x => x.ContactNumber)
                .NotEmpty().WithMessage("Contact number is required.")
                .ValidPhoneNumber();

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required.")
                .MinimumLength(6).WithMessage("Password must be at least 6 characters long.")
                .When(x => string.IsNullOrWhiteSpace(x.Id));

            RuleFor(x => x.Password)
                .MinimumLength(6).WithMessage("Password must be at least 6 characters long.")
                .When(x => !string.IsNullOrWhiteSpace(x.Id) && !string.IsNullOrWhiteSpace(x.Password));

            RuleFor(x => x.Gender)
                .IsInEnum().WithMessage("Invalid gender value.");

            RuleFor(x => x.Role)
                .IsInEnum().WithMessage("Invalid user role.");
        }
    }
}

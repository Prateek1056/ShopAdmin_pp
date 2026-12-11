using FluentValidation;
using Net_Backend.Common.Validation;
using Net_Backend.Feature.Auth.DTO.Request;

namespace Net_Backend.Feature.Auth.Validators
{
    public class RegisterRequestValidator : AbstractValidator<RegisterRequestDto>
    {
        public RegisterRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Name is required.")
                .Length(2, 100).WithMessage("Name must be between 2 and 100 characters.");

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required.")
                .EmailAddress().WithMessage("A valid email address is required.");

            RuleFor(x => x.ContactNumber)
                .NotEmpty().WithMessage("Phone number is required.")
                .ValidPhoneNumber();

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required.")
                .MinimumLength(8).WithMessage("Password must be at least 8 characters long.");

            RuleFor(x => x.Gender)
                .IsInEnum().WithMessage("Invalid gender value.");

            RuleFor(x => x.Role)
                .IsInEnum().WithMessage("Invalid role value.");
        }
    }
}

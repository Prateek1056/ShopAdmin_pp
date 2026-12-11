using FluentValidation;
using MongoDB.Bson;

namespace Net_Backend.Common.Validation
{
    public static class ValidationExtensions
    {
        private const string PhonePattern = @"^\+?[0-9\s\-()]{7,20}$";

        public static IRuleBuilderOptions<T, string?> ValidObjectId<T>(
            this IRuleBuilder<T, string?> ruleBuilder)
        {
            return ruleBuilder
                .Must(id => ObjectId.TryParse(id, out _))
                .WithMessage("Invalid ID format.");
        }

        public static IRuleBuilderOptions<T, string> ValidPhoneNumber<T>(
            this IRuleBuilder<T, string> ruleBuilder)
        {
            return ruleBuilder
                .Matches(PhonePattern)
                .WithMessage("A valid phone number is required.");
        }
    }
}

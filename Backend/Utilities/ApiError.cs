using System.Text.Json.Serialization;

namespace Net_Backend.Utilities
{
    public class ApiError
    {
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? Field { get; set; }

        public string Message { get; set; }

        public ApiError(string message)
        {
            Message = message;
        }

        public ApiError(string field, string message)
        {
            Field = field;
            Message = message;
        }
    }
}

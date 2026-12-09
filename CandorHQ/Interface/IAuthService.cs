using CandorHQ.Models;

namespace CandorHQ.Interface
{
    public interface IAuthService
    {
        Task<(
            bool Success,
            string Message,
            string? Token,
            int? UserId,
            string? EmailAddress
        )> LoginAsync(LoginRequest request);
    }
}
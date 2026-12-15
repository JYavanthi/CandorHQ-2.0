
using CandorHQ.Models;
using CandorHQ.Modules;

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

        Task<List<UserRegistration>> GetAllActiveUsersAsync();
        Task<bool> ResetPasswordAsync(int userId, string newPassword);
    }
}

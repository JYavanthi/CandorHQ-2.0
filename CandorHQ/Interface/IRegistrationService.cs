using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IRegistrationService
    {
        Task<(bool Success, string Message, int? UserId)> RegisterAsync(
            UserRegistration user);

        Task<List<UserRegistration>> GetActiveUsersAsync();
    }
}
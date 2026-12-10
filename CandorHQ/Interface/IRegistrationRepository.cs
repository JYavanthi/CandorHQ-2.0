using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IRegistrationRepository
    {
        Task<bool> EmailExistsAsync(string email);

        Task<int> RegisterAsync(UserRegistration user);

        Task<List<UserRegistration>> GetActiveUsersAsync();
    }
}
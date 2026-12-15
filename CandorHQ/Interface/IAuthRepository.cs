
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IAuthRepository
    {
        Task<UserRegistration?> GetUserByEmailAsync(string emailAddress);

        Task<UserRegistration?> GetUserByIdAsync(int userId);

        Task<List<UserRegistration>> GetAllActiveUsersAsync();

        Task<bool> UpdatePasswordHashAsync(int userId, string passwordHash);
    }
}

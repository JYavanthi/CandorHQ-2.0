
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IAuthRepository
    {
        Task<UserRegistration?> GetUserByEmailAsync(string emailAddress);

        Task<UserRegistration?> GetUserByIdAsync(int userId);
    }
}

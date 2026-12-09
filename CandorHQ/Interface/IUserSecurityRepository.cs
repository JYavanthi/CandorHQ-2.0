
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IUserSecurityRepository
    {
        Task<int> SaveAsync(UserSecurityAndPreference security);
    }
}

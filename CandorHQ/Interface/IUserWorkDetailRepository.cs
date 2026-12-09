
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IUserWorkDetailRepository
    {
        Task<int> SaveAsync(UserWorkDetail workDetail);
    }
}

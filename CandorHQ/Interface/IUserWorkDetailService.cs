
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IUserWorkDetailService
    {
        Task<(bool Success, string Message, int? WorkDetailId)>
            SaveAsync(UserWorkDetail workDetail);
    }
}

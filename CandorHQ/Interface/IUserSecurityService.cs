
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IUserSecurityService
    {
        Task<(bool Success, string Message, int? SecurityPreferenceId)>
            SaveAsync(UserSecurityAndPreference security);
    }
}

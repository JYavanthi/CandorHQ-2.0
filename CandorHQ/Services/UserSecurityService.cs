
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class UserSecurityService : IUserSecurityService
    {
        private readonly IUserSecurityRepository _repository;

        public UserSecurityService(IUserSecurityRepository repository)
        {
            _repository = repository;
        }

        public async Task<(bool Success, string Message, int? SecurityPreferenceId)>
            SaveAsync(UserSecurityAndPreference security)
        {
            if (security == null)
                return (false, "Security details are required.", null);

            if (security.UserId == null || security.UserId <= 0)
                return (false, "Valid UserId is required.", null);

            if (string.IsNullOrWhiteSpace(security.SecurityQuestion1))
                return (false, "Security question 1 is required.", null);

            if (string.IsNullOrWhiteSpace(security.SecurityAnswer1))
                return (false, "Security answer 1 is required.", null);

            if (string.IsNullOrWhiteSpace(security.SecurityQuestion2))
                return (false, "Security question 2 is required.", null);

            if (string.IsNullOrWhiteSpace(security.SecurityAnswer2))
                return (false, "Security answer 2 is required.", null);

            security.SecurityAnswer1 = security.SecurityAnswer1.Trim();
            security.SecurityAnswer2 = security.SecurityAnswer2.Trim();

            security.IsActive = true;
            security.IsDeleted = false;
            security.CreatedDate = DateTime.UtcNow;

            int id = await _repository.SaveAsync(security);

            return (true, "User security preferences saved successfully.", id);
        }
    }
}

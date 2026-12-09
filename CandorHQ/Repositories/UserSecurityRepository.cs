
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class UserSecurityRepository : IUserSecurityRepository
    {
        private readonly CandorHqDbContext _context;

        public UserSecurityRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<int> SaveAsync(UserSecurityAndPreference security)
        {
            await _context.UserSecurityAndPreferences.AddAsync(security);

            await _context.SaveChangesAsync();

            return security.SecurityPreferenceId;
        }
    }
}

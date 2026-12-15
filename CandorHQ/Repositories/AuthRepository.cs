
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class AuthRepository : IAuthRepository
    {
        private readonly CandorHqDbContext _context;

        public AuthRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<UserRegistration?> GetUserByEmailAsync(
            string emailAddress)
        {
            var normalizedEmail = emailAddress.Trim();

            return await _context.UserRegistrations
                .FirstOrDefaultAsync(x =>
                    x.EmailAddress == normalizedEmail &&
                    x.IsActive == true &&
                    x.IsDeleted == false);
        }

        public async Task<UserRegistration?> GetUserByIdAsync(int userId)
        {
            return await _context.UserRegistrations
                .FirstOrDefaultAsync(x =>
                    x.UserId == userId &&
                    x.IsActive == true &&
                    x.IsDeleted == false);
        }

        public async Task<List<UserRegistration>> GetAllActiveUsersAsync()
        {
            return await _context.UserRegistrations
                .AsNoTracking()
                .Where(x =>
                    x.IsActive == true &&
                    x.IsDeleted == false)
                .OrderBy(x => x.FirstName)
                .ToListAsync();
        }


        public async Task<bool> UpdatePasswordHashAsync(
            int userId,
            string passwordHash)
        {
            var user = await _context.UserRegistrations
                .FirstOrDefaultAsync(x =>
                    x.UserId == userId &&
                    x.IsActive == true &&
                    x.IsDeleted == false);

            if (user == null)
                return false;

            user.Password = passwordHash;
            user.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            return true;
        }

    }
}

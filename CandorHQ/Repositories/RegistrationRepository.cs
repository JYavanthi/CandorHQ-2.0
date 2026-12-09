using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class RegistrationRepository : IRegistrationRepository
    {
        private readonly CandorHqDbContext _context;

        public RegistrationRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            return await _context.UserRegistrations
                .AnyAsync(x => x.EmailAddress == email);
        }

        public async Task<int> RegisterAsync(UserRegistration user)
        {
            await _context.UserRegistrations.AddAsync(user);

            await _context.SaveChangesAsync();

            return user.UserId;
        }
    }
}
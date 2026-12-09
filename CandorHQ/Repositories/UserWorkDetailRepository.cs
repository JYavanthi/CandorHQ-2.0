
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class UserWorkDetailRepository : IUserWorkDetailRepository
    {
        private readonly CandorHqDbContext _context;

        public UserWorkDetailRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<int> SaveAsync(UserWorkDetail workDetail)
        {
            await _context.UserWorkDetails.AddAsync(workDetail);

            await _context.SaveChangesAsync();

            return workDetail.WorkDetailId;
        }
    }
}

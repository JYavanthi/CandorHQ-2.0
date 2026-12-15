
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repository
{
    public class SupportRepository : ISupportRepository
    {
        private readonly CandorHqDbContext _context;

        public SupportRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<Support>> GetAllSupportsAsync()
        {
            return await _context.Supports
                .AsNoTracking()
                .Where(s => s.IsActive == true)
                .OrderBy(s => s.SupportName)
                .ToListAsync();
        }
    }
}

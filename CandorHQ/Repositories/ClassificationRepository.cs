using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repository
{
    public class ClassificationRepository : IClassificationRepository
    {
        private readonly CandorHqDbContext _context;

        public ClassificationRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<Classification>> GetAllClassificationsAsync()
        {
            return await _context.Classifications
                .AsNoTracking()
                .OrderBy(c => c.ClassificationName)
                .ToListAsync();
        }
    }
}
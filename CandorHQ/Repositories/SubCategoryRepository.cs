using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repository
{
    public class SubCategoryRepository : ISubCategoryRepository
    {
        private readonly CandorHqDbContext _context;

        public SubCategoryRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<CategoryTyp>> GetAllSubCategoriesAsync(int? categoryId)
        {
            var query = _context.CategoryTyps
                .AsNoTracking()
                .Where(c => c.IsActive == true);

            if (categoryId.HasValue)
            {
                query = query.Where(c => c.CategoryId == categoryId.Value);
            }

            return await query
                .OrderBy(c => c.CategoryType)
                .ToListAsync();
        }
    }
}
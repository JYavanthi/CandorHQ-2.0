using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repository
{
    public class CategoryRepository : ICategoryRepository
    {
        private readonly CandorHqDbContext _context;

        public CategoryRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<Category>> GetAllCategoriesAsync(int? supportId)
        {
            var query = _context.Categories
                .AsNoTracking()
                .Where(c => c.IsActive == true);

            if (supportId.HasValue)
            {
                query = query.Where(c => c.SupportId == supportId.Value);
            }

            return await query
                .OrderBy(c => c.CategoryName)
                .ToListAsync();
        }
    }
}
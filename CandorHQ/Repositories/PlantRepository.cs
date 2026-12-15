using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repository
{
    public class PlantRepository : IPlantRepository
    {
        private readonly CandorHqDbContext _context;

        public PlantRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<PlantMaster>> GetAllPlantsAsync()
        {
            return await _context.PlantMasters
                .AsNoTracking()
                .Where(p => p.IsActive == true)
                .OrderBy(p => p.Name)
                .ToListAsync();
        }
    }
}
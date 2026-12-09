
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class ModuleRepository : IModuleRepository
    {
        private readonly CandorHqDbContext _context;

        public ModuleRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<Support>> GetAllAsync()
        {
            return await _context.Supports
                .AsNoTracking()
                .OrderBy(x => x.SupportName)
                .ToListAsync();
        }

        public async Task<Support?> GetByIdAsync(int id)
        {
            return await _context.Supports
                .FirstOrDefaultAsync(x => x.SupportId == id);
        }

        public async Task<List<Support>> GetParentModulesAsync()
        {
            return await _context.Supports
                .AsNoTracking()
                .Where(x => x.ParentId == null || x.ParentId == 0)
                .OrderBy(x => x.SupportName)
                .ToListAsync();
        }

        public async Task<Support> CreateAsync(Support module)
        {
            module.CreatedDate = DateTime.Now;

            _context.Supports.Add(module);
            await _context.SaveChangesAsync();

            return module;
        }

        public async Task<bool> UpdateAsync(Support module)
        {
            var existingModule = await _context.Supports
                .FirstOrDefaultAsync(x => x.SupportId == module.SupportId);

            if (existingModule == null)
                return false;

            existingModule.SupportName = module.SupportName;
            existingModule.ParentId = module.ParentId;
            existingModule.IsActive = module.IsActive;
            existingModule.IsVisible = module.IsVisible;
            existingModule.IsRpmreq = module.IsRpmreq;
            existingModule.IsHodreq = module.IsHodreq;
            existingModule.Image = module.Image;
            existingModule.Url = module.Url;
            existingModule.UpdatedBy = module.UpdatedBy;
            existingModule.UpdatedDate = DateTime.Now;

            await _context.SaveChangesAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var module = await _context.Supports
                .FirstOrDefaultAsync(x => x.SupportId == id);

            if (module == null)
                return false;

            // Soft delete
            module.IsActive = false;
            module.UpdatedDate = DateTime.Now;

            await _context.SaveChangesAsync();

            return true;
        }
    }
}

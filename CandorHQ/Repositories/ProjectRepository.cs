
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class ProjectRepository : IProjectRepository
    {
        private readonly CandorHqDbContext _context;

        public ProjectRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<ProjectMgmt>> GetAllAsync()
        {
            return await _context.ProjectMgmts
                .AsNoTracking()
                .OrderByDescending(x => x.ProjectMgmtId)
                .ToListAsync();
        }

        public async Task<ProjectMgmt?> GetByIdAsync(int id)
        {
            return await _context.ProjectMgmts
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.ProjectMgmtId == id);
        }
    }
}


using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IProjectService
    {
        Task<List<ProjectMgmt>> GetAllAsync();

        Task<ProjectMgmt?> GetByIdAsync(int id);
    }
}


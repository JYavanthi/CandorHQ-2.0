
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IProjectRepository
    {
        Task<List<ProjectMgmt>> GetAllAsync();

        Task<ProjectMgmt?> GetByIdAsync(int id);
    }
}

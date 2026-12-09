
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class ProjectService : IProjectService
    {
        private readonly IProjectRepository _projectRepository;

        public ProjectService(IProjectRepository projectRepository)
        {
            _projectRepository = projectRepository;
        }

        public async Task<List<ProjectMgmt>> GetAllAsync()
        {
            return await _projectRepository.GetAllAsync();
        }

        public async Task<ProjectMgmt?> GetByIdAsync(int id)
        {
            return await _projectRepository.GetByIdAsync(id);
        }
    }
}

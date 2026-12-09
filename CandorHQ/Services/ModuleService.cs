
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class ModuleService : IModuleService
    {
        private readonly IModuleRepository _moduleRepository;

        public ModuleService(IModuleRepository moduleRepository)
        {
            _moduleRepository = moduleRepository;
        }

        public async Task<List<Support>> GetAllAsync()
        {
            return await _moduleRepository.GetAllAsync();
        }

        public async Task<Support?> GetByIdAsync(int id)
        {
            return await _moduleRepository.GetByIdAsync(id);
        }

        public async Task<List<Support>> GetParentModulesAsync()
        {
            return await _moduleRepository.GetParentModulesAsync();
        }

        public async Task<Support> CreateAsync(Support module)
        {
            return await _moduleRepository.CreateAsync(module);
        }

        public async Task<bool> UpdateAsync(Support module)
        {
            return await _moduleRepository.UpdateAsync(module);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _moduleRepository.DeleteAsync(id);
        }
    }
}


using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IModuleRepository
    {
        Task<List<Support>> GetAllAsync();

        Task<Support?> GetByIdAsync(int id);

        Task<List<Support>> GetParentModulesAsync();

        Task<Support> CreateAsync(Support module);

        Task<bool> UpdateAsync(Support module);

        Task<bool> DeleteAsync(int id);
    }
}

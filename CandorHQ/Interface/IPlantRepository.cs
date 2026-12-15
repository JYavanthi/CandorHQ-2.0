using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IPlantRepository
    {
        Task<List<PlantMaster>> GetAllPlantsAsync();
    }
}
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IPlantService
    {
        Task<List<PlantMaster>> GetAllPlantsAsync();
    }
}
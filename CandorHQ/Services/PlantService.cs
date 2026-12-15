using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Service
{
    public class PlantService : IPlantService
    {
        private readonly IPlantRepository _plantRepository;

        public PlantService(IPlantRepository plantRepository)
        {
            _plantRepository = plantRepository;
        }

        public async Task<List<PlantMaster>> GetAllPlantsAsync()
        {
            return await _plantRepository.GetAllPlantsAsync();
        }
    }
}
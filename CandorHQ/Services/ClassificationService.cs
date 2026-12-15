using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Service
{
    public class ClassificationService : IClassificationService
    {
        private readonly IClassificationRepository _classificationRepository;

        public ClassificationService(
            IClassificationRepository classificationRepository)
        {
            _classificationRepository = classificationRepository;
        }

        public async Task<List<Classification>> GetAllClassificationsAsync()
        {
            return await _classificationRepository.GetAllClassificationsAsync();
        }
    }
}
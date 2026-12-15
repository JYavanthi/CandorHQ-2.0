
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Service
{
    public class SupportService : ISupportService
    {
        private readonly ISupportRepository _supportRepository;

        public SupportService(ISupportRepository supportRepository)
        {
            _supportRepository = supportRepository;
        }

        public async Task<List<Support>> GetAllSupportsAsync()
        {
            return await _supportRepository.GetAllSupportsAsync();
        }
    }
}

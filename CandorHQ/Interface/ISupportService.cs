
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface ISupportService
    {
        Task<List<Support>> GetAllSupportsAsync();
    }
}

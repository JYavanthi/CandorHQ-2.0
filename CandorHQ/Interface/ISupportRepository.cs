
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface ISupportRepository
    {
        Task<List<Support>> GetAllSupportsAsync();
    }
}

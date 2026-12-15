using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IClassificationRepository
    {
        Task<List<Classification>> GetAllClassificationsAsync();
    }
}
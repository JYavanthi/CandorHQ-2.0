using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IClassificationService
    {
        Task<List<Classification>> GetAllClassificationsAsync();
    }
}
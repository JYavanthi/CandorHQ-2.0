using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface ICategoryRepository
    {
        Task<List<Category>> GetAllCategoriesAsync(int? supportId);
    }
}
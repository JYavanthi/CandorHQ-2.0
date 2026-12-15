using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface ICategoryService
    {
        Task<List<Category>> GetAllCategoriesAsync(int? supportId);
    }
}
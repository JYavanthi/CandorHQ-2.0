using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface ISubCategoryRepository
    {
        Task<List<CategoryTyp>> GetAllSubCategoriesAsync(int? categoryId);
    }
}
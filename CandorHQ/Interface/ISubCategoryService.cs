using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface ISubCategoryService
    {
        Task<List<CategoryTyp>> GetAllSubCategoriesAsync(int? categoryId);
    }
}
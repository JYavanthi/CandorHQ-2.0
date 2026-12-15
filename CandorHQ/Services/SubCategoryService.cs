using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Service
{
    public class SubCategoryService : ISubCategoryService
    {
        private readonly ISubCategoryRepository _subCategoryRepository;

        public SubCategoryService(ISubCategoryRepository subCategoryRepository)
        {
            _subCategoryRepository = subCategoryRepository;
        }

        public async Task<List<CategoryTyp>> GetAllSubCategoriesAsync(int? categoryId)
        {
            return await _subCategoryRepository.GetAllSubCategoriesAsync(categoryId);
        }
    }
}
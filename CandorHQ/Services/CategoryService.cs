using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Service
{
    public class CategoryService : ICategoryService
    {
        private readonly ICategoryRepository _categoryRepository;

        public CategoryService(ICategoryRepository categoryRepository)
        {
            _categoryRepository = categoryRepository;
        }

        public async Task<List<Category>> GetAllCategoriesAsync(int? supportId)
        {
            return await _categoryRepository.GetAllCategoriesAsync(supportId);
        }
    }
}
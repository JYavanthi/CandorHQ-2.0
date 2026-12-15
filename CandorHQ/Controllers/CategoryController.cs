using CandorHQ.Interface;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoryController : ControllerBase
    {
        private readonly ICategoryService _categoryService;

        public CategoryController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllCategories([FromQuery] int? supportId)
        {
            try
            {
                var categories =
                    await _categoryService.GetAllCategoriesAsync(supportId);

                return Ok(categories);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Unable to retrieve Category records.",
                    error = ex.Message
                });
            }
        }
    }
}
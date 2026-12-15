using CandorHQ.Interface;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SubCategoryController : ControllerBase
    {
        private readonly ISubCategoryService _subCategoryService;

        public SubCategoryController(ISubCategoryService subCategoryService)
        {
            _subCategoryService = subCategoryService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllSubCategories(
            [FromQuery] int? categoryId)
        {
            try
            {
                var subCategories =
                    await _subCategoryService.GetAllSubCategoriesAsync(categoryId);

                return Ok(subCategories);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Unable to retrieve Sub Category records.",
                    error = ex.Message
                });
            }
        }
    }
}
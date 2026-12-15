using CandorHQ.Interface;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ClassificationController : ControllerBase
    {
        private readonly IClassificationService _classificationService;

        public ClassificationController(
            IClassificationService classificationService)
        {
            _classificationService = classificationService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllClassifications()
        {
            try
            {
                var classifications =
                    await _classificationService.GetAllClassificationsAsync();

                return Ok(classifications);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Unable to retrieve Classification records.",
                    error = ex.Message
                });
            }
        }
    }
}
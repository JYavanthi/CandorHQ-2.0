using CandorHQ.Interface;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PlantController : ControllerBase
    {
        private readonly IPlantService _plantService;

        public PlantController(IPlantService plantService)
        {
            _plantService = plantService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllPlants()
        {
            try
            {
                var plants = await _plantService.GetAllPlantsAsync();
                return Ok(plants);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Unable to retrieve Plant records.",
                    error = ex.Message
                });
            }
        }
    }
}
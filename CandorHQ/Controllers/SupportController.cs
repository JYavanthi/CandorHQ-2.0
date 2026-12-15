
using CandorHQ.Interface;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SupportController : ControllerBase
    {
        private readonly ISupportService _supportService;

        public SupportController(ISupportService supportService)
        {
            _supportService = supportService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllSupports()
        {
            try
            {
                var supports = await _supportService.GetAllSupportsAsync();

                return Ok(supports);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "Unable to retrieve Support records.",
                    error = ex.Message
                });
            }
        }
    }
}

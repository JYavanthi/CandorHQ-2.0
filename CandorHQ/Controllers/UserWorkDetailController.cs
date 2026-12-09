
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class UserWorkDetailController : ControllerBase
    {
        private readonly IUserWorkDetailService _service;

        public UserWorkDetailController(IUserWorkDetailService service)
        {
            _service = service;
        }

        [AllowAnonymous]
        [HttpPost("Save")]
        public async Task<IActionResult> Save(
            [FromBody] UserWorkDetail workDetail)
        {
            try
            {
                if (workDetail == null)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Work details are required."
                    });
                }

                // Get UserId from Angular request payload
                if (workDetail.UserId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Valid User ID is required."
                    });
                }

                // Use registration UserId
                workDetail.CreatedBy = workDetail.UserId;
                workDetail.ModifiedBy = null;

                // Save work details
                var result = await _service.SaveAsync(workDetail);

                if (!result.Success)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = result.Message
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = result.Message,
                    workDetailId = result.WorkDetailId,
                    userId = workDetail.UserId
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error saving UserWorkDetail: {ex}");

                return StatusCode(500, new
                {
                    success = false,
                    message = "An error occurred while saving user work details."
                });
            }
        }
    }
}

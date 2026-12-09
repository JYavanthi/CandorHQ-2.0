
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class UserSecurityController : ControllerBase
    {
        private readonly IUserSecurityService _service;

        public UserSecurityController(IUserSecurityService service)
        {
            _service = service;
        }

        // Public endpoint for completing registration
        [AllowAnonymous]
        [HttpPost("Save")]
        public async Task<IActionResult> Save(
            [FromBody] UserSecurityAndPreference security)
        {
            try
            {
                if (security == null)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Security details are required."
                    });
                }

                // Validate registration User ID
                if (security.UserId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Valid User ID is required."
                    });
                }

                // Set audit fields using registration User ID
                security.CreatedBy = security.UserId;
                security.ModifiedBy = security.UserId;

                // Save security and preferences
                var result = await _service.SaveAsync(security);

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
                    securityPreferenceId = result.SecurityPreferenceId,
                    userId = security.UserId
                });
            }
            catch (Exception ex)
            {
                Console.WriteLine(
                    $"Error saving user security preferences: {ex}");

                return StatusCode(500, new
                {
                    success = false,
                    message = "An error occurred while saving user security preferences."
                });
            }
        }
    }
}

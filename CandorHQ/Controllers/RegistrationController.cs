
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RegistrationController : ControllerBase
    {
        private readonly IRegistrationService _registrationService;

        public RegistrationController(
            IRegistrationService registrationService)
        {
            _registrationService = registrationService;
        }

        [HttpPost("Register")]
        public async Task<IActionResult> Register(
            [FromBody] UserRegistration user)
        {
            try
            {
                var result = await _registrationService.RegisterAsync(user);

                if (!result.Success)
                {
                    if (result.Message == "Email address already registered.")
                    {
                        return Conflict(new
                        {
                            success = false,
                            message = result.Message
                        });
                    }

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
                    userId = result.UserId
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "An error occurred while registering the user.",
                    error = ex.ToString()
                });
            }
        }

        [HttpGet("GetActiveUsers")]
        public async Task<IActionResult> GetActiveUsers()
        {
            try
            {
                var users = await _registrationService.GetActiveUsersAsync();

                return Ok(new
                {
                    success = true,
                    data = users.Select(x => new
                    {
                        x.UserId,
                        x.FirstName,
                        x.LastName,
                        x.EmailAddress,
                        x.Designation
                    })
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching registered users.",
                    error = ex.Message
                });
            }
        }
    }
}

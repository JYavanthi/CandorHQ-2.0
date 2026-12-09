
using CandorHQ.Interface;
using CandorHQ.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly IAuthRepository _authRepository;

        public AuthController(
            IAuthService authService,
            IAuthRepository authRepository)
        {
            _authService = authService;
            _authRepository = authRepository;
        }

        [AllowAnonymous]
        [HttpPost("Login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var result = await _authService.LoginAsync(request);

            if (!result.Success)
            {
                return Unauthorized(new
                {
                    success = false,
                    message = result.Message
                });
            }

            return Ok(new
            {
                success = true,
                message = result.Message,
                userId = result.UserId,
                emailAddress = result.EmailAddress,
                token = result.Token
            });
        }

        [Authorize]
        [HttpGet("GetLoggedInUser")]
        public async Task<IActionResult> GetLoggedInUser()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized(new
                {
                    success = false,
                    message = "Invalid user token."
                });
            }

            var user = await _authRepository.GetUserByIdAsync(userId);

            if (user == null)
            {
                return NotFound(new
                {
                    success = false,
                    message = "User not found."
                });
            }

            return Ok(new
            {
                success = true,
                data = new
                {
                    userId = user.UserId,
                    firstName = user.FirstName,
                    middleName = user.MiddleName,
                    lastName = user.LastName,
                    fullName = string.Join(" ",
                        new[] { user.FirstName, user.MiddleName, user.LastName }
                            .Where(x => !string.IsNullOrWhiteSpace(x))),
                    emailAddress = user.EmailAddress,
                    phoneNumber = user.PhoneNumber,
                    empId = user.EmpId,
                    designation = user.Designation
                }
            });
        }
    }
}

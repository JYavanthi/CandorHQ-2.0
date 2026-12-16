
using CandorHQ.Interface;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using LoginRequest = CandorHQ.Models.LoginRequest;
using ResetPasswordRequest = CandorHQ.Models.ResetPasswordRequest;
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

        // ==========================================
        // LOGIN
        // ==========================================

        [AllowAnonymous]
        [HttpPost("Login")]
        public async Task<IActionResult> Login(
            [FromBody] LoginRequest request)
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

        // ==========================================
        // GET LOGGED-IN USER
        // ==========================================


        // ==========================================
        // GET LOGGED-IN USER
        // ==========================================

        [Authorize]
        [HttpGet("GetLoggedInUser")]
        public async Task<IActionResult> GetLoggedInUser()
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst("UserId")?.Value;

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

            var fullName = string.Join(" ",
                new[]
                {
            user.FirstName,
            user.MiddleName,
            user.LastName
                }.Where(x => !string.IsNullOrWhiteSpace(x)));

            return Ok(new
            {
                success = true,
                data = new
                {
                    userId = user.UserId,
                    firstName = user.FirstName,
                    middleName = user.MiddleName,
                    lastName = user.LastName,
                    fullName = fullName,
                    emailAddress = user.EmailAddress,
                    phoneNumber = user.PhoneNumber,
                    empId = user.EmpId,
                    designation = user.Designation,

                    // Actual Admin status from database
                    isAdmin = user.IsAdmin,

                    // Role derived from database Admin status
                    role = user.IsAdmin ? "Admin" : "User"
                }
            });
        }
        // ==========================================
        // GET ALL ACTIVE REGISTERED USERS
        // ==========================================

        [AllowAnonymous]
        [HttpGet("GetAllActiveUsers")]
        public async Task<IActionResult> GetAllActiveUsers()
        {
            var users = await _authService.GetAllActiveUsersAsync();

            var result = users.Select(user => new
            {
                userId = user.UserId,
                firstName = user.FirstName,
                middleName = user.MiddleName,
                lastName = user.LastName,

                fullName = string.Join(" ",
                    new[] {
                        user.FirstName,
                        user.MiddleName,
                        user.LastName
                    }.Where(x => !string.IsNullOrWhiteSpace(x))),

                emailAddress = user.EmailAddress,
                designation = user.Designation
            }).ToList();

            return Ok(new
            {
                success = true,
                message = "Active users retrieved successfully.",
                data = result
            });
        }

        // ==========================================
        // RESET USER PASSWORD
        // ADMIN ONLY
        // ==========================================

        // POST: api/Auth/ResetPassword

        [Authorize(Roles = "Admin")]
        [HttpPost("ResetPassword")]
        public async Task<IActionResult> ResetPassword(
            [FromBody] ResetPasswordRequest request)
        {
            if (request == null ||
                request.UserId <= 0 ||
                string.IsNullOrWhiteSpace(request.NewPassword))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Valid UserId and new password are required."
                });
            }

            try
            {
                var result = await _authService.ResetPasswordAsync(
                    request.UserId,
                    request.NewPassword);

                if (!result)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Active user not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Password updated successfully."
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}

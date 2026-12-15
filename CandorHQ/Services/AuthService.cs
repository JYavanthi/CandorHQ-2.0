
using CandorHQ.Interface;
using CandorHQ.Models;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace CandorHQ.Services
{
    public class AuthService : IAuthService
    {
        private readonly IAuthRepository _repository;
        private readonly IConfiguration _configuration;
        private readonly PasswordHasher<UserRegistration> _passwordHasher;

        public AuthService(
            IAuthRepository repository,
            IConfiguration configuration)
        {
            _repository = repository;
            _configuration = configuration;
            _passwordHasher = new PasswordHasher<UserRegistration>();
        }

        // ==========================================
        // LOGIN
        // ==========================================

        public async Task<(
            bool Success,
            string Message,
            string? Token,
            int? UserId,
            string? EmailAddress
        )> LoginAsync(LoginRequest request)
        {
            if (request == null ||
                string.IsNullOrWhiteSpace(request.EmailAddress) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return (false, "Email address and password are required.",
                    null, null, null);
            }

            var user = await _repository.GetUserByEmailAsync(
                request.EmailAddress.Trim());

            if (user == null ||
                string.IsNullOrWhiteSpace(user.Password))
            {
                return (false, "Invalid email address or password.",
                    null, null, null);
            }

            var passwordResult = _passwordHasher.VerifyHashedPassword(
                user,
                user.Password,
                request.Password);

            if (passwordResult == PasswordVerificationResult.Failed)
            {
                return (false, "Invalid email address or password.",
                    null, null, null);
            }

            // Rehash automatically if the hashing format needs upgrading.
            if (passwordResult == PasswordVerificationResult.SuccessRehashNeeded)
            {
                user.Password = _passwordHasher.HashPassword(
                    user, request.Password);

                await _repository.UpdatePasswordHashAsync(
                    user.UserId, user.Password);
            }

            // ==========================================
            // JWT CONFIGURATION
            // ==========================================

            var jwtSection = _configuration.GetSection("Jwt");

            var key = jwtSection["Key"]
                ?? throw new InvalidOperationException("JWT key is missing.");

            var issuer = jwtSection["Issuer"];
            var audience = jwtSection["Audience"];

            var expiryMinutes = Convert.ToDouble(
                jwtSection["ExpiryMinutes"] ?? "60");

            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key));

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256);

            // BASE CLAIMS
            var claims = new List<Claim>
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    user.UserId.ToString()),

                new Claim(
                    "UserId",
                    user.UserId.ToString()),

                new Claim(
                    ClaimTypes.Email,
                    user.EmailAddress ?? string.Empty),

                new Claim(
                    "EmailAddress",
                    user.EmailAddress ?? string.Empty)
            };

            // ADD ADMIN ROLE ONLY FOR ADMIN USERS
            if (user.IsAdmin)
            {
                claims.Add(new Claim(
                    ClaimTypes.Role,
                    "Admin"));
            }

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: credentials);

            var tokenString = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return (
                true,
                "Login successful.",
                tokenString,
                user.UserId,
                user.EmailAddress
            );
        }

        // ==========================================
        // RESET PASSWORD
        // ==========================================

        public async Task<bool> ResetPasswordAsync(
            int userId,
            string newPassword)
        {
            if (userId <= 0)
                throw new ArgumentException("Invalid user ID.");

            if (string.IsNullOrWhiteSpace(newPassword))
                throw new ArgumentException("Password is required.");

            var user = await _repository.GetUserByIdAsync(userId);

            if (user == null)
                return false;

            var passwordHash = _passwordHasher.HashPassword(
                user,
                newPassword);

            return await _repository.UpdatePasswordHashAsync(
                userId,
                passwordHash);
        }

        // ==========================================
        // GET ALL ACTIVE REGISTERED USERS
        // ==========================================

        public async Task<List<UserRegistration>> GetAllActiveUsersAsync()
        {
            return await _repository.GetAllActiveUsersAsync();
        }
    }
}

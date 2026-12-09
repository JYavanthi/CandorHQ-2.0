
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

        public async Task<(
            bool Success,
            string Message,
            string? Token,
            int? UserId,
            string? EmailAddress
        )> LoginAsync(LoginRequest request)
        {
            // Validate request
            if (request == null ||
                string.IsNullOrWhiteSpace(request.EmailAddress) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return (
                    false,
                    "Email address and password are required.",
                    null,
                    null,
                    null
                );
            }

            // Get user using email address
            var user = await _repository.GetUserByEmailAsync(
                request.EmailAddress.Trim());

            if (user == null || string.IsNullOrWhiteSpace(user.Password))
            {
                return (
                    false,
                    "Invalid email address or password.",
                    null,
                    null,
                    null
                );
            }

            // Verify password
            var passwordResult = _passwordHasher.VerifyHashedPassword(
                user,
                user.Password,
                request.Password);

            if (passwordResult == PasswordVerificationResult.Failed)
            {
                return (
                    false,
                    "Invalid email address or password.",
                    null,
                    null,
                    null
                );
            }

            // Read JWT configuration
            var jwtSection = _configuration.GetSection("Jwt");

            var key = jwtSection["Key"]
                ?? throw new InvalidOperationException(
                    "JWT key is missing.");

            var issuer = jwtSection["Issuer"];
            var audience = jwtSection["Audience"];

            var expiryMinutes = Convert.ToDouble(
                jwtSection["ExpiryMinutes"] ?? "60");

            // Create JWT security key
            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key));

            var credentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256);

            // Add user claims
            var claims = new[]
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    user.UserId.ToString()),

                new Claim(
                    "UserId",
                    user.UserId.ToString()),

                new Claim(
                    ClaimTypes.Email,
                    user.EmailAddress),

                new Claim(
                    "EmailAddress",
                    user.EmailAddress)
            };

            // Generate JWT token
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
    }
}

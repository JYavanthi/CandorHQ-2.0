using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Identity;

namespace CandorHQ.Services
{
    public class RegistrationService : IRegistrationService
    {
        private readonly IRegistrationRepository _repository;
        private readonly PasswordHasher<UserRegistration> _passwordHasher;

        public RegistrationService(IRegistrationRepository repository)
        {
            _repository = repository;
            _passwordHasher = new PasswordHasher<UserRegistration>();
        }

        public async Task<(bool Success, string Message, int? UserId)>
            RegisterAsync(UserRegistration user)
        {
            if (user == null)
                return (false, "Registration details are required.", null);

            if (string.IsNullOrWhiteSpace(user.FirstName))
                return (false, "First name is required.", null);

            if (string.IsNullOrWhiteSpace(user.LastName))
                return (false, "Last name is required.", null);

            if (string.IsNullOrWhiteSpace(user.EmailAddress))
                return (false, "Email address is required.", null);

            if (string.IsNullOrWhiteSpace(user.Password))
                return (false, "Password is required.", null);

            user.EmailAddress = user.EmailAddress.Trim();

            if (await _repository.EmailExistsAsync(user.EmailAddress))
                return (false, "Email address already registered.", null);

            user.Password = _passwordHasher.HashPassword(user, user.Password);

            user.UserId = 0;
            user.IsActive = true;
            user.IsDeleted = false;
            user.CreatedDt = DateTime.UtcNow;

            int userId = await _repository.RegisterAsync(user);

            return (true, "Registration successful.", userId);
        }

        public async Task<List<UserRegistration>> GetActiveUsersAsync()
        {
            return await _repository.GetActiveUsersAsync();
        }
    }
}
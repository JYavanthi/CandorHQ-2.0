
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class UserWorkDetailService : IUserWorkDetailService
    {
        private readonly IUserWorkDetailRepository _repository;

        public UserWorkDetailService(
            IUserWorkDetailRepository repository)
        {
            _repository = repository;
        }

        public async Task<(bool Success, string Message, int? WorkDetailId)>
            SaveAsync(UserWorkDetail workDetail)
        {
            if (workDetail == null)
                return (false, "Work details are required.", null);

            if (workDetail.UserId == null || workDetail.UserId <= 0)
                return (false, "Valid UserId is required.", null);

            if (string.IsNullOrWhiteSpace(workDetail.CompanyName))
                return (false, "Company name is required.", null);

            // Basic details
            workDetail.CompanyName = workDetail.CompanyName.Trim();

            // Work details
            workDetail.EmployeeId = workDetail.EmployeeId?.Trim();
            workDetail.Department = workDetail.Department?.Trim();
            workDetail.Designation = workDetail.Designation?.Trim();
            workDetail.ManagerName = workDetail.ManagerName?.Trim();
            workDetail.BusinessNumber = workDetail.BusinessNumber?.Trim();
            workDetail.WorkEmail = workDetail.WorkEmail?.Trim();

            // Access details
            workDetail.UserRole = workDetail.UserRole?.Trim();
            workDetail.AccessLevel = workDetail.AccessLevel?.Trim();
            workDetail.ProjectAssignment = workDetail.ProjectAssignment?.Trim();

            // Address details
            workDetail.Address = workDetail.Address?.Trim();
            workDetail.Country = workDetail.Country?.Trim();
            workDetail.State = workDetail.State?.Trim();
            workDetail.City = workDetail.City?.Trim();
            workDetail.ZipCode = workDetail.ZipCode?.Trim();

            // Default values
            workDetail.IsActive = true;
            workDetail.IsDeleted = false;
            workDetail.CreatedBy = workDetail.UserId;
            workDetail.CreatedDate = DateTime.UtcNow;

            int id = await _repository.SaveAsync(workDetail);

            return (
                true,
                "User work details saved successfully.",
                id
            );
        }
    }
}

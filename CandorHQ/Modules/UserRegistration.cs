using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class UserRegistration
{
    public int UserId { get; set; }


    public string FirstName { get; set; } = null!;

    public string? MiddleName { get; set; }

    public string LastName { get; set; } = null!;

    public string? PhoneNumber { get; set; }

    public string? EmailAddress { get; set; }

    public string Password { get; set; } = null!;

    public string? EmpId { get; set; }

    public string? Designation { get; set; }

    public DateOnly? DateOfBirth { get; set; }

    public string? Gender { get; set; }

    public string? AddressLine { get; set; }

    public bool? IsSameAsBusinessAddress { get; set; }

    public bool? IsActive { get; set; }

    public bool? IsDeleted { get; set; }
    public bool IsAdmin { get; set; }
    public DateTime? CreatedDt { get; set; }

    public DateTime? ModifiedDt { get; set; }

    public int? CreatedBy { get; set; }

    public int? ModifiedBy { get; set; }
}

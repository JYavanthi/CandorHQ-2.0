using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class UserWorkDetail
{
    public int WorkDetailId { get; set; }

    public int? UserId { get; set; }

    public string CompanyName { get; set; } = null!;

    public string? EmployeeId { get; set; }

    public string? Department { get; set; }

    public string? Designation { get; set; }

    public string? ManagerName { get; set; }

    public string? BusinessNumber { get; set; }

    public string? WorkEmail { get; set; }

    public string? UserRole { get; set; }

    public string? AccessLevel { get; set; }

    public string? ProjectAssignment { get; set; }

    public string? Address { get; set; }

    public string? Country { get; set; }

    public string? State { get; set; }

    public string? City { get; set; }

    public string? ZipCode { get; set; }

    public string? ProfilePhoto { get; set; }

    public bool IsActive { get; set; }

    public bool IsDeleted { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime CreatedDate { get; set; }

    public int? ModifiedBy { get; set; }

    public DateTime? ModifiedDate { get; set; }
}

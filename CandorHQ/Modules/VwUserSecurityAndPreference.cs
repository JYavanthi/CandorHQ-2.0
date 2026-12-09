using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class VwUserSecurityAndPreference
{
    public int SecurityPreferenceId { get; set; }

    public int? UserId { get; set; }

    public string? SecurityQuestion1 { get; set; }

    public string? SecurityAnswer1 { get; set; }

    public string? SecurityQuestion2 { get; set; }

    public string? SecurityAnswer2 { get; set; }

    public string? EmailOtp { get; set; }

    public string? MobileOtp { get; set; }

    public string? UserName { get; set; }

    public string? EmailAddress { get; set; }

    public string? MobileNumber { get; set; }

    public string? Password { get; set; }

    public bool IsActive { get; set; }

    public bool IsDeleted { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime CreatedDate { get; set; }

    public int? ModifiedBy { get; set; }

    public DateTime? ModifiedDate { get; set; }
}

using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class VwUserWorkDetail
{
    public int WorkDetailId { get; set; }

    public int? UserId { get; set; }

    public string CompanyName { get; set; } = null!;

    public string? BusinessNumber { get; set; }

    public string? WorkEmail { get; set; }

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

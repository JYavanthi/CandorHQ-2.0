using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class ChecklistTemplate
{
    public int ChecklisttemplateId { get; set; }

    public string? ChecklistIds { get; set; }

    public string? TemplateName { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime? CreatedDt { get; set; }

    public int? ModifiedBy { get; set; }

    public DateTime? ModifiedDt { get; set; }
}

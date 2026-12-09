using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class CrapproverHistory
{
    public int ItcrapproverHistoryId { get; set; }

    public DateTime? CrhistoryDt { get; set; }

    public int? ItcrapproverId { get; set; }

    public int PlantId { get; set; }

    public int SupportId { get; set; }

    public int Crid { get; set; }

    public int? ApproverLevel { get; set; }

    public string? Comments { get; set; }

    public string? Stage { get; set; }

    public int? ApproverId { get; set; }

    public DateTime ApprovedDt { get; set; }

    public string? Remarks { get; set; }

    public string Status { get; set; } = null!;

    public string? Attachment { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime CreatedDt { get; set; }

    public int? ModifiedBy { get; set; }

    public DateTime? ModifiedDt { get; set; }
}

using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class ProjectNewMembersHistory
{
    public int PreMemHistoryId { get; set; }

    public int? PrMemberId { get; set; }

    public int ProjectMgmtId { get; set; }

    public int EmpId { get; set; }

    public int? CreatedBy { get; set; }

    public DateTime? CreatedDt { get; set; }

    public int? ModifiedBy { get; set; }

    public DateTime? ModifiedDt { get; set; }
}

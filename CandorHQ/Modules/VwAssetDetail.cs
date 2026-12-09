using System;
using System.Collections.Generic;

namespace CandorHQ.Modules;

public partial class VwAssetDetail
{
    public int EmpNo { get; set; }

    public int Category { get; set; }

    public int AssetNo { get; set; }

    public string HostName { get; set; } = null!;

    public string AssetType { get; set; } = null!;

    public string IpAddress { get; set; } = null!;
}


using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class CrreleaseRepository : ICrreleaseRepository
    {
        private readonly CandorHqDbContext _context;

        public CrreleaseRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        public async Task<List<Crrelease>> GetByChangeRequestIdAsync(int changeRequestId)
        {
            return await _context.Set<Crrelease>()
                .AsNoTracking()
                .Where(x => x.Itcrid == changeRequestId)
                .OrderByDescending(x => x.CrreleaseId)
                .ToListAsync();
        }

        public async Task<Crrelease?> GetByIdAsync(int id)
        {
            return await _context.Set<Crrelease>()
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.CrreleaseId == id);
        }

        public async Task<Crrelease> CreateAsync(Crrelease release)
        {
            var now = DateTime.Now;

            release.CreatedDt = now;
            release.Status = "Pending";

            await _context.Set<Crrelease>().AddAsync(release);
            await _context.SaveChangesAsync();

            return release;
        }

        public async Task<Crrelease?> UpdateAsync(Crrelease release)
        {
            var existing = await _context.Set<Crrelease>()
                .FirstOrDefaultAsync(x => x.CrreleaseId == release.CrreleaseId);

            if (existing == null)
                return null;

            existing.SysLandscape = release.SysLandscape;
            existing.ReleaseComments = release.ReleaseComments;
            existing.AssignedTo = release.AssignedTo;
            existing.ReleaseDt = release.ReleaseDt;
            existing.Attachments = release.Attachments;
            existing.ModifiedBy = release.ModifiedBy;
            existing.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            return existing;
        }

        // APPROVE RELEASE
        public async Task<Crrelease?> ApproveAsync(int releaseId, int approvedBy)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            var release = await _context.Set<Crrelease>()
                .FirstOrDefaultAsync(x => x.CrreleaseId == releaseId);

            if (release == null)
                return null;

            if (!string.Equals(release.Status, "Pending",
                StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException(
                    "Only Pending releases can be approved.");
            }

            var now = DateTime.Now;

            release.Status = "Approved";
            release.ApprovedBy = approvedBy;
            release.ApprovedDt = now;
            release.ModifiedBy = approvedBy;
            release.ModifiedDt = now;

            await _context.SaveChangesAsync();

            // Check whether all releases for this RFC are approved.
            var allApproved = await _context.Set<Crrelease>()
                .Where(x => x.Itcrid == release.Itcrid)
                .AllAsync(x => x.Status == "Approved");

            if (allApproved)
            {
                var changeRequest = await _context.Set<ChangeRequest>()
                    .FirstOrDefaultAsync(x => x.Itcrid == release.Itcrid);

                if (changeRequest != null)
                {
                    changeRequest.IsReleased = true;
                    changeRequest.Status = "Released";
                    changeRequest.ModifiedDt = now;

                    await _context.SaveChangesAsync();
                }
            }

            await transaction.CommitAsync();

            return release;
        }
    }
}

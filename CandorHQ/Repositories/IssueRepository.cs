
using CandorHQ.Data;
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Repositories
{
    public class IssueRepository : IIssueRepository
    {
        private readonly CandorHqDbContext _context;

        public IssueRepository(CandorHqDbContext context)
        {
            _context = context;
        }

        // ==========================================
        // GET ALL ISSUES
        // ==========================================


        public async Task<List<VwIssueList>> GetAllAsync()
        {
            return await _context.Set<VwIssueList>()
                .AsNoTracking()
                .OrderByDescending(x => x.IssueDate)
                .ToListAsync();
        }

        // ==========================================
        // GET ISSUE BY ID
        // ==========================================

        public async Task<IssueList?> GetByIdAsync(int issueId)
        {
            return await _context.Set<IssueList>()
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.IssueId == issueId);
        }

        // ==========================================
        // CREATE ISSUE
        // ==========================================

        public async Task<IssueList> CreateAsync(IssueList issue)
        {
            var now = DateTime.Now;

            issue.CreatedDt = now;
            issue.IssueDate = issue.IssueDate == default
                ? now
                : issue.IssueDate;

            await _context.Set<IssueList>().AddAsync(issue);
            await _context.SaveChangesAsync();

            await AddHistoryAsync(issue);

            return issue;
        }

        // ==========================================
        // UPDATE ISSUE
        // ==========================================

        public async Task<IssueList?> UpdateAsync(IssueList issue)
        {
            var existing = await _context.Set<IssueList>()
                .FirstOrDefaultAsync(x => x.IssueId == issue.IssueId);

            if (existing == null)
                return null;

            existing.IssueSelectedfor = issue.IssueSelectedfor;
            existing.IssueShotDesc = issue.IssueShotDesc;
            existing.IssueDesc = issue.IssueDesc;
            existing.IssueRaiseFor = issue.IssueRaiseFor;
            existing.GuestEmployeeId = issue.GuestEmployeeId;
            existing.GuestName = issue.GuestName;
            existing.GuestEmail = issue.GuestEmail;
            existing.GuestContactNo = issue.GuestContactNo;
            existing.GuestReportingManagerEmployeeId =
                issue.GuestReportingManagerEmployeeId;
            existing.Type = issue.Type;
            existing.GuestCompany = issue.GuestCompany;
            existing.PlantId = issue.PlantId;
            existing.AssetId = issue.AssetId;
            existing.CategoryId = issue.CategoryId;
            existing.CategoryTypId = issue.CategoryTypId;
            existing.Priority = issue.Priority;
            existing.IssueForGuest = issue.IssueForGuest;
            existing.Source = issue.Source;
            existing.Attachment = issue.Attachment;
            existing.Status = issue.Status;
            existing.AssignedTo = issue.AssignedTo;
            existing.AssignedBy = issue.AssignedBy;
            existing.AssignedOn = issue.AssignedOn;
            existing.ProposedResolutionOn = issue.ProposedResolutionOn;
            existing.Remarks = issue.Remarks;
            existing.ResolutionDt = issue.ResolutionDt;
            existing.ResolutionRemarks = issue.ResolutionRemarks;
            existing.ReasonId = issue.ReasonId;
            existing.ModifiedBy = issue.ModifiedBy;
            existing.ModifiedDt = DateTime.Now;

            await _context.SaveChangesAsync();

            await AddHistoryAsync(existing);

            return existing;
        }

        // ==========================================
        // ASSIGN / REASSIGN ISSUE
        // ==========================================

        public async Task<IssueList?> AssignIssueAsync(
            int issueId,
            int assignedTo,
            int assignedBy)
        {
            var issue = await GetTrackedIssueAsync(issueId);

            if (issue == null)
                return null;

            var now = DateTime.Now;

            issue.AssignedTo = assignedTo;
            issue.AssignedBy = assignedBy;
            issue.AssignedOn = now;
            issue.ModifiedBy = assignedBy;
            issue.ModifiedDt = now;

            await _context.SaveChangesAsync();
            await AddHistoryAsync(issue);

            return issue;
        }

        // ==========================================
        // GET ISSUE HISTORY
        // ==========================================

        public async Task<List<IssueListHistory>> GetHistoryAsync(int issueId)
        {
            return await _context.Set<IssueListHistory>()
                .AsNoTracking()
                .Where(x => x.IssueId == issueId)
                .OrderByDescending(x => x.IssueHistoryDt)
                .ToListAsync();
        }

        // ==========================================
        // GET ISSUE COMMENTS
        // ==========================================

        public async Task<List<IssueCommentsBox>> GetCommentsAsync(int issueId)
        {
            return await _context.Set<IssueCommentsBox>()
                .AsNoTracking()
                .Where(x => x.IssueId == issueId)
                .OrderBy(x => x.CreatedOn)
                .ToListAsync();
        }

        // ==========================================
        // ADD ISSUE COMMENT
        // ==========================================

        public async Task<IssueCommentsBox> AddCommentAsync(
            IssueCommentsBox comment)
        {
            comment.CreatedOn = DateTime.Now;

            await _context.Set<IssueCommentsBox>().AddAsync(comment);
            await _context.SaveChangesAsync();

            return comment;
        }

        // ==========================================
        // GET ON-HOLD REASONS
        // ==========================================

        public async Task<List<IssueOnholdCat>> GetOnHoldReasonsAsync(
            int? categoryId,
            int? categoryTypeId)
        {
            var query = _context.Set<IssueOnholdCat>()
                .AsNoTracking()
                .Where(x => x.IsActive == true);

            if (categoryId.HasValue)
                query = query.Where(x => x.CategoryId == categoryId);

            if (categoryTypeId.HasValue)
                query = query.Where(x => x.CategoryTypeId == categoryTypeId);

            return await query
                .OrderBy(x => x.OnholdReason)
                .ToListAsync();
        }

        // ==========================================
        // PUT ISSUE ON HOLD
        // ==========================================

        public async Task<IssueList?> PutOnHoldAsync(
            int issueId,
            int reasonId,
            int modifiedBy)
        {
            var issue = await GetTrackedIssueAsync(issueId);

            if (issue == null)
                return null;

            var reason = await _context.Set<IssueOnholdCat>()
                .FirstOrDefaultAsync(x =>
                    x.IssueOnholdCatId == reasonId &&
                    x.IsActive == true);

            if (reason == null)
                throw new InvalidOperationException(
                    "Selected on-hold reason is invalid or inactive.");

            var now = DateTime.Now;

            issue.ReasonId = reasonId;
            issue.Status = "On Hold";
            issue.ModifiedBy = modifiedBy;
            issue.ModifiedDt = now;

            await _context.SaveChangesAsync();
            await AddHistoryAsync(issue);

            return issue;
        }

        // ==========================================
        // RESOLVE ISSUE
        // ==========================================

        public async Task<IssueList?> ResolveIssueAsync(
            int issueId,
            string resolutionRemarks,
            int modifiedBy)
        {
            var issue = await GetTrackedIssueAsync(issueId);

            if (issue == null)
                return null;

            if (string.IsNullOrWhiteSpace(resolutionRemarks))
                throw new ArgumentException(
                    "Resolution remarks are required.");

            var now = DateTime.Now;

            issue.Status = "Resolved";
            issue.ResolutionRemarks = resolutionRemarks;
            issue.ResolutionDt = now;
            issue.ModifiedBy = modifiedBy;
            issue.ModifiedDt = now;

            await _context.SaveChangesAsync();
            await AddHistoryAsync(issue);

            return issue;
        }

        // ==========================================
        // CLOSE ISSUE
        // ==========================================

        public async Task<IssueList?> CloseIssueAsync(
            int issueId,
            string remarks,
            int modifiedBy)
        {
            var issue = await GetTrackedIssueAsync(issueId);

            if (issue == null)
                return null;

            var now = DateTime.Now;

            issue.Status = "Closed";
            issue.Remarks = remarks;
            issue.ModifiedBy = modifiedBy;
            issue.ModifiedDt = now;

            await _context.SaveChangesAsync();
            await AddHistoryAsync(issue);

            return issue;
        }

        // ==========================================
        // MARK ISSUE NOT RESOLVED
        // ==========================================

        public async Task<IssueList?> MarkNotResolvedAsync(
            int issueId,
            string remarks,
            int modifiedBy)
        {
            var issue = await GetTrackedIssueAsync(issueId);

            if (issue == null)
                return null;

            if (string.IsNullOrWhiteSpace(remarks))
                throw new ArgumentException(
                    "Remarks are required.");

            var now = DateTime.Now;

            issue.Status = "Not Resolved";
            issue.ResolutionRemarks = remarks;
            issue.ResolutionDt = null;
            issue.ModifiedBy = modifiedBy;
            issue.ModifiedDt = now;

            await _context.SaveChangesAsync();
            await AddHistoryAsync(issue);

            return issue;
        }

        // ==========================================
        // GET SLA HISTORY
        // ==========================================

        public async Task<List<IssueSla>> GetSlaHistoryAsync(int issueId)
        {
            return await _context.Set<IssueSla>()
                .AsNoTracking()
                .Where(x => x.IssueId == issueId)
                .OrderByDescending(x => x.EscalationDt)
                .ToListAsync();
        }

        // ==========================================
        // PRIVATE: GET TRACKED ISSUE
        // ==========================================

        private async Task<IssueList?> GetTrackedIssueAsync(int issueId)
        {
            return await _context.Set<IssueList>()
                .FirstOrDefaultAsync(x => x.IssueId == issueId);
        }

        // ==========================================
        // PRIVATE: SAVE ISSUE HISTORY SNAPSHOT
        // ==========================================

        private async Task AddHistoryAsync(IssueList issue)
        {
            var history = new IssueListHistory
            {
                IssueHistoryDt = DateTime.Now,
                IssueId = issue.IssueId,
                IssueCode = issue.IssueCode,
                IssueRaisedBy = issue.IssueRaisedBy,
                IssueDate = issue.IssueDate,
                IssueShotDesc = issue.IssueShotDesc,
                IssueDesc = issue.IssueDesc,
                IssueRaiseFor = issue.IssueRaiseFor,
                GuestCompany = issue.GuestCompany,
                PlantId = issue.PlantId,
                AssetId = issue.AssetId,
                CategoryId = issue.CategoryId,
                CategoryTypId = issue.CategoryTypId,
                Priority = issue.Priority,
                Source = issue.Source,
                Type = issue.Type,
                Attachment = issue.Attachment,
                Status = issue.Status,
                AssignedTo = issue.AssignedTo,
                AssignedBy = issue.AssignedBy,
                AssignedOn = issue.AssignedOn,
                ProposedResolutionOn = issue.ProposedResolutionOn,
                ResolutionDt = issue.ResolutionDt,
                ResolutionRemarks = issue.ResolutionRemarks,
                ReasonId = issue.ReasonId,
                IssueForGuest = issue.IssueForGuest,
                Remarks = issue.Remarks,
                CreatedBy = issue.CreatedBy,
                CreatedDt = issue.CreatedDt,
                ModifiedBy = issue.ModifiedBy,
                ModifiedDt = issue.ModifiedDt
            };

            await _context.Set<IssueListHistory>().AddAsync(history);
            await _context.SaveChangesAsync();
        }


        // ==========================================
        // ISSUE DROPDOWNS
        // ==========================================

        // 1. GET ISSUE CATEGORIES
        public async Task<List<VwCategorytype>> GetIssueCategoriesAsync()
        {
            var categories = await _context.VwCategorytypes
                .AsNoTracking()
                .ToListAsync();

            return categories
                .Where(x => x.CategoryId != null)
                .GroupBy(x => new { x.CategoryId, x.CategoryName })
                .Select(g => g.First())
                .OrderBy(x => x.CategoryName)
                .ToList();
        }

        // ==========================================
        // 2. GET ISSUE CATEGORY TYPES
        // ==========================================
        public async Task<List<VwCategorytype>> GetIssueCategoryTypesAsync(
            int categoryId)
        {
            return await _context.VwCategorytypes
                .AsNoTracking()
                .Where(x =>
                    x.CategoryId == categoryId &&
                    x.CategoryTypeId != null)
                .OrderBy(x => x.CategoryType)
                .ToListAsync();
        }

        // ==========================================
        // 3. GET ISSUE PRIORITIES
        // ==========================================
        public async Task<List<Priority>> GetIssuePrioritiesAsync()
        {
            return await _context.Priorities
                .AsNoTracking()
                .OrderBy(x => x.PriorityName)
                .ToListAsync();
        }

        // ==========================================
        // 4. GET ISSUE PLANTS
        // ==========================================
        public async Task<List<PlantMaster>> GetIssuePlantsAsync()
        {
            return await _context.PlantMasters
                .AsNoTracking()
                .Where(x => x.IsActive == true)
                .OrderBy(x => x.Name)
                .ToListAsync();
        }

        // ==========================================
        // 5. GET ISSUE EMPLOYEES
        // ==========================================
        public async Task<List<VwEmployeeDetail>> GetIssueEmployeesAsync()
        {
            return await _context.VwEmployeeDetails
                .AsNoTracking()
                .OrderBy(x => x.EmployeeName)
                .ToListAsync();
        }

        // ==========================================
        // 6. GET ISSUE ASSETS
        // ==========================================
        public async Task<List<VwAssetDetail>> GetIssueAssetsAsync()
        {
            return await _context.VwAssetDetails
                .AsNoTracking()
                .ToListAsync();
        }
    }
}

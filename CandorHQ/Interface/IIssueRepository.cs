
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IIssueRepository
    {
        // Issue listing and details
        Task<List<VwIssueList>> GetAllAsync();
        Task<IssueList?> GetByIdAsync(int issueId);

        // Create and update
        Task<IssueList> CreateAsync(IssueList issue);
        Task<IssueList?> UpdateAsync(IssueList issue);

        // Assignment
        Task<IssueList?> AssignIssueAsync(
            int issueId,
            int assignedTo,
            int assignedBy);

        // Issue history
        Task<List<IssueListHistory>> GetHistoryAsync(int issueId);

        // Comments
        Task<List<IssueCommentsBox>> GetCommentsAsync(int issueId);
        Task<IssueCommentsBox> AddCommentAsync(IssueCommentsBox comment);

        // On-hold
        Task<List<IssueOnholdCat>> GetOnHoldReasonsAsync(
            int? categoryId,
            int? categoryTypeId);

        Task<IssueList?> PutOnHoldAsync(
            int issueId,
            int reasonId,
            int modifiedBy);

        // Resolution and closure
        Task<IssueList?> ResolveIssueAsync(
            int issueId,
            string resolutionRemarks,
            int modifiedBy);

        Task<IssueList?> CloseIssueAsync(
            int issueId,
            string remarks,
            int modifiedBy);

        Task<IssueList?> MarkNotResolvedAsync(
            int issueId,
            string remarks,
            int modifiedBy);

        // SLA
        Task<List<IssueSla>> GetSlaHistoryAsync(int issueId);

        // ==========================================
        // ISSUE DROPDOWNS
        // ==========================================

        // 1. Categories
        Task<List<VwCategorytype>> GetIssueCategoriesAsync();

        // 2. Category Types
        Task<List<VwCategorytype>> GetIssueCategoryTypesAsync(int categoryId);

        // 3. Priorities
        Task<List<Priority>> GetIssuePrioritiesAsync();

        // 4. Plants
        Task<List<PlantMaster>> GetIssuePlantsAsync();

        // 5. Employees
        Task<List<VwEmployeeDetail>> GetIssueEmployeesAsync();

        // 6. Assets
        Task<List<VwAssetDetail>> GetIssueAssetsAsync();
    }
}

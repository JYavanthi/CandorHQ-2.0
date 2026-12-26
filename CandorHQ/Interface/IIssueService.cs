
using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IIssueService
    {
        // Issue listing and details
        Task<List<VwIssueList>> GetAllIssuesAsync();
        Task<IssueList?> GetIssueByIdAsync(int issueId);

        // Create and update
        Task<IssueList> CreateIssueAsync(IssueList issue);
        Task<IssueList?> UpdateIssueAsync(IssueList issue);

        // Assignment
        Task<IssueList?> AssignIssueAsync(
            int issueId,
            int assignedTo,
            int assignedBy);

        // Issue history
        Task<List<IssueListHistory>> GetIssueHistoryAsync(int issueId);

        // Comments
        Task<List<IssueCommentsBox>> GetIssueCommentsAsync(int issueId);
        Task<IssueCommentsBox> AddIssueCommentAsync(IssueCommentsBox comment);

        // On-hold
        Task<List<IssueOnholdCat>> GetOnHoldReasonsAsync(
            int? categoryId,
            int? categoryTypeId);

        Task<IssueList?> PutIssueOnHoldAsync(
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

        Task<IssueList?> MarkIssueNotResolvedAsync(
            int issueId,
            string remarks,
            int modifiedBy);

        // SLA
        Task<List<IssueSla>> GetIssueSlaHistoryAsync(int issueId);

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

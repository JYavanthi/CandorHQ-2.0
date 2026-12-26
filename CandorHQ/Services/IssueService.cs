
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class IssueService : IIssueService
    {
        private readonly IIssueRepository _repository;

        public IssueService(IIssueRepository repository)
        {
            _repository = repository;
        }

        // Issue listing and details
        public async Task<List<VwIssueList>> GetAllIssuesAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<IssueList?> GetIssueByIdAsync(int issueId)
        {
            if (issueId <= 0)
                throw new ArgumentException("Valid Issue ID is required.");

            return await _repository.GetByIdAsync(issueId);
        }

        // Create and update
        public async Task<IssueList> CreateIssueAsync(IssueList issue)
        {
            if (issue == null)
                throw new ArgumentNullException(nameof(issue));

            if (string.IsNullOrWhiteSpace(issue.IssueShotDesc))
                throw new ArgumentException("Issue short description is required.");

            if (string.IsNullOrWhiteSpace(issue.IssueDesc))
                throw new ArgumentException("Issue description is required.");

            if (issue.IssueRaisedBy <= 0)
                throw new ArgumentException("Valid issue raiser is required.");

            return await _repository.CreateAsync(issue);
        }

        public async Task<IssueList?> UpdateIssueAsync(IssueList issue)
        {
            if (issue == null || issue.IssueId <= 0)
                throw new ArgumentException("Valid Issue details are required.");

            return await _repository.UpdateAsync(issue);
        }

        // Assignment
        public async Task<IssueList?> AssignIssueAsync(
            int issueId,
            int assignedTo,
            int assignedBy)
        {
            if (issueId <= 0 || assignedTo <= 0 || assignedBy <= 0)
                throw new ArgumentException("Valid issue and employee IDs are required.");

            return await _repository.AssignIssueAsync(
                issueId, assignedTo, assignedBy);
        }

        // Issue history
        public async Task<List<IssueListHistory>> GetIssueHistoryAsync(int issueId)
        {
            if (issueId <= 0)
                throw new ArgumentException("Valid Issue ID is required.");

            return await _repository.GetHistoryAsync(issueId);
        }

        // Comments
        public async Task<List<IssueCommentsBox>> GetIssueCommentsAsync(int issueId)
        {
            if (issueId <= 0)
                throw new ArgumentException("Valid Issue ID is required.");

            return await _repository.GetCommentsAsync(issueId);
        }

        public async Task<IssueCommentsBox> AddIssueCommentAsync(
            IssueCommentsBox comment)
        {
            if (comment == null || comment.IssueId.GetValueOrDefault() <= 0)
                throw new ArgumentException("Valid issue details are required.");

            if (string.IsNullOrWhiteSpace(comment.TextChat))
                throw new ArgumentException("Comment text is required.");

            if (comment.CreatedBy.GetValueOrDefault() <= 0)
                throw new ArgumentException("Valid employee ID is required.");

            var issue = await _repository.GetByIdAsync(comment.IssueId!.Value);

            if (issue == null)
                throw new KeyNotFoundException("Issue not found.");

            return await _repository.AddCommentAsync(comment);
        }

        // On-hold
        public async Task<List<IssueOnholdCat>> GetOnHoldReasonsAsync(
            int? categoryId,
            int? categoryTypeId)
        {
            return await _repository.GetOnHoldReasonsAsync(
                categoryId, categoryTypeId);
        }

        public async Task<IssueList?> PutIssueOnHoldAsync(
            int issueId,
            int reasonId,
            int modifiedBy)
        {
            if (issueId <= 0 || reasonId <= 0 || modifiedBy <= 0)
                throw new ArgumentException("Valid issue, reason and employee IDs are required.");

            return await _repository.PutOnHoldAsync(
                issueId, reasonId, modifiedBy);
        }

        // Resolution and closure
        public async Task<IssueList?> ResolveIssueAsync(
            int issueId,
            string resolutionRemarks,
            int modifiedBy)
        {
            if (issueId <= 0 || modifiedBy <= 0)
                throw new ArgumentException("Valid issue and employee IDs are required.");

            if (string.IsNullOrWhiteSpace(resolutionRemarks))
                throw new ArgumentException("Resolution remarks are required.");

            return await _repository.ResolveIssueAsync(
                issueId, resolutionRemarks, modifiedBy);
        }

        public async Task<IssueList?> CloseIssueAsync(
            int issueId,
            string remarks,
            int modifiedBy)
        {
            if (issueId <= 0 || modifiedBy <= 0)
                throw new ArgumentException("Valid issue and employee IDs are required.");

            return await _repository.CloseIssueAsync(
                issueId, remarks, modifiedBy);
        }

        public async Task<IssueList?> MarkIssueNotResolvedAsync(
            int issueId,
            string remarks,
            int modifiedBy)
        {
            if (issueId <= 0 || modifiedBy <= 0)
                throw new ArgumentException("Valid issue and employee IDs are required.");

            if (string.IsNullOrWhiteSpace(remarks))
                throw new ArgumentException("Remarks are required.");

            return await _repository.MarkNotResolvedAsync(
                issueId, remarks, modifiedBy);
        }

        // SLA
        public async Task<List<IssueSla>> GetIssueSlaHistoryAsync(int issueId)
        {
            if (issueId <= 0)
                throw new ArgumentException("Valid Issue ID is required.");

            return await _repository.GetSlaHistoryAsync(issueId);
        }

        public async Task<List<VwCategorytype>> GetIssueCategoriesAsync()
        {
            return await _repository.GetIssueCategoriesAsync();
        }

        public async Task<List<VwCategorytype>> GetIssueCategoryTypesAsync(int categoryId)
        {
            if (categoryId <= 0)
                throw new ArgumentException("Invalid category ID.");

            return await _repository.GetIssueCategoryTypesAsync(categoryId);
        }

        // 3. GET ISSUE PRIORITIES
        public async Task<List<Priority>> GetIssuePrioritiesAsync()
        {
            return await _repository.GetIssuePrioritiesAsync();
        }

        // 4. GET ISSUE PLANTS
        public async Task<List<PlantMaster>> GetIssuePlantsAsync()
        {
            return await _repository.GetIssuePlantsAsync();
        }

        // 5. GET ISSUE EMPLOYEES
        public async Task<List<VwEmployeeDetail>> GetIssueEmployeesAsync()
        {
            return await _repository.GetIssueEmployeesAsync();
        }

        // 6. GET ISSUE ASSETS
        public async Task<List<VwAssetDetail>> GetIssueAssetsAsync()
        {
            return await _repository.GetIssueAssetsAsync();
        }
    }
}

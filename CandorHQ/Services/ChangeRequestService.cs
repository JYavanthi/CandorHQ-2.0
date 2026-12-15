
using CandorHQ.Interface;
using CandorHQ.Modules;

namespace CandorHQ.Services
{
    public class ChangeRequestService : IChangeRequestService
    {
        private readonly IChangeRequestRepository _repository;

        public ChangeRequestService(IChangeRequestRepository repository)
        {
            _repository = repository;
        }

        // ==========================================
        // CHANGE REQUEST
        // ==========================================

        public async Task<List<ChangeRequest>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<ChangeRequest?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<ChangeRequest> CreateAsync(ChangeRequest changeRequest)
        {
            return await _repository.CreateAsync(changeRequest);
        }

        // SUBMIT FOR APPROVAL
        public async Task<ChangeRequest> SubmitForApprovalAsync(
            ChangeRequest changeRequest,
            string approverStage)
        {
            return await _repository.SubmitForApprovalAsync(
                changeRequest,
                approverStage);
        }

        public async Task<ChangeRequest?> UpdateAsync(ChangeRequest changeRequest)
        {
            return await _repository.UpdateAsync(changeRequest);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }


        // ==========================================
        // EXECUTION PLAN
        // ==========================================

        public async Task<List<CrexecutionPlan>> GetExecutionPlansByChangeRequestIdAsync(
            int changeRequestId)
        {
            return await _repository.GetExecutionPlansByChangeRequestIdAsync(changeRequestId);
        }

        public async Task<CrexecutionPlan?> GetExecutionPlanByIdAsync(int id)
        {
            return await _repository.GetExecutionPlanByIdAsync(id);
        }

        public async Task<CrexecutionPlan> CreateExecutionPlanAsync(
            CrexecutionPlan executionPlan)
        {
            return await _repository.CreateExecutionPlanAsync(executionPlan);
        }

        public async Task<CrexecutionPlan?> UpdateExecutionPlanAsync(
            CrexecutionPlan executionPlan)
        {
            return await _repository.UpdateExecutionPlanAsync(executionPlan);
        }


        // ==========================================
        // EXECUTION PLAN HISTORY
        // ==========================================

        public async Task<List<CrexecutionPlanHistory>> GetExecutionPlanHistoryAsync(
            int changeRequestId)
        {
            return await _repository.GetExecutionPlanHistoryAsync(changeRequestId);
        }


        // ==========================================
        // APPROVAL
        // ==========================================

        public async Task<List<Crapprover>> GetApprovalsByChangeRequestIdAsync(
            int changeRequestId)
        {
            return await _repository.GetApprovalsByChangeRequestIdAsync(changeRequestId);
        }

        public async Task<Crapprover?> GetApprovalByIdAsync(int id)
        {
            return await _repository.GetApprovalByIdAsync(id);
        }

        public async Task<Crapprover> CreateApprovalAsync(Crapprover approval)
        {
            return await _repository.CreateApprovalAsync(approval);
        }

        public async Task<Crapprover?> UpdateApprovalAsync(Crapprover approval)
        {
            return await _repository.UpdateApprovalAsync(approval);
        }


        // ==========================================
        // APPROVAL HISTORY
        // ==========================================

        public async Task<List<CrapproverHistory>> GetApprovalHistoryAsync(
            int changeRequestId)
        {
            return await _repository.GetApprovalHistoryAsync(changeRequestId);
        }



        public async Task<List<CrexecutionPlan>> GetMyAssignedTasksAsync(int userId)
        {
            return await _repository.GetMyAssignedTasksAsync(userId);
        }

    }
}


using CandorHQ.Modules;

namespace CandorHQ.Interface
{
    public interface IChangeRequestRepository
    {
        // ==========================================
        // CHANGE REQUEST
        // ==========================================

        Task<List<ChangeRequest>> GetAllAsync();

        Task<ChangeRequest?> GetByIdAsync(int id);

        Task<ChangeRequest> CreateAsync(ChangeRequest changeRequest);

        // Submit Change Request and create approval records
        Task<ChangeRequest> SubmitForApprovalAsync(
            ChangeRequest changeRequest,
            string approverStage);

        Task<ChangeRequest?> UpdateAsync(ChangeRequest changeRequest);

        Task<bool> DeleteAsync(int id);


        // ==========================================
        // EXECUTION PLAN
        // ==========================================

        Task<List<CrexecutionPlan>> GetExecutionPlansByChangeRequestIdAsync(
            int changeRequestId);

        Task<CrexecutionPlan?> GetExecutionPlanByIdAsync(int id);

        Task<CrexecutionPlan> CreateExecutionPlanAsync(
            CrexecutionPlan executionPlan);

        Task<CrexecutionPlan?> UpdateExecutionPlanAsync(
            CrexecutionPlan executionPlan);


        // ==========================================
        // EXECUTION PLAN HISTORY
        // ==========================================

        Task<List<CrexecutionPlanHistory>> GetExecutionPlanHistoryAsync(
            int changeRequestId);


        // ==========================================
        // APPROVAL
        // ==========================================

        Task<List<Crapprover>> GetApprovalsByChangeRequestIdAsync(
            int changeRequestId);

        Task<Crapprover?> GetApprovalByIdAsync(int id);

        Task<Crapprover> CreateApprovalAsync(Crapprover approval);

        Task<Crapprover?> UpdateApprovalAsync(Crapprover approval);


        // ==========================================
        // APPROVAL HISTORY
        // ==========================================

        Task<List<CrapproverHistory>> GetApprovalHistoryAsync(
            int changeRequestId);


        // GET TASKS ASSIGNED OR FORWARDED TO A REGISTERED USER
        Task<List<CrexecutionPlan>> GetMyAssignedTasksAsync(int userId);

        // PICK EXECUTION TASK
        Task<bool> PickExecutionTaskAsync(int taskId, int userId);

        Task<bool> StartExecutionTaskAsync(int taskId, int userId);
        // COMPLETE EXECUTION TASK
        Task<bool> CompleteExecutionTaskAsync(
            int taskId,
            int userId,
            string? remarks);

        // ==========================================
        // PREDEFINED TASK TEMPLATES
        // ==========================================

        Task<List<Crtemplate>> GetActiveTemplatesAsync(
            int supportId,
            int categoryId,
            int categoryTypId);

        Task<List<CrtemplateDtl>> GetTemplateDetailsAsync(
            int templateId);

        Task<UserRegistration?> GetUserByIdAsync(int userId);


    }

}


using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.Extensions.Logging;

namespace CandorHQ.Services
{
    public class ChangeRequestService : IChangeRequestService
    {
        private readonly IChangeRequestRepository _repository;
        private readonly EmailService _emailService;
        private readonly ILogger<ChangeRequestService> _logger;

        public ChangeRequestService(
            IChangeRequestRepository repository,
            EmailService emailService,
            ILogger<ChangeRequestService> logger)
        {
            _repository = repository;
            _emailService = emailService;
            _logger = logger;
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

        // ==========================================
        // CREATE EXECUTION PLAN
        // ==========================================

        public async Task<CrexecutionPlan> CreateExecutionPlanAsync(
            CrexecutionPlan executionPlan)
        {
            var createdTask = await _repository.CreateExecutionPlanAsync(
                executionPlan);

            // Send email when a new task is assigned
            if (createdTask.AssignedTo.HasValue)
            {
                await SendAssignedEmployeeNotificationAsync(createdTask);
            }

            return createdTask;
        }

        // ==========================================
        // UPDATE EXECUTION PLAN
        // ==========================================

        public async Task<CrexecutionPlan?> UpdateExecutionPlanAsync(
            CrexecutionPlan executionPlan)
        {
            // Get existing task before updating
            var oldTask = await _repository.GetExecutionPlanByIdAsync(
                executionPlan.ItcrexecId);

            // Update task in database
            var updatedTask = await _repository.UpdateExecutionPlanAsync(
                executionPlan);

            if (updatedTask == null)
                return null;

            // ==========================================
            // 1. FORWARDED EMPLOYEE EMAIL NOTIFICATION
            // ==========================================

            bool isForwarded = string.Equals(
                updatedTask.ForwardStatus,
                "Forwarded",
                StringComparison.OrdinalIgnoreCase);

            bool isNewForward =
                oldTask == null ||
                !string.Equals(
                    oldTask.ForwardStatus,
                    "Forwarded",
                    StringComparison.OrdinalIgnoreCase) ||
                oldTask.ForwardedTo != updatedTask.ForwardedTo;

            if (isForwarded &&
                isNewForward &&
                updatedTask.ForwardedTo.HasValue)
            {
                try
                {
                    var forwardedUser = await _repository.GetUserByIdAsync(
                        updatedTask.ForwardedTo.Value);

                    if (!string.IsNullOrWhiteSpace(forwardedUser?.EmailAddress))
                    {
                        string subject = "New Execution Task Forwarded to You";

                        string body = $@"
Hello {forwardedUser.FirstName},

An execution task has been forwarded to you.

Change Request ID: {updatedTask.Itcrid}
Task Name: {updatedTask.ExecutionStepName}
Forwarding Reason: {updatedTask.ReasonForwarded}

Please log in to CandorHQ to review the task.

Regards,
CandorHQ Team";

                        await _emailService.SendEmailAsync(
                            forwardedUser.EmailAddress,
                            subject,
                            body);
                    }
                    else
                    {
                        _logger.LogWarning(
                            "Forwarded user {UserId} has no email address for task {TaskId}",
                            updatedTask.ForwardedTo.Value,
                            updatedTask.ItcrexecId);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(
                        ex,
                        "Failed to send forwarding email for task {TaskId}",
                        updatedTask.ItcrexecId);
                }
            }

            // ==========================================
            // 2. ASSIGNED EMPLOYEE EMAIL NOTIFICATION
            // ==========================================

            bool isNewAssignment =
                updatedTask.AssignedTo.HasValue &&
                (
                    oldTask == null ||
                    oldTask.AssignedTo != updatedTask.AssignedTo
                );

            if (isNewAssignment)
            {
                await SendAssignedEmployeeNotificationAsync(updatedTask);
            }

            // ==========================================
            // 3. REQUESTOR EMAIL NOTIFICATION
            // ==========================================

            if (executionPlan.NotifyRequestor)
            {
                _logger.LogInformation(
                    "Requestor notification enabled for task {TaskId}",
                    updatedTask.ItcrexecId);

                try
                {
                    // Get Change Request details
                    var changeRequest = await _repository.GetByIdAsync(
                        updatedTask.Itcrid);

                    if (changeRequest?.CrrequestedBy.HasValue == true)
                    {
                        int requestorId = changeRequest.CrrequestedBy.Value;

                        _logger.LogInformation(
                            "Found requestor UserId {UserId} for Change Request {ChangeRequestId}",
                            requestorId,
                            updatedTask.Itcrid);

                        // Get requestor details
                        var requestor = await _repository.GetUserByIdAsync(
                            requestorId);

                        if (!string.IsNullOrWhiteSpace(requestor?.EmailAddress))
                        {
                            string subject = "Execution Task Updated - Change Request";

                            string body = $@"
Hello {requestor.FirstName},

An execution task has been updated for your Change Request.

Change Request ID: {updatedTask.Itcrid}
Task Name: {updatedTask.ExecutionStepName}
Task Status: {updatedTask.Status}

Please log in to CandorHQ to view the latest execution details.

Regards,
CandorHQ Team";

                            _logger.LogInformation(
                                "Sending requestor notification to {Email} for task {TaskId}",
                                requestor.EmailAddress,
                                updatedTask.ItcrexecId);

                            await _emailService.SendEmailAsync(
                                requestor.EmailAddress,
                                subject,
                                body);

                            _logger.LogInformation(
                                "Requestor notification sent successfully for task {TaskId} to {Email}",
                                updatedTask.ItcrexecId,
                                requestor.EmailAddress);
                        }
                        else
                        {
                            _logger.LogWarning(
                                "Requestor email address is missing or user is inactive. Requestor UserId: {UserId}, TaskId: {TaskId}",
                                requestorId,
                                updatedTask.ItcrexecId);
                        }
                    }
                    else
                    {
                        _logger.LogWarning(
                            "No requestor found for Change Request {ChangeRequestId}, TaskId: {TaskId}",
                            updatedTask.Itcrid,
                            updatedTask.ItcrexecId);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(
                        ex,
                        "Failed to send requestor notification for task {TaskId}",
                        updatedTask.ItcrexecId);
                }
            }
            else
            {
                _logger.LogInformation(
                    "Requestor notification was not selected for task {TaskId}",
                    updatedTask.ItcrexecId);
            }

            return updatedTask;
        }

        // ==========================================
        // ASSIGNED EMPLOYEE EMAIL HELPER
        // ==========================================

        private async Task SendAssignedEmployeeNotificationAsync(
            CrexecutionPlan task)
        {
            try
            {
                if (!task.AssignedTo.HasValue)
                    return;

                var assignedUser = await _repository.GetUserByIdAsync(
                    task.AssignedTo.Value);

                if (string.IsNullOrWhiteSpace(assignedUser?.EmailAddress))
                {
                    _logger.LogWarning(
                        "Assigned employee has no valid email address for task {TaskId}",
                        task.ItcrexecId);

                    return;
                }

                string subject = "New Execution Task Assigned to You";

                string body = $@"
Hello {assignedUser.FirstName},

An execution task has been assigned to you.

Change Request ID: {task.Itcrid}
Task ID: {task.ItcrexecId}
Task Name: {task.ExecutionStepName}
Task Description: {task.ExecutionStepDesc}
Planned Start Date: {task.StartDt:dd-MM-yyyy}
Planned End Date: {task.EndDt:dd-MM-yyyy}

Please log in to CandorHQ to review and execute the task.

Regards,
CandorHQ Team";

                _logger.LogInformation(
                    "Sending assignment notification to {Email} for task {TaskId}",
                    assignedUser.EmailAddress,
                    task.ItcrexecId);

                await _emailService.SendEmailAsync(
                    assignedUser.EmailAddress,
                    subject,
                    body);

                _logger.LogInformation(
                    "Assignment notification sent successfully for task {TaskId}",
                    task.ItcrexecId);
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Failed to send assignment notification for task {TaskId}",
                    task.ItcrexecId);
            }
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

        // ==========================================
        // PICK EXECUTION TASK
        // ==========================================

        public async Task<bool> PickExecutionTaskAsync(int taskId, int userId)
        {
            return await _repository.PickExecutionTaskAsync(taskId, userId);
        }

        // ==========================================
        // START EXECUTION TASK
        // ==========================================

        public async Task<bool> StartExecutionTaskAsync(int taskId, int userId)
        {
            return await _repository.StartExecutionTaskAsync(taskId, userId);
        }

        // ==========================================
        // COMPLETE EXECUTION TASK
        // ==========================================

        public async Task<bool> CompleteExecutionTaskAsync(
            int taskId,
            int userId,
            string? remarks)
        {
            return await _repository.CompleteExecutionTaskAsync(
                taskId,
                userId,
                remarks);
        }

        // ==========================================
        // PREDEFINED TASK TEMPLATES
        // ==========================================

        public async Task<List<Crtemplate>> GetActiveTemplatesAsync(
            int supportId,
            int categoryId,
            int categoryTypId)
        {
            return await _repository.GetActiveTemplatesAsync(
                supportId,
                categoryId,
                categoryTypId);
        }

        public async Task<List<CrtemplateDtl>> GetTemplateDetailsAsync(
            int templateId)
        {
            return await _repository.GetTemplateDetailsAsync(templateId);
        }
    }
}

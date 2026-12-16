
using CandorHQ.Interface;
using CandorHQ.Models;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
namespace CandorHQ.Controllers
{
    [Route("api/[controller]")]
    public class ChangeRequestController : ControllerBase
    {
        private readonly IChangeRequestService _service;

        public ChangeRequestController(IChangeRequestService service)
        {
            _service = service;
        }

        // ==========================================
        // CHANGE REQUEST APIs
        // ==========================================

        // GET: api/ChangeRequest
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/ChangeRequest/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);

            if (result == null)
                return NotFound(new { message = "Change Request not found." });

            return Ok(result);
        }

        // POST: api/ChangeRequest
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] ChangeRequest changeRequest)
        {
            if (changeRequest == null)
                return BadRequest(new { message = "Invalid request data." });

            var result = await _service.CreateAsync(changeRequest);

            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Itcrid },
                result
            );
        }

        // PUT: api/ChangeRequest/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] ChangeRequest changeRequest)
        {
            if (changeRequest == null)
                return BadRequest(new { message = "Invalid request data." });

            if (id != changeRequest.Itcrid)
                return BadRequest(new { message = "ID mismatch." });

            var result = await _service.UpdateAsync(changeRequest);

            if (result == null)
                return NotFound(new { message = "Change Request not found." });

            return Ok(result);
        }

        // DELETE: api/ChangeRequest/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.DeleteAsync(id);

            if (!result)
                return NotFound(new { message = "Change Request not found." });

            return Ok(new { message = "Change Request deleted successfully." });
        }


        // ==========================================
        // EXECUTION PLAN APIs
        // ==========================================

        // GET: api/ChangeRequest/5/execution-plans
        [HttpGet("{changeRequestId}/execution-plans")]
        public async Task<IActionResult> GetExecutionPlans(int changeRequestId)
        {
            var result = await _service
                .GetExecutionPlansByChangeRequestIdAsync(changeRequestId);

            return Ok(result);
        }

        // GET: api/ChangeRequest/execution-plan/10
        [HttpGet("execution-plan/{id}")]
        public async Task<IActionResult> GetExecutionPlanById(int id)
        {
            var result = await _service.GetExecutionPlanByIdAsync(id);

            if (result == null)
                return NotFound(new { message = "Execution plan not found." });

            return Ok(result);
        }

        // POST: api/ChangeRequest/execution-plan
        [HttpPost("execution-plan")]
        public async Task<IActionResult> CreateExecutionPlan(
            [FromBody] CrexecutionPlan executionPlan)
        {
            if (executionPlan == null)
                return BadRequest(new { message = "Invalid execution plan data." });

            var result = await _service.CreateExecutionPlanAsync(executionPlan);

            return Ok(result);
        }

        // PUT: api/ChangeRequest/execution-plan/10
        [HttpPut("execution-plan/{id}")]
        public async Task<IActionResult> UpdateExecutionPlan(
            int id,
            [FromBody] CrexecutionPlan executionPlan)
        {
            if (executionPlan == null)
                return BadRequest(new { message = "Invalid execution plan data." });

            if (id != executionPlan.ItcrexecId)
                return BadRequest(new { message = "ID mismatch." });

            var result = await _service.UpdateExecutionPlanAsync(executionPlan);

            if (result == null)
                return NotFound(new { message = "Execution plan not found." });

            return Ok(result);
        }

        // GET: api/ChangeRequest/5/execution-plan-history
        [HttpGet("{changeRequestId}/execution-plan-history")]
        public async Task<IActionResult> GetExecutionPlanHistory(
            int changeRequestId)
        {
            var result = await _service
                .GetExecutionPlanHistoryAsync(changeRequestId);

            return Ok(result);
        }



        // ==========================================
        // MY ASSIGNED TASKS API
        // ==========================================

        // GET: api/ChangeRequest/my-assigned-tasks
        [Authorize]
        [HttpGet("my-assigned-tasks")]
        public async Task<IActionResult> GetMyAssignedTasks()
        {
            // Get logged-in user ID from JWT claims
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst("UserId")?.Value
                ?? User.FindFirst("userId")?.Value
                ?? User.FindFirst("sub")?.Value;

            if (!int.TryParse(userIdClaim, out int userId) || userId <= 0)
            {
                return Unauthorized(new
                {
                    message = "Unable to identify the logged-in user."
                });
            }

            var result = await _service.GetMyAssignedTasksAsync(userId);

            return Ok(result);
        }

        // ==========================================
        // APPROVAL APIs
        // ==========================================

        // GET: api/ChangeRequest/5/approvals
        [HttpGet("{changeRequestId}/approvals")]
        public async Task<IActionResult> GetApprovals(int changeRequestId)
        {
            var result = await _service
                .GetApprovalsByChangeRequestIdAsync(changeRequestId);

            return Ok(result);
        }

        // GET: api/ChangeRequest/approval/1
        [HttpGet("approval/{id}")]
        public async Task<IActionResult> GetApprovalById(int id)
        {
            var result = await _service.GetApprovalByIdAsync(id);

            if (result == null)
                return NotFound(new { message = "Approval not found." });

            return Ok(result);
        }

        // POST: api/ChangeRequest/approval
        [HttpPost("approval")]
        public async Task<IActionResult> CreateApproval(
            [FromBody] Crapprover approval)
        {
            if (approval == null)
                return BadRequest(new { message = "Invalid approval data." });

            var result = await _service.CreateApprovalAsync(approval);

            return Ok(result);
        }

        // PUT: api/ChangeRequest/approval/1
        [HttpPut("approval/{id}")]
        public async Task<IActionResult> UpdateApproval(
            int id,
            [FromBody] Crapprover approval)
        {
            if (approval == null)
                return BadRequest(new { message = "Invalid approval data." });

            if (id != approval.ItcrapproverId)
                return BadRequest(new { message = "ID mismatch." });

            var result = await _service.UpdateApprovalAsync(approval);

            if (result == null)
                return NotFound(new { message = "Approval not found." });

            return Ok(result);
        }

        // GET: api/ChangeRequest/5/approval-history
        [HttpGet("{changeRequestId}/approval-history")]
        public async Task<IActionResult> GetApprovalHistory(
            int changeRequestId)
        {
            var result = await _service
                .GetApprovalHistoryAsync(changeRequestId);

            return Ok(result);
        }


        // ==========================================
        // SUBMIT CHANGE REQUEST FOR APPROVAL
        // ==========================================

        // POST: api/ChangeRequest/submit?approverStage=N
        [HttpPost("submit")]
        public async Task<IActionResult> SubmitForApproval(
            [FromBody] ChangeRequest changeRequest,
            [FromQuery] string approverStage)
        {
            if (changeRequest == null)
                return BadRequest(new
                {
                    message = "Invalid Change Request data."
                });

            if (string.IsNullOrWhiteSpace(approverStage) ||
                !new[] { "N", "R", "C" }.Contains(approverStage.Trim().ToUpperInvariant()))
            {
                return BadRequest(new
                {
                    message = "A valid approval stage (N, R or C) is required."
                });
            }

            if (!changeRequest.PlantId.HasValue ||
                changeRequest.PlantId.Value <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Plant ID is required."
                });
            }

            try
            {
                var result = await _service.SubmitForApprovalAsync(
                    changeRequest,
                    approverStage.Trim().ToUpperInvariant());

                return CreatedAtAction(
                    nameof(GetById),
                    new { id = result.Itcrid },
                    new
                    {
                        message = "Change Request submitted and approval records created successfully.",
                        changeRequest = result
                    });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // ==========================================
        // PICK EXECUTION TASK API
        // ==========================================

        // POST: api/ChangeRequest/execution-plan/1003/pick
        [Authorize]
        [HttpPost("execution-plan/{taskId}/pick")]
        public async Task<IActionResult> PickExecutionTask(int taskId)
        {
            // Get logged-in user ID from JWT claims
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst("UserId")?.Value
                ?? User.FindFirst("userId")?.Value
                ?? User.FindFirst("sub")?.Value;

            if (!int.TryParse(userIdClaim, out int userId) || userId <= 0)
            {
                return Unauthorized(new
                {
                    message = "Unable to identify the logged-in user."
                });
            }

            try
            {
                var result = await _service.PickExecutionTaskAsync(taskId, userId);

                if (!result)
                {
                    return BadRequest(new
                    {
                        message = "Task could not be picked. It may already be picked or is not assigned to you."
                    });
                }

                return Ok(new
                {
                    message = "Task picked successfully."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while picking the task.",
                    error = ex.Message
                });
            }
        }


        // ==========================================
        // START EXECUTION TASK API
        // ==========================================

        // POST: api/ChangeRequest/execution-plan/1003/start
        [Authorize]
        [HttpPost("execution-plan/{taskId}/start")]
        public async Task<IActionResult> StartExecutionTask(int taskId)
        {
            // Get logged-in user ID from JWT claims
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst("UserId")?.Value
                ?? User.FindFirst("userId")?.Value
                ?? User.FindFirst("sub")?.Value;

            if (!int.TryParse(userIdClaim, out int userId) || userId <= 0)
            {
                return Unauthorized(new
                {
                    message = "Unable to identify the logged-in user."
                });
            }

            try
            {
                var result = await _service.StartExecutionTaskAsync(taskId, userId);

                if (!result)
                {
                    return BadRequest(new
                    {
                        message = "Task could not be started. It may not be picked, may already be started, or may not be assigned to you."
                    });
                }

                return Ok(new
                {
                    message = "Task started successfully."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while starting the task.",
                    error = ex.Message
                });
            }
        }


        // ==========================================
        // COMPLETE EXECUTION TASK API
        // ==========================================

        // POST: api/ChangeRequest/execution-plan/1003/complete
        [Authorize]
        [HttpPost("execution-plan/{taskId}/complete")]
        public async Task<IActionResult> CompleteExecutionTask(
            int taskId,
            [FromBody] CompleteExecutionTaskRequest request)
        {
            var userIdClaim =
                User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? User.FindFirst("UserId")?.Value
                ?? User.FindFirst("userId")?.Value
                ?? User.FindFirst("sub")?.Value;

            if (!int.TryParse(userIdClaim, out int userId) || userId <= 0)
            {
                return Unauthorized(new
                {
                    message = "Unable to identify the logged-in user."
                });
            }

            if (request == null)
            {
                return BadRequest(new
                {
                    message = "Completion remarks are required."
                });
            }

            try
            {
                var result = await _service.CompleteExecutionTaskAsync(
                    taskId,
                    userId,
                    request.Remarks);

                if (!result)
                {
                    return BadRequest(new
                    {
                        message = "Task could not be completed. It may not be In Progress or may not be assigned to you."
                    });
                }

                return Ok(new
                {
                    message = "Task completed successfully."
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    message = "An error occurred while completing the task.",
                    error = ex.Message
                });
            }
        }


        // ==========================================
        // PREDEFINED TASK TEMPLATE APIs
        // ==========================================

        // GET: api/ChangeRequest/templates?supportId=1&categoryId=2&categoryTypId=3
        [HttpGet("templates")]
        public async Task<IActionResult> GetActiveTemplates(
            [FromQuery] int supportId,
            [FromQuery] int categoryId,
            [FromQuery] int categoryTypId)
        {
            if (supportId <= 0 || categoryId <= 0 || categoryTypId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Support ID, Category ID and Category Type ID are required."
                });
            }

            var result = await _service.GetActiveTemplatesAsync(
                supportId,
                categoryId,
                categoryTypId);

            return Ok(result);
        }

        // GET: api/ChangeRequest/templates/1/details
        [HttpGet("templates/{templateId}/details")]
        public async Task<IActionResult> GetTemplateDetails(int templateId)
        {
            if (templateId <= 0)
            {
                return BadRequest(new
                {
                    message = "Valid Template ID is required."
                });
            }

            var result = await _service.GetTemplateDetailsAsync(templateId);

            return Ok(result);
        }

    }
}

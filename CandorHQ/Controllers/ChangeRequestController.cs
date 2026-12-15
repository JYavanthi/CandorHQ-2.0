
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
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
        [AllowAnonymous]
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

    }
}

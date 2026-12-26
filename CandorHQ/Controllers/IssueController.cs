
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class IssueController : ControllerBase
    {
        private readonly IIssueService _issueService;

        public IssueController(IIssueService issueService)
        {
            _issueService = issueService;
        }

        // ==========================================
        // ISSUE LISTING AND DETAILS
        // ==========================================

        // GET: api/Issue
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var issues = await _issueService.GetAllIssuesAsync();

                return Ok(new
                {
                    success = true,
                    data = issues
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching issues.",
                    error = ex.Message
                });
            }
        }

        // GET: api/Issue/101
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var issue = await _issueService.GetIssueByIdAsync(id);

                if (issue == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Issue not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    data = issue
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching issue.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // CREATE ISSUE
        // ==========================================

        // POST: api/Issue
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] IssueList issue)
        {
            try
            {
                var result = await _issueService.CreateIssueAsync(issue);

                return Ok(new
                {
                    success = true,
                    message = "Issue created successfully.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error creating issue.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // UPDATE ISSUE
        // ==========================================

        // PUT: api/Issue/101
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] IssueList issue)
        {
            try
            {
                if (id != issue.IssueId)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Issue ID mismatch."
                    });
                }

                var result = await _issueService.UpdateIssueAsync(issue);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Issue not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Issue updated successfully.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error updating issue.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // ASSIGN / REASSIGN ISSUE
        // ==========================================

        // PUT: api/Issue/101/assign
        [HttpPut("{id:int}/assign")]
        public async Task<IActionResult> AssignIssue(
            int id,
            [FromBody] AssignIssueRequest request)
        {
            try
            {
                var result = await _issueService.AssignIssueAsync(
                    id,
                    request.AssignedTo,
                    request.AssignedBy);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Issue not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Issue assigned successfully.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error assigning issue.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // ISSUE HISTORY
        // ==========================================

        // GET: api/Issue/101/history
        [HttpGet("{id:int}/history")]
        public async Task<IActionResult> GetHistory(int id)
        {
            try
            {
                var history = await _issueService.GetIssueHistoryAsync(id);

                return Ok(new
                {
                    success = true,
                    data = history
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching issue history.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // ISSUE COMMENTS
        // ==========================================

        // GET: api/Issue/101/comments
        [HttpGet("{id:int}/comments")]
        public async Task<IActionResult> GetComments(int id)
        {
            try
            {
                var comments = await _issueService.GetIssueCommentsAsync(id);

                return Ok(new
                {
                    success = true,
                    data = comments
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching issue comments.",
                    error = ex.Message
                });
            }
        }

        // POST: api/Issue/comments
        [HttpPost("comments")]
        public async Task<IActionResult> AddComment(
            [FromBody] IssueCommentsBox comment)
        {
            try
            {
                var result = await _issueService.AddIssueCommentAsync(comment);

                return Ok(new
                {
                    success = true,
                    message = "Comment added successfully.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error adding comment.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // ON-HOLD REASONS
        // ==========================================

        // GET: api/Issue/on-hold-reasons?categoryId=1&categoryTypeId=2
        [HttpGet("on-hold-reasons")]
        public async Task<IActionResult> GetOnHoldReasons(
            [FromQuery] int? categoryId,
            [FromQuery] int? categoryTypeId)
        {
            try
            {
                var reasons = await _issueService.GetOnHoldReasonsAsync(
                    categoryId,
                    categoryTypeId);

                return Ok(new
                {
                    success = true,
                    data = reasons
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching on-hold reasons.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // PUT ISSUE ON HOLD
        // ==========================================

        // PUT: api/Issue/101/on-hold
        [HttpPut("{id:int}/on-hold")]
        public async Task<IActionResult> PutOnHold(
            int id,
            [FromBody] PutIssueOnHoldRequest request)
        {
            try
            {
                var result = await _issueService.PutIssueOnHoldAsync(
                    id,
                    request.ReasonId,
                    request.ModifiedBy);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Issue not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Issue put on hold successfully.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error putting issue on hold.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // RESOLVE ISSUE
        // ==========================================

        // PUT: api/Issue/101/resolve
        [HttpPut("{id:int}/resolve")]
        public async Task<IActionResult> ResolveIssue(
            int id,
            [FromBody] ResolveIssueRequest request)
        {
            try
            {
                var result = await _issueService.ResolveIssueAsync(
                    id,
                    request.ResolutionRemarks,
                    request.ModifiedBy);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Issue not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Issue resolved successfully.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error resolving issue.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // CLOSE ISSUE
        // ==========================================

        // PUT: api/Issue/101/close
        [HttpPut("{id:int}/close")]
        public async Task<IActionResult> CloseIssue(
            int id,
            [FromBody] CloseIssueRequest request)
        {
            try
            {
                var result = await _issueService.CloseIssueAsync(
                    id,
                    request.Remarks,
                    request.ModifiedBy);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Issue not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Issue closed successfully.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error closing issue.",
                    error = ex.Message
                });
            }
        }

        // ==========================================
        // MARK ISSUE NOT RESOLVED
        // ==========================================

        // PUT: api/Issue/101/not-resolved
        [HttpPut("{id:int}/not-resolved")]
        public async Task<IActionResult> MarkNotResolved(
            int id,
            [FromBody] MarkIssueNotResolvedRequest request)
        {
            try
            {
                var result = await _issueService.MarkIssueNotResolvedAsync(
                    id,
                    request.Remarks,
                    request.ModifiedBy);

                if (result == null)
                {
                    return NotFound(new
                    {
                        success = false,
                        message = "Issue not found."
                    });
                }

                return Ok(new
                {
                    success = true,
                    message = "Issue marked as not resolved.",
                    data = result
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error updating issue status.",
                    error = ex.Message
                });
            }
        }

        [HttpGet("categories")]
        public async Task<IActionResult> GetIssueCategories()
        {
            var data = await _issueService.GetIssueCategoriesAsync();

            return Ok(new
            {
                success = true,
                data
            });
        }

        [HttpGet("category-types/{categoryId:int}")]
        public async Task<IActionResult> GetIssueCategoryTypes(int categoryId)
        {
            var data = await _issueService.GetIssueCategoryTypesAsync(categoryId);

            return Ok(new
            {
                success = true,
                data
            });
        }


        [HttpGet("priorities")]
        public async Task<IActionResult> GetIssuePriorities()
        {
            var result = await _issueService.GetIssuePrioritiesAsync();
            return Ok(result);
        }

        [HttpGet("plants")]
        public async Task<IActionResult> GetIssuePlants()
        {
            var result = await _issueService.GetIssuePlantsAsync();
            return Ok(result);
        }

        [HttpGet("employees")]
        public async Task<IActionResult> GetIssueEmployees()
        {
            var result = await _issueService.GetIssueEmployeesAsync();
            return Ok(result);
        }

        [HttpGet("assets")]
        public async Task<IActionResult> GetIssueAssets()
        {
            var result = await _issueService.GetIssueAssetsAsync();
            return Ok(result);
        }
        // ==========================================
        // SLA HISTORY
        // ==========================================

        // GET: api/Issue/101/sla-history
        [HttpGet("{id:int}/sla-history")]
        public async Task<IActionResult> GetSlaHistory(int id)
        {
            try
            {
                var slaHistory = await _issueService.GetIssueSlaHistoryAsync(id);

                return Ok(new
                {
                    success = true,
                    data = slaHistory
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching SLA history.",
                    error = ex.Message
                });
            }


        }
    }


    // ==========================================
    // REQUEST MODELS
    // ==========================================

    public class AssignIssueRequest
    {
        public int AssignedTo { get; set; }
        public int AssignedBy { get; set; }
    }

    public class PutIssueOnHoldRequest
    {
        public int ReasonId { get; set; }
        public int ModifiedBy { get; set; }
    }

    public class ResolveIssueRequest
    {
        public string ResolutionRemarks { get; set; } = string.Empty;
        public int ModifiedBy { get; set; }
    }

    public class CloseIssueRequest
    {
        public string Remarks { get; set; } = string.Empty;
        public int ModifiedBy { get; set; }
    }

    public class MarkIssueNotResolvedRequest
    {
        public string Remarks { get; set; } = string.Empty;
        public int ModifiedBy { get; set; }
    }
}

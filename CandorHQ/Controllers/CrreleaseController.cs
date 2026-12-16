
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CrreleaseController : ControllerBase
    {
        private readonly ICrreleaseService _service;

        public CrreleaseController(ICrreleaseService service)
        {
            _service = service;
        }

        // GET: api/Crrelease/change-request/1009
        [HttpGet("change-request/{changeRequestId}")]
        public async Task<IActionResult> GetByChangeRequestId(
            int changeRequestId)
        {
            try
            {
                if (changeRequestId <= 0)
                    return BadRequest("Invalid Change Request ID.");

                var releases =
                    await _service.GetByChangeRequestIdAsync(changeRequestId);

                return Ok(new
                {
                    success = true,
                    data = releases
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching releases.",
                    error = ex.Message
                });
            }
        }

        // GET: api/Crrelease/1
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var release = await _service.GetByIdAsync(id);

                if (release == null)
                    return NotFound(new
                    {
                        success = false,
                        message = "Release not found."
                    });

                return Ok(new
                {
                    success = true,
                    data = release
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Error fetching release.",
                    error = ex.Message
                });
            }
        }

        // POST: api/Crrelease
        [HttpPost]
        public async Task<IActionResult> Create(
            [FromBody] Crrelease release)
        {
            try
            {
                var result = await _service.CreateAsync(release);

                return Ok(new
                {
                    success = true,
                    message = "Release created successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }


        // APPROVE RELEASE
        [HttpPut("{id}/approve")]
        public async Task<IActionResult> ApproveRelease(int id, [FromBody] int approvedBy)
        {
            try
            {
                if (id <= 0)
                    return BadRequest(new
                    {
                        success = false,
                        message = "Invalid Release ID."
                    });

                if (approvedBy <= 0)
                    return BadRequest(new
                    {
                        success = false,
                        message = "Valid Approver ID is required."
                    });

                var result = await _service.ApproveAsync(id, approvedBy);

                if (result == null)
                    return NotFound(new
                    {
                        success = false,
                        message = "Release not found."
                    });

                return Ok(new
                {
                    success = true,
                    message = "Release approved successfully.",
                    data = result
                });
            }
            catch (InvalidOperationException ex)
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
                    message = "Error approving release.",
                    error = ex.Message
                });
            }
        }
        // PUT: api/Crrelease/1
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] Crrelease release)
        {
            try
            {
                if (id != release.CrreleaseId)
                    return BadRequest("Release ID mismatch.");

                var result = await _service.UpdateAsync(release);

                if (result == null)
                    return NotFound("Release not found.");

                return Ok(new
                {
                    success = true,
                    message = "Release updated successfully.",
                    data = result
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    success = false,
                    message = ex.Message
                });
            }
        }
    }
}

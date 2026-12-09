
using CandorHQ.Interface;
using CandorHQ.Modules;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ModuleController : ControllerBase
    {
        private readonly IModuleService _moduleService;

        public ModuleController(IModuleService moduleService)
        {
            _moduleService = moduleService;
        }

        // GET: api/Module/GetAll
        [HttpGet("GetAll")]
        public async Task<IActionResult> GetAll()
        {
            var modules = await _moduleService.GetAllAsync();

            return Ok(modules);
        }

        // GET: api/Module/GetById/1
        [HttpGet("GetById/{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var module = await _moduleService.GetByIdAsync(id);

            if (module == null)
                return NotFound(new { message = "Module not found." });

            return Ok(module);
        }

        // GET: api/Module/GetParentModules
        [HttpGet("GetParentModules")]
        public async Task<IActionResult> GetParentModules()
        {
            var modules = await _moduleService.GetParentModulesAsync();

            return Ok(modules);
        }

        // POST: api/Module/Create
        [HttpPost("Create")]
        public async Task<IActionResult> Create([FromBody] Support module)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (string.IsNullOrWhiteSpace(module.SupportName))
                return BadRequest(new { message = "Module name is required." });

            var result = await _moduleService.CreateAsync(module);

            return Ok(new
            {
                message = "Module created successfully.",
                data = result
            });
        }

        // PUT: api/Module/Update/1
        [HttpPut("Update/{id}")]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] Support module)
        {
            if (id != module.SupportId)
                return BadRequest(new { message = "Module ID mismatch." });

            if (string.IsNullOrWhiteSpace(module.SupportName))
                return BadRequest(new { message = "Module name is required." });

            var result = await _moduleService.UpdateAsync(module);

            if (!result)
                return NotFound(new { message = "Module not found." });

            return Ok(new { message = "Module updated successfully." });
        }

        // PUT: api/Module/UpdateStatus/1
        [HttpPut("UpdateStatus/{id}")]
        public async Task<IActionResult> UpdateStatus(
            int id,
            [FromBody] bool isActive)
        {
            var module = await _moduleService.GetByIdAsync(id);

            if (module == null)
                return NotFound(new { message = "Module not found." });

            module.IsActive = isActive;

            var result = await _moduleService.UpdateAsync(module);

            if (!result)
                return NotFound(new { message = "Module not found." });

            return Ok(new { message = "Module status updated successfully." });
        }

        // DELETE: api/Module/Delete/1
        [HttpDelete("Delete/{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _moduleService.DeleteAsync(id);

            if (!result)
                return NotFound(new { message = "Module not found." });

            return Ok(new { message = "Module deactivated successfully." });
        }
    }
}

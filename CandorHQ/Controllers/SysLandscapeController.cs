
using CandorHQ.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SysLandscapeController : ControllerBase
    {
        private readonly CandorHqDbContext _context;

        public SysLandscapeController(CandorHqDbContext context)
        {
            _context = context;
        }

        // GET: api/SysLandscape
        // Optional filters:
        // ?supportId=1&categoryId=2&classificationId=3
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] int? supportId,
            [FromQuery] int? categoryId,
            [FromQuery] int? classificationId)
        {
            var query = _context.SysLandscapes
                .AsNoTracking()
                .Where(x => x.IsActive);

            if (supportId.HasValue)
                query = query.Where(x => x.SupportId == supportId.Value);

            if (categoryId.HasValue)
                query = query.Where(x => x.CategoryId == categoryId.Value);

            if (classificationId.HasValue)
                query = query.Where(x => x.ClassificationId == classificationId.Value);

            var result = await query
                .OrderBy(x => x.SysLandscape1)
                .Select(x => new
                {
                    sysLandscapeId = x.SysLandscapeId,
                    sysLandscapeName = x.SysLandscape1,
                    supportId = x.SupportId,
                    categoryId = x.CategoryId,
                    classificationId = x.ClassificationId
                })
                .ToListAsync();

            return Ok(result);
        }

        // GET: api/SysLandscape/1
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _context.SysLandscapes
                .AsNoTracking()
                .Where(x => x.SysLandscapeId == id && x.IsActive)
                .Select(x => new
                {
                    sysLandscapeId = x.SysLandscapeId,
                    sysLandscapeName = x.SysLandscape1,
                    supportId = x.SupportId,
                    categoryId = x.CategoryId,
                    classificationId = x.ClassificationId
                })
                .FirstOrDefaultAsync();

            if (result == null)
                return NotFound(new
                {
                    message = "System Landscape not found."
                });

            return Ok(result);
        }
    }
}

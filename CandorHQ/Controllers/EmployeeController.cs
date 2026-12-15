
using CandorHQ.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CandorHQ.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmployeeController : ControllerBase
    {
        private readonly CandorHqDbContext _context;

        public EmployeeController(CandorHqDbContext context)
        {
            _context = context;
        }

        // GET: api/Employee
        [HttpGet]
        public async Task<IActionResult> GetAllEmployees()
        {
            var employees = await _context.Employees
                .AsNoTracking()
                .Where(e => e.Active)
                .OrderBy(e => e.FirstName)
                .Select(e => new
                {
                    employeeId = e.EmployeeId,
                    employeeNo = e.EmployeeNo,
                    firstName = e.FirstName,
                    middleName = e.MiddleName,
                    lastName = e.LastName,
                    fullName = (
                        e.FirstName + " " +
                        (e.MiddleName ?? "") + " " +
                        (e.LastName ?? "")
                    ).Trim()
                })
                .ToListAsync();

            return Ok(employees);
        }

        // GET: api/Employee/1
        [HttpGet("{id}")]
        public async Task<IActionResult> GetEmployeeById(int id)
        {
            var employee = await _context.Employees
                .AsNoTracking()
                .Where(e => e.EmployeeId == id && e.Active)
                .Select(e => new
                {
                    employeeId = e.EmployeeId,
                    employeeNo = e.EmployeeNo,
                    firstName = e.FirstName,
                    middleName = e.MiddleName,
                    lastName = e.LastName,
                    fullName = (
                        e.FirstName + " " +
                        (e.MiddleName ?? "") + " " +
                        (e.LastName ?? "")
                    ).Trim()
                })
                .FirstOrDefaultAsync();

            if (employee == null)
            {
                return NotFound(new
                {
                    message = "Employee not found."
                });
            }

            return Ok(employee);
        }
    }
}

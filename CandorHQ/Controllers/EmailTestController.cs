
using CandorHQ.Services;
using Microsoft.AspNetCore.Mvc;

namespace CandorHQ.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EmailTestController : ControllerBase
    {
        private readonly EmailService _emailService;
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<EmailTestController> _logger;

        public EmailTestController(
            EmailService emailService,
            IWebHostEnvironment environment,
            ILogger<EmailTestController> logger)
        {
            _emailService = emailService;
            _environment = environment;
            _logger = logger;
        }

        [HttpPost("send")]
        public async Task<IActionResult> SendTestEmail(
            [FromBody] EmailTestRequest request)
        {
            if (!_environment.IsDevelopment())
                return NotFound();

            if (request == null ||
                string.IsNullOrWhiteSpace(request.ToEmail))
            {
                return BadRequest("Recipient email is required.");
            }

            try
            {
                await _emailService.SendEmailAsync(
                    request.ToEmail,
                    "CandorHQ SMTP Test",
                    "SMTP email configuration is working successfully.");

                return Ok(new
                {
                    message = "Test email sent successfully."
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "SMTP test email failed for recipient {Recipient}",
                    request.ToEmail);

                return StatusCode(500, new
                {
                    message = "Email sending failed.",
                    error = ex.ToString()
                });
            }
        }
    }

    public class EmailTestRequest
    {
        public string ToEmail { get; set; } = string.Empty;
    }
}

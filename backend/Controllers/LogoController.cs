using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LogoController : ControllerBase
{
    private readonly string _logoPath;

    public LogoController(IWebHostEnvironment env)
    {
        _logoPath = Path.Combine(env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot"), "logo.png");
    }

    [HttpGet]
    public IActionResult Get()
    {
        if (!System.IO.File.Exists(_logoPath))
            return NotFound();
        return PhysicalFile(_logoPath, "image/png");
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Upload(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "กรุณาเลือกไฟล์รูปภาพ" });
        var dir = Path.GetDirectoryName(_logoPath);
        if (!Directory.Exists(dir)) Directory.CreateDirectory(dir!);
        await using var stream = new FileStream(_logoPath, FileMode.Create);
        await file.CopyToAsync(stream);
        return Ok(new { message = "อัปโหลดโลโก้สำเร็จ" });
    }

    [HttpDelete]
    [Authorize(Roles = "admin")]
    public IActionResult Delete()
    {
        if (System.IO.File.Exists(_logoPath))
            System.IO.File.Delete(_logoPath);
        return Ok(new { message = "ลบโลโก้สำเร็จ" });
    }
}

using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        try
        {
            var result = await _authService.Register(dto);
            if (result == null)
                return BadRequest(new { message = "ชื่อผู้ใช้นี้มีอยู่แล้ว" });
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("admin-create")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AdminCreate(RegisterDto dto)
    {
        try
        {
            var result = await _authService.Register(dto);
            if (result == null)
                return BadRequest(new { message = "ชื่อผู้ใช้นี้มีอยู่แล้ว" });
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("admin-create-employee-user")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> AdminCreateEmployeeUser(CreateEmployeeUserDto dto)
    {
        var result = await _authService.CreateEmployeeUser(dto);
        if (result == null)
            return BadRequest(new { message = "ไม่สามารถสร้างพนักงานและผู้ใช้ได้" });
        return Ok(result);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var result = await _authService.Login(dto);
        if (result == null)
            return Unauthorized(new { message = "Invalid username or password" });
        return Ok(result);
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetMe()
    {
        var userId = GetUserId();
        var user = await _authService.GetUserById(userId);
        if (user == null) return NotFound();
        return Ok(user);
    }

    [HttpGet("users")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _authService.GetAllUsers();
        return Ok(users);
    }

    [HttpGet("unlinked-employees")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetUnlinkedEmployees()
    {
        var employees = await _authService.GetUnlinkedEmployees();
        return Ok(employees);
    }

    [HttpGet("unlinked-users")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> GetUnlinkedUsers()
    {
        var users = await _authService.GetUnlinkedUsers();
        return Ok(users);
    }

    [HttpPost("link")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> LinkEmployee(LinkDto dto)
    {
        var ok = await _authService.LinkEmployee(dto.UserId, dto.EmployeeId);
        if (!ok) return BadRequest(new { message = "Invalid user or employee" });
        return Ok(new { message = "Linked successfully" });
    }

    [HttpPost("unlink")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UnlinkEmployee(UnlinkDto dto)
    {
        var ok = await _authService.UnlinkEmployee(dto.UserId);
        if (!ok) return BadRequest(new { message = "Invalid user" });
        return Ok(new { message = "Unlinked successfully" });
    }

    [HttpPost("line-link")]
    [Authorize]
    public async Task<IActionResult> LinkLine([FromBody] LineLinkDto dto)
    {
        var userId = GetUserId();
        var ok = await _authService.LinkLine(userId, dto.LineUserId);
        if (!ok) return BadRequest(new { message = "ไม่สามารถเชื่อมต่อ LINE ได้" });
        return Ok(new { message = "เชื่อมต่อ LINE สำเร็จ", lineUserId = dto.LineUserId });
    }

    [HttpDelete("line-link")]
    [Authorize]
    public async Task<IActionResult> UnlinkLine()
    {
        var userId = GetUserId();
        var ok = await _authService.UnlinkLine(userId);
        if (!ok) return BadRequest(new { message = "ไม่สามารถยกเลิกการเชื่อมต่อ LINE ได้" });
        return Ok(new { message = "ยกเลิกการเชื่อมต่อ LINE สำเร็จ" });
    }

    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return claim != null ? int.Parse(claim.Value) : 0;
    }
}

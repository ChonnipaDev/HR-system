using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using backend.Services;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ResignationsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LineNotificationService _line;

    public ResignationsController(AppDbContext db, LineNotificationService line)
    {
        _db = db;
        _line = line;
    }

    private int GetUserId()
    {
        var claim = User.FindFirst(ClaimTypes.NameIdentifier);
        return claim != null ? int.Parse(claim.Value) : 0;
    }

    private int GetEmployeeId()
    {
        var claim = User.FindFirst("EmployeeId");
        return claim != null ? int.Parse(claim.Value) : 0;
    }

    private string GetUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value ?? "";
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var role = GetUserRole();
        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId == 0) return Ok(new List<Resignation>());
            var resignations = await _db.Resignations
                .Where(r => r.EmployeeId == empId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
            return Ok(resignations);
        }

        var all = await _db.Resignations
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
        return Ok(all);
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMy()
    {
        var empId = GetEmployeeId();
        if (empId == 0) return Ok(new List<Resignation>());
        var resignations = await _db.Resignations
            .Where(r => r.EmployeeId == empId)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();
        return Ok(resignations);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var resignation = await _db.Resignations.FindAsync(id);
        if (resignation == null) return NotFound();
        return Ok(resignation);
    }

    [HttpPost]
    public async Task<IActionResult> Create(Resignation resignation)
    {
        var role = GetUserRole();
        var empId = GetEmployeeId();

        if (role == "employee")
        {
            if (empId == 0)
                return BadRequest(new { message = "บัญชีผู้ใช้ของคุณไม่ได้เชื่อมต่อกับพนักงาน กรุณาติดต่อ HR" });
            resignation.EmployeeId = empId;

            var employee = await _db.Employees.FindAsync(empId);
            if (employee != null)
            {
                resignation.EmployeeName = $"{employee.FirstName} {employee.LastName}";
                resignation.Position = employee.Position;
            }
        }

        resignation.Status = "pending";
        resignation.CreatedAt = DateTime.UtcNow;
        _db.Resignations.Add(resignation);
        await _db.SaveChangesAsync();

        // LINE notification to employee
        var user = await _db.Users.FirstOrDefaultAsync(u => u.EmployeeId == empId);
        if (user?.LineUserId != null)
            await _line.NotifyResignationCreated(resignation, user.LineUserId);

        // LINE notification to HR and admin
        var hrUsers = await _db.Users.Where(u => (u.Role == "hr" || u.Role == "admin") && u.LineUserId != null).ToListAsync();
        foreach (var hr in hrUsers)
        {
            await _line.NotifyResignationCreatedForHr(resignation, hr.LineUserId);
        }

        return Ok(resignation);
    }
}

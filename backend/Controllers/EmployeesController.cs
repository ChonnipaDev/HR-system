using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeesController : ControllerBase
{
    private readonly AppDbContext _db;

    public EmployeesController(AppDbContext db)
    {
        _db = db;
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

    [HttpGet("next-code")]
    public async Task<IActionResult> GetNextCode()
    {
        var lastCode = await _db.Employees
            .OrderByDescending(e => e.EmployeeCode)
            .Select(e => e.EmployeeCode)
            .FirstOrDefaultAsync();

        if (string.IsNullOrEmpty(lastCode))
            return Ok(new { nextCode = "EMP-001" });

        var parts = lastCode.Split('-');
        if (parts.Length == 2 && int.TryParse(parts[1], out var num))
            return Ok(new { nextCode = $"EMP-{num + 1:D3}" });

        return Ok(new { nextCode = "EMP-001" });
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string name)
    {
        var role = GetUserRole();

        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId == 0) return Ok(new List<Employee>());
            var employee = await _db.Employees.FindAsync(empId);
            return Ok(employee != null ? new List<Employee> { employee } : new List<Employee>());
        }

        var all = await _db.Employees.ToListAsync();
        var employees = all
            .Where(e => e.FirstName.Contains(name, StringComparison.InvariantCultureIgnoreCase)
                     || e.LastName.Contains(name, StringComparison.InvariantCultureIgnoreCase))
            .ToList();
        return Ok(employees);
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var empId = GetEmployeeId();
        if (empId == 0) return NotFound();
        var employee = await _db.Employees.FindAsync(empId);
        if (employee == null) return NotFound();
        return Ok(employee);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var role = GetUserRole();
        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId == 0) return Ok(new List<Employee>());
            var employee = await _db.Employees.FindAsync(empId);
            return Ok(employee != null ? new List<Employee> { employee } : new List<Employee>());
        }

        var employees = await _db.Employees.OrderByDescending(e => e.CreatedAt).ToListAsync();
        return Ok(employees);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var role = GetUserRole();
        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId != id) return Forbid();
        }

        var employee = await _db.Employees.FindAsync(id);
        if (employee == null) return NotFound();
        return Ok(employee);
    }

    [HttpPost]
    public async Task<IActionResult> Create(Employee employee)
    {
        employee.CreatedAt = DateTime.UtcNow;
        _db.Employees.Add(employee);
        await _db.SaveChangesAsync();
        return Ok(employee);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Employee updated)
    {
        var role = GetUserRole();
        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId != id) return Forbid();
        }

        var employee = await _db.Employees.FindAsync(id);
        if (employee == null) return NotFound();

        employee.EmployeeCode = updated.EmployeeCode;
        employee.FirstName = updated.FirstName;
        employee.LastName = updated.LastName;
        employee.Phone = updated.Phone;
        employee.Address = updated.Address;
        employee.Position = updated.Position;

        await _db.SaveChangesAsync();
        return Ok(employee);
    }
}

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "admin,hr,supervisor,approver")]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _db;

    public DashboardController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var now = DateTime.UtcNow;
        var weekStart = now.AddDays(-7);
        var monthStart = now.AddMonths(-1);
        var yearStart = now.AddYears(-1);

        var allLeaves = await _db.LeaveRequests.ToListAsync();
        var allResigns = await _db.Resignations.ToListAsync();

        var weekLeaves = allLeaves.Where(l => l.CreatedAt >= weekStart).ToList();
        var monthLeaves = allLeaves.Where(l => l.CreatedAt >= monthStart).ToList();
        var yearLeaves = allLeaves.Where(l => l.CreatedAt >= yearStart).ToList();

        var weekResigns = allResigns.Where(r => r.CreatedAt >= weekStart).ToList();
        var monthResigns = allResigns.Where(r => r.CreatedAt >= monthStart).ToList();
        var yearResigns = allResigns.Where(r => r.CreatedAt >= yearStart).ToList();

        return Ok(new
        {
            week = BuildPeriod(weekLeaves, weekResigns),
            month = BuildPeriod(monthLeaves, monthResigns),
            year = BuildPeriod(yearLeaves, yearResigns),
        });
    }

    private static object BuildPeriod(List<Models.LeaveRequest> leaves, List<Models.Resignation> resigns)
    {
        return new
        {
            leaves = new
            {
                total = leaves.Count,
                byType = leaves.GroupBy(l => l.LeaveType).ToDictionary(g => g.Key, g => g.Count()),
                byStatus = leaves.GroupBy(l => l.Status).ToDictionary(g => g.Key, g => g.Count()),
            },
            resignations = new
            {
                total = resigns.Count,
                byStatus = resigns.GroupBy(r => r.Status).ToDictionary(g => g.Key, g => g.Count()),
            },
        };
    }
}

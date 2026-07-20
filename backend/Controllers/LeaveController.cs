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
public class LeaveController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly LineNotificationService _line;

    public LeaveController(AppDbContext db, LineNotificationService line)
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

    private async Task CreateNotification(int userId, string message, string link, int? leaveRequestId)
    {
        _db.Notifications.Add(new Notification
        {
            UserId = userId,
            Message = message,
            Link = link,
            LeaveRequestId = leaveRequestId
        });
        await _db.SaveChangesAsync();
    }

    private async Task NotifyRole(string role, string message, string link, int? leaveRequestId)
    {
        var userIds = await _db.Users.Where(u => u.Role == role).Select(u => u.Id).ToListAsync();
        foreach (var uid in userIds)
        {
            _db.Notifications.Add(new Notification
            {
                UserId = uid,
                Message = message,
                Link = link,
                LeaveRequestId = leaveRequestId
            });
        }
        await _db.SaveChangesAsync();
    }

    private async Task NotifyLineRole(string role, string message, int? leaveRequestId)
    {
        var users = await _db.Users.Where(u => u.Role == role && u.LineUserId != null).ToListAsync();
        foreach (var user in users)
        {
            await _line.SendToUser(user.LineUserId!, message);
        }
    }

    private async Task NotifyLineRole(string role, LeaveRequest leave, bool isHr)
    {
        var users = await _db.Users.Where(u => u.Role == role && u.LineUserId != null).ToListAsync();
        foreach (var user in users)
        {
            await _line.NotifyLeaveCreatedForHr(leave, user.LineUserId);
        }
    }

    private async Task NotifyLineRoleLeave(string role, LeaveRequest leave)
    {
        var users = await _db.Users.Where(u => u.Role == role && u.LineUserId != null).ToListAsync();
        foreach (var user in users)
        {
            if (role == "supervisor")
                await _line.NotifyLeaveForSupervisor(leave, user.LineUserId);
            else if (role == "approver")
                await _line.NotifyLeaveForApprover(leave, user.LineUserId);
        }
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status)
    {
        var role = GetUserRole();
        var query = _db.LeaveRequests.AsQueryable();

        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId == 0) return Ok(new List<LeaveRequest>());
            var employee = await _db.Employees.FindAsync(empId);
            if (employee == null) return Ok(new List<LeaveRequest>());
            var empName = $"{employee.FirstName} {employee.LastName}";
            query = query.Where(l => l.EmployeeName == empName);
        }

        if (!string.IsNullOrEmpty(status))
            query = query.Where(l => l.Status == status);

        var leaves = await query.OrderByDescending(l => l.CreatedAt).ToListAsync();
        return Ok(leaves);
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMy()
    {
        var empId = GetEmployeeId();
        if (empId == 0) return Ok(new List<LeaveRequest>());
        var employee = await _db.Employees.FindAsync(empId);
        if (employee == null) return Ok(new List<LeaveRequest>());
        var empName = $"{employee.FirstName} {employee.LastName}";
        var leaves = await _db.LeaveRequests
            .Where(l => l.EmployeeName == empName)
            .OrderByDescending(l => l.CreatedAt)
            .ToListAsync();
        return Ok(leaves);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var leave = await _db.LeaveRequests.FindAsync(id);
        if (leave == null) return NotFound();
        return Ok(leave);
    }

    [HttpGet("employee-stats")]
    public async Task<IActionResult> GetEmployeeStats([FromQuery] string employeeName)
    {
        var approved = await _db.LeaveRequests
            .Where(l => l.EmployeeName == employeeName && l.Status == "approved")
            .OrderByDescending(l => l.EndDate)
            .ToListAsync();

        var lastLeave = approved.FirstOrDefault();

        var stats = new
        {
            sickLeaveUsed = approved.Where(l => l.LeaveType == "ลาป่วย").Sum(l => l.TotalDays),
            personalLeaveUsed = approved.Where(l => l.LeaveType == "ลากิจส่วนตัว").Sum(l => l.TotalDays),
            maternityLeaveUsed = approved.Where(l => l.LeaveType == "ลาคลอดบุตร").Sum(l => l.TotalDays),
            lastLeave = lastLeave == null ? null : new
            {
                lastLeave.LeaveType,
                lastLeave.StartDate,
                lastLeave.EndDate,
                lastLeave.TotalDays
            }
        };

        return Ok(stats);
    }

    [HttpPost]
    public async Task<IActionResult> Create(LeaveRequest leave)
    {
        var role = GetUserRole();

        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId == 0)
                return BadRequest(new { message = "บัญชีผู้ใช้ของคุณไม่ได้เชื่อมต่อกับพนักงาน กรุณาติดต่อ HR" });

            var employee = await _db.Employees.FindAsync(empId);
            if (employee != null)
            {
                var empName = $"{employee.FirstName} {employee.LastName}";
                if (leave.EmployeeName != empName)
                    return BadRequest(new { message = "คุณสามารถสร้างใบลาในชื่อตนเองเท่านั้น" });
            }
        }

        leave.Status = "pending";
        leave.CreatedByUserId = GetUserId();
        leave.CreatedAt = DateTime.UtcNow;
        leave.UpdatedAt = DateTime.UtcNow;
        _db.LeaveRequests.Add(leave);
        await _db.SaveChangesAsync();

        await NotifyRole("hr", $"📄 ใบลาใหม่จาก {leave.EmployeeName}", "/leave/hr", leave.Id);
        await NotifyRole("admin", $"📄 ใบลาใหม่จาก {leave.EmployeeName}", "/leave/hr", leave.Id);

        // LINE notification to employee
        var creator = await _db.Users.FindAsync(leave.CreatedByUserId);
        if (creator?.LineUserId != null)
            await _line.NotifyLeaveCreated(leave, creator.LineUserId);

        // LINE notification to HR and admin
        await NotifyLineRole("hr", leave, isHr: true);
        await NotifyLineRole("admin", leave, isHr: true);

        return Ok(leave);
    }

    [HttpPut("{id}/employee-section")]
    public async Task<IActionResult> UpdateEmployeeSection(int id, LeaveRequest updated)
    {
        var leave = await _db.LeaveRequests.FindAsync(id);
        if (leave == null) return NotFound();

        var role = GetUserRole();
        if (role == "employee")
        {
            var empId = GetEmployeeId();
            if (empId == 0)
                return BadRequest(new { message = "บัญชีผู้ใช้ของคุณไม่ได้เชื่อมต่อกับพนักงาน" });
            var employee = await _db.Employees.FindAsync(empId);
            if (employee != null)
            {
                var empName = $"{employee.FirstName} {employee.LastName}";
                if (updated.EmployeeName != empName)
                    return BadRequest(new { message = "คุณสามารถแก้ไขใบลาในชื่อตนเองเท่านั้น" });
            }
        }

        leave.WriteAt = updated.WriteAt;
        leave.WriteDate = updated.WriteDate;
        leave.Subject = updated.Subject;
        leave.Attention = updated.Attention;
        leave.EmployeeName = updated.EmployeeName;
        leave.Position = updated.Position;
        leave.LeaveType = updated.LeaveType;
        leave.Reason = updated.Reason;
        leave.StartDate = updated.StartDate;
        leave.EndDate = updated.EndDate;
        leave.TotalDays = updated.TotalDays;
        leave.PreviousLeaveType = updated.PreviousLeaveType;
        leave.PreviousStartDate = updated.PreviousStartDate;
        leave.PreviousEndDate = updated.PreviousEndDate;
        leave.PreviousTotalDays = updated.PreviousTotalDays;
        leave.ContactAddress = updated.ContactAddress;
        leave.Phone = updated.Phone;
        leave.EmployeeSignature = updated.EmployeeSignature;
        leave.EmployeePrintedName = updated.EmployeePrintedName;
        leave.UpdatedAt = DateTime.UtcNow;
        leave.CreatedByUserId ??= GetUserId();
        if (leave.Status is "draft") leave.Status = "pending";

        await _db.SaveChangesAsync();

        if (leave.Status == "pending")
        {
            await NotifyRole("hr", $"📄 ใบลาใหม่จาก {leave.EmployeeName}", "/leave/hr", leave.Id);
            await NotifyRole("admin", $"📄 ใบลาใหม่จาก {leave.EmployeeName}", "/leave/hr", leave.Id);
        }

        return Ok(leave);
    }

    [HttpPut("{id}/hr")]
    public async Task<IActionResult> UpdateHr(int id, LeaveRequest updated)
    {
        var leave = await _db.LeaveRequests.FindAsync(id);
        if (leave == null) return NotFound();

        leave.SickLeaveUsed = updated.SickLeaveUsed;
        leave.SickLeaveCurrent = updated.SickLeaveCurrent;
        leave.SickLeaveTotal = updated.SickLeaveTotal;
        leave.PersonalLeaveUsed = updated.PersonalLeaveUsed;
        leave.PersonalLeaveCurrent = updated.PersonalLeaveCurrent;
        leave.PersonalLeaveTotal = updated.PersonalLeaveTotal;
        leave.MaternityLeaveUsed = updated.MaternityLeaveUsed;
        leave.MaternityLeaveCurrent = updated.MaternityLeaveCurrent;
        leave.MaternityLeaveTotal = updated.MaternityLeaveTotal;
        leave.CheckerSignature = updated.CheckerSignature;
        leave.CheckerName = updated.CheckerName;
        leave.CheckerPosition = updated.CheckerPosition;
        leave.CheckDate = updated.CheckDate;
        leave.UpdatedAt = DateTime.UtcNow;
        if (leave.Status is "draft" or "pending") leave.Status = "checked";

        await _db.SaveChangesAsync();

        if (leave.Status == "checked")
        {
            await NotifyRole("supervisor", $"✅ HR ตรวจสอบใบลาของ {leave.EmployeeName} แล้ว", "/leave/supervisor", leave.Id);
            await NotifyRole("admin", $"✅ HR ตรวจสอบใบลาของ {leave.EmployeeName} แล้ว", "/leave/supervisor", leave.Id);

            // LINE to employee
            if (leave.CreatedByUserId.HasValue)
            {
                var creator = await _db.Users.FindAsync(leave.CreatedByUserId.Value);
                if (creator?.LineUserId != null)
                    await _line.NotifyLeaveChecked(leave, creator.LineUserId);
            }

            // LINE to supervisor
            await NotifyLineRoleLeave("supervisor", leave);
        }

        return Ok(leave);
    }

    [HttpPut("{id}/supervisor")]
    public async Task<IActionResult> UpdateSupervisor(int id, LeaveRequest updated)
    {
        var leave = await _db.LeaveRequests.FindAsync(id);
        if (leave == null) return NotFound();

        leave.SupervisorOpinion = updated.SupervisorOpinion;
        leave.SupervisorSignature = updated.SupervisorSignature;
        leave.SupervisorName = updated.SupervisorName;
        leave.SupervisorPosition = updated.SupervisorPosition;
        leave.SupervisorDate = updated.SupervisorDate;
        leave.UpdatedAt = DateTime.UtcNow;
        if (leave.Status is "draft" or "pending" or "checked") leave.Status = "reviewed";

        await _db.SaveChangesAsync();

        if (leave.Status == "reviewed")
        {
            await NotifyRole("approver", $"💬 หัวหน้าพิจารณาใบลาของ {leave.EmployeeName} แล้ว", "/leave/approve", leave.Id);
            await NotifyRole("admin", $"💬 หัวหน้าพิจารณาใบลาของ {leave.EmployeeName} แล้ว", "/leave/approve", leave.Id);

            // LINE to employee
            if (leave.CreatedByUserId.HasValue)
            {
                var creator = await _db.Users.FindAsync(leave.CreatedByUserId.Value);
                if (creator?.LineUserId != null)
                    await _line.NotifyLeaveReviewed(leave, creator.LineUserId);
            }

            // LINE to approver
            await NotifyLineRoleLeave("approver", leave);
        }

        return Ok(leave);
    }

    [HttpPut("{id}/approve")]
    public async Task<IActionResult> UpdateApproval(int id, LeaveRequest updated)
    {
        var leave = await _db.LeaveRequests.FindAsync(id);
        if (leave == null) return NotFound();

        leave.ApprovalNotes = updated.ApprovalNotes;
        leave.ApproverSignature = updated.ApproverSignature;
        leave.ApproverName = updated.ApproverName;
        leave.ApproverPosition = updated.ApproverPosition;
        leave.ApprovalDate = updated.ApprovalDate;
        leave.Status = updated.Status == "approved" ? "approved" : "denied";
        leave.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        var previewLink = $"/leave/{leave.Id}/preview";
        if (leave.Status == "approved")
        {
            await NotifyRole("employee", $"✅ ใบลาของคุณ {leave.EmployeeName} ได้รับอนุมัติแล้ว", previewLink, leave.Id);
            await NotifyRole("admin", $"✅ ใบลาของ {leave.EmployeeName} ได้รับอนุมัติแล้ว", "/leave/approve", leave.Id);
            if (leave.CreatedByUserId.HasValue)
                await CreateNotification(leave.CreatedByUserId.Value, $"✅ ใบลาของคุณได้รับอนุมัติแล้ว", previewLink, leave.Id);

            // LINE to employee
            if (leave.CreatedByUserId.HasValue)
            {
                var creator = await _db.Users.FindAsync(leave.CreatedByUserId.Value);
                if (creator?.LineUserId != null)
                    await _line.NotifyLeaveApproved(leave, creator.LineUserId);
            }
        }
        else
        {
            await NotifyRole("employee", $"❌ ใบลาของคุณ {leave.EmployeeName} ไม่อนุมัติ", previewLink, leave.Id);
            await NotifyRole("admin", $"❌ ใบลาของ {leave.EmployeeName} ไม่อนุมัติ", "/leave/approve", leave.Id);
            if (leave.CreatedByUserId.HasValue)
                await CreateNotification(leave.CreatedByUserId.Value, $"❌ ใบลาของคุณไม่อนุมัติ", previewLink, leave.Id);

            // LINE to employee
            if (leave.CreatedByUserId.HasValue)
            {
                var creator = await _db.Users.FindAsync(leave.CreatedByUserId.Value);
                if (creator?.LineUserId != null)
                    await _line.NotifyLeaveDenied(leave, creator.LineUserId);
            }
        }

        return Ok(leave);
    }
}

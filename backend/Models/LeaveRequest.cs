namespace backend.Models;

public class LeaveRequest
{
    public int Id { get; set; }

    // Section 1: Employee Info
    public string WriteAt { get; set; } = "";
    public DateTime WriteDate { get; set; }
    public string Subject { get; set; } = "";
    public string Attention { get; set; } = "";
    public string EmployeeName { get; set; } = "";
    public string Position { get; set; } = "";
    public string LeaveType { get; set; } = "";
    public int? CreatedByUserId { get; set; }
    public string Reason { get; set; } = "";
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int TotalDays { get; set; }

    // Previous leave
    public string? PreviousLeaveType { get; set; }
    public DateTime? PreviousStartDate { get; set; }
    public DateTime? PreviousEndDate { get; set; }
    public int? PreviousTotalDays { get; set; }

    // Contact
    public string ContactAddress { get; set; } = "";
    public string Phone { get; set; } = "";
    public string? EmployeeSignature { get; set; }
    public string EmployeePrintedName { get; set; } = "";

    // Section 2: HR Checker
    public int SickLeaveUsed { get; set; }
    public int SickLeaveCurrent { get; set; }
    public int SickLeaveTotal { get; set; }
    public int PersonalLeaveUsed { get; set; }
    public int PersonalLeaveCurrent { get; set; }
    public int PersonalLeaveTotal { get; set; }
    public int MaternityLeaveUsed { get; set; }
    public int MaternityLeaveCurrent { get; set; }
    public int MaternityLeaveTotal { get; set; }
    public string? CheckerSignature { get; set; }
    public string CheckerName { get; set; } = "";
    public string CheckerPosition { get; set; } = "";
    public DateTime? CheckDate { get; set; }

    // Section 3: Supervisor
    public string? SupervisorOpinion { get; set; }
    public string? SupervisorSignature { get; set; }
    public string SupervisorName { get; set; } = "";
    public string SupervisorPosition { get; set; } = "";
    public DateTime? SupervisorDate { get; set; }

    // Section 4: Approver
    public string? ApprovalNotes { get; set; }
    public string? ApproverSignature { get; set; }
    public string ApproverName { get; set; } = "";
    public string ApproverPosition { get; set; } = "";
    public DateTime? ApprovalDate { get; set; }

    // Status: draft, pending, checked, reviewed, approved, denied
    public string Status { get; set; } = "draft";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

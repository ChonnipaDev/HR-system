namespace backend.Models;

public class JobApplication
{
    public int Id { get; set; }
    public int? EmployeeId { get; set; }
    public string FirstName { get; set; } = "";
    public string LastName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Address { get; set; } = "";
    public string PositionApplied { get; set; } = "";
    public string Education { get; set; } = "";
    public string Experience { get; set; } = "";
    public string Status { get; set; } = "pending";
    public DateTime AppliedDate { get; set; } = DateTime.UtcNow;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

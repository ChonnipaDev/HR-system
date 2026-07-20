namespace backend.Models;

public class Resignation
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = "";
    public string Title { get; set; } = "";
    public string EmployeeCode { get; set; } = "";
    public string Position { get; set; } = "";
    public string Department { get; set; } = "";
    public DateTime? StartWorkDate { get; set; }
    public string WriteAt { get; set; } = "";
    public DateTime ResignationDate { get; set; }
    public DateTime LastWorkingDate { get; set; }
    public string Reason { get; set; } = "";
    public string Status { get; set; } = "pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

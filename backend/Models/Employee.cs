namespace backend.Models;

public class Employee
{
    public int Id { get; set; }
    public string EmployeeCode { get; set; } = "";
    public string FirstName { get; set; } = "";
    public string LastName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Address { get; set; } = "";
    public string Position { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

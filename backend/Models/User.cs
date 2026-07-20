namespace backend.Models;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = "hr";
    public int? EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    public string? LineUserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using backend.Data;
using backend.DTOs;
using backend.Models;

namespace backend.Services;

public class AuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthService(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    public async Task<AuthResponseDto?> Register(RegisterDto dto)
    {
        if (await _db.Users.AnyAsync(u => u.Username == dto.Username))
            return null;

        int? employeeId = dto.EmployeeId > 0 ? dto.EmployeeId : null;

        // If EmployeeCode provided, look up and link
        if (!string.IsNullOrWhiteSpace(dto.EmployeeCode))
        {
            var employee = await _db.Employees
                .FirstOrDefaultAsync(e => e.EmployeeCode == dto.EmployeeCode);
            if (employee == null)
                throw new InvalidOperationException("ไม่พบรหัสพนักงานนี้ในระบบ");
            if (await _db.Users.AnyAsync(u => u.EmployeeId == employee.Id))
                throw new InvalidOperationException("รหัสพนักงานนี้ถูกใช้งานแล้ว");

            employeeId = employee.Id;
        }

        var user = new User
        {
            Username = dto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role,
            EmployeeId = employeeId
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return GenerateToken(user);
    }

    public async Task<AuthResponseDto?> Login(LoginDto dto)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Username == dto.Username);
        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            return null;

        return GenerateToken(user);
    }

    public async Task<object?> CreateEmployeeUser(CreateEmployeeUserDto dto)
    {
        if (await _db.Users.AnyAsync(u => u.Username == dto.Username))
            return null;

        if (await _db.Employees.AnyAsync(e => e.EmployeeCode == dto.EmployeeCode))
            return null;

        var employee = new Employee
        {
            EmployeeCode = dto.EmployeeCode,
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Phone = dto.Phone,
            Address = dto.Address,
            Position = dto.Position,
        };

        _db.Employees.Add(employee);
        await _db.SaveChangesAsync();

        var user = new User
        {
            Username = dto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role,
            EmployeeId = employee.Id
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return new
        {
            message = "สร้างพนักงานและผู้ใช้สำเร็จ",
            employeeId = employee.Id,
            userId = user.Id,
            username = user.Username,
            role = user.Role,
            employeeCode = employee.EmployeeCode,
            employeeName = $"{employee.FirstName} {employee.LastName}"
        };
    }

    public async Task<UserDto?> GetUserById(int userId)
    {
        var user = await _db.Users
            .Include(u => u.Employee)
            .FirstOrDefaultAsync(u => u.Id == userId);
        if (user == null) return null;
        return MapUser(user);
    }

    public async Task<bool> LinkEmployee(int userId, int employeeId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return false;
        var emp = await _db.Employees.FindAsync(employeeId);
        if (emp == null) return false;
        user.EmployeeId = employeeId;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> UnlinkEmployee(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return false;
        user.EmployeeId = null;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<List<UserDto>> GetAllUsers()
    {
        var users = await _db.Users.Include(u => u.Employee).ToListAsync();
        return users.Select(MapUser).ToList();
    }

    public async Task<List<Employee>> GetUnlinkedEmployees()
    {
        var linkedIds = await _db.Users.Where(u => u.EmployeeId != null).Select(u => u.EmployeeId!.Value).ToListAsync();
        return await _db.Employees.Where(e => !linkedIds.Contains(e.Id)).ToListAsync();
    }

    public async Task<List<UserDto>> GetUnlinkedUsers()
    {
        var users = await _db.Users.Where(u => u.EmployeeId == null).Include(u => u.Employee).ToListAsync();
        return users.Select(MapUser).ToList();
    }

    private AuthResponseDto GenerateToken(User user)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("EmployeeId", (user.EmployeeId ?? 0).ToString()),
            new Claim("LineUserId", user.LineUserId ?? "")
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds
        );

        return new AuthResponseDto
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            Username = user.Username,
            Role = user.Role,
            EmployeeId = user.EmployeeId,
            LineUserId = user.LineUserId
        };
    }

    private static UserDto MapUser(User user) => new()
    {
        Id = user.Id,
        Username = user.Username,
        Role = user.Role,
        EmployeeId = user.EmployeeId,
        LineUserId = user.LineUserId,
        Employee = user.Employee == null ? null : new EmployeeDto
        {
            Id = user.Employee.Id,
            EmployeeCode = user.Employee.EmployeeCode,
            FirstName = user.Employee.FirstName,
            LastName = user.Employee.LastName,
            Phone = user.Employee.Phone,
            Address = user.Employee.Address,
            Position = user.Employee.Position
        }
    };

    public async Task<bool> LinkLine(int userId, string lineUserId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return false;
        user.LineUserId = lineUserId;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> UnlinkLine(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return false;
        user.LineUserId = null;
        await _db.SaveChangesAsync();
        return true;
    }
}

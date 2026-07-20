using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using backend.Data;
using backend.Models;
using backend.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<AuthService>();
builder.Services.AddHttpClient<LineNotificationService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();

    db.Database.CloseConnection();

    if (!db.Employees.Any())
    {
        db.Employees.AddRange(
            new Employee { EmployeeCode = "EMP-001", FirstName = "สมชาย", LastName = "ใจดี", Phone = "0812345678", Address = "กรุงเทพฯ", Position = "พนักงานบัญชี" },
            new Employee { EmployeeCode = "EMP-002", FirstName = "วิภา", LastName = "รักดี", Phone = "0823456789", Address = "นนทบุรี", Position = "พนักงานขาย" },
            new Employee { EmployeeCode = "EMP-003", FirstName = "อนุชา", LastName = "มีสุข", Phone = "0834567890", Address = "ปทุมธานี", Position = "พนักงานไอที" },
            new Employee { EmployeeCode = "EMP-004", FirstName = "นภาพร", LastName = "ศรีไพโรจน์", Phone = "0845678901", Address = "สมุทรปราการ", Position = "พนักงานธุรการ" }
        );
        db.SaveChanges();
    }

    if (!db.Users.Any())
    {
        var empSomchai = db.Employees.First(e => e.EmployeeCode == "EMP-001");
        var empVipa = db.Employees.First(e => e.EmployeeCode == "EMP-002");
        var empAnucha = db.Employees.First(e => e.EmployeeCode == "EMP-003");

        db.Users.AddRange(
            new User { Username = "admin", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "admin", EmployeeId = null },
            new User { Username = "employee1", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "employee", EmployeeId = empSomchai.Id },
            new User { Username = "hr1", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "hr", EmployeeId = empVipa.Id },
            new User { Username = "supervisor1", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "supervisor", EmployeeId = empAnucha.Id },
            new User { Username = "approver1", PasswordHash = BCrypt.Net.BCrypt.HashPassword("1234"), Role = "approver", EmployeeId = null }
        );
        db.SaveChanges();
    }
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.MapGet("/api/health", () => Results.Ok(new { status = "ok", time = DateTime.UtcNow }));

app.UseCors(x => x.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

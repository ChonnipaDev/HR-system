namespace backend.DTOs;

public class RegisterDto
{
    public string Username { get; set; } = "";
    public string Password { get; set; } = "";
    public string Role { get; set; } = "employee";
    public int? EmployeeId { get; set; }
    public string? EmployeeCode { get; set; }
}

public class LoginDto
{
    public string Username { get; set; } = "";
    public string Password { get; set; } = "";
}

public class AuthResponseDto
{
    public string Token { get; set; } = "";
    public string Username { get; set; } = "";
    public string Role { get; set; } = "";
    public int? EmployeeId { get; set; }
    public string? LineUserId { get; set; }
}

public class UserDto
{
    public int Id { get; set; }
    public string Username { get; set; } = "";
    public string Role { get; set; } = "";
    public int? EmployeeId { get; set; }
    public string? LineUserId { get; set; }
    public EmployeeDto? Employee { get; set; }
}

public class EmployeeDto
{
    public int Id { get; set; }
    public string EmployeeCode { get; set; } = "";
    public string FirstName { get; set; } = "";
    public string LastName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Address { get; set; } = "";
    public string Position { get; set; } = "";
}

public class LinkDto
{
    public int UserId { get; set; }
    public int EmployeeId { get; set; }
}

public class UnlinkDto
{
    public int UserId { get; set; }
}

public class LineLinkDto
{
    public string LineUserId { get; set; } = "";
}

public class CreateEmployeeUserDto
{
    // Employee fields
    public string EmployeeCode { get; set; } = "";
    public string FirstName { get; set; } = "";
    public string LastName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Address { get; set; } = "";
    public string Position { get; set; } = "";

    // User fields
    public string Username { get; set; } = "";
    public string Password { get; set; } = "";
    public string Role { get; set; } = "employee";
}

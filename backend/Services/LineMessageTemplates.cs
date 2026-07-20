using backend.Models;

namespace backend.Services;

public static class LineMessageTemplates
{
    private const string Blue = "#1a73e8";
    private const string Green = "#34a853";
    private const string Red = "#ea4335";
    private const string Orange = "#fbbc04";
    private const string Grey = "#aaaaaa";
    private const string Dark = "#1f1f1f";
    private const string Surface = "#2d2d2d";
    private const string White = "#ffffff";

    private static object LabelValue(string label, string value, string? valueColor = null) => new
    {
        type = "box",
        layout = "baseline" as string,
        margin = "md" as string,
        contents = new object[]
        {
            new { type = "text", text = label, color = Grey, size = "sm" as string, flex = 1 },
            new { type = "text", text = value, color = valueColor ?? White, size = "sm" as string, flex = 3, wrap = true }
        }
    };

    private static object Separator() => new { type = "separator", margin = "md" as string, color = Surface };

    private static object Button(string label, string uri, string color) => new
    {
        type = "button",
        style = "primary" as string,
        color,
        action = new { type = "uri" as string, label, uri }
    };

    private static object FooterBox(params object[] buttons) => new
    {
        type = "box",
        layout = "vertical",
        spacing = "sm",
        contents = buttons
    };

    // ── Employee templates ──────────────────────────────

    public static object LeaveCreatedForEmployee(LeaveRequest leave, string? baseUrl) => Bubble(new
    {
        header = Header("📄 ใบลาของคุณ", "ถูกส่งไปยัง HR แล้ว", Orange),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ตำแหน่ง", leave.Position),
            Separator(),
            LabelValue("📋 ประเภท", leave.LeaveType, Blue),
            LabelValue("📅 วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            LabelValue("📆 รวม", $"{leave.TotalDays} วัน"),
            Separator(),
            new { type = "text", text = "⏳ รอการตรวจสอบจาก HR", color = Orange, size = "sm", margin = "md" }
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าหลัก", $"{baseUrl}/dashboard", Blue))
    });

    public static object LeaveCheckedForEmployee(LeaveRequest leave, string? baseUrl) => Bubble(new
    {
        header = Header("✅ HR ตรวจสอบแล้ว", "อยู่ระหว่างพิจารณาหัวหน้า", Green),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ประเภท", leave.LeaveType, Blue),
            LabelValue("วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            Separator(),
            new { type = "text", text = "💬 รอความเห็นจากหัวหน้า", color = Orange, size = "sm", margin = "md" }
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าหลัก", $"{baseUrl}/dashboard", Green))
    });

    public static object LeaveReviewedForEmployee(LeaveRequest leave, string? baseUrl) => Bubble(new
    {
        header = Header("💬 หัวหน้าพิจารณาแล้ว", "รอการอนุมัติ", Orange),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ประเภท", leave.LeaveType, Blue),
            LabelValue("วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            Separator(),
            new { type = "text", text = "🛡️ รอผู้อนุมัติ", color = Orange, size = "sm", margin = "md" }
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าหลัก", $"{baseUrl}/dashboard", Blue))
    });

    public static object LeaveApprovedForEmployee(LeaveRequest leave, string? baseUrl) => Bubble(new
    {
        header = Header("✅ ใบลาได้รับการอนุมัติ", "อนุมัติแล้ว", Green),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ประเภท", leave.LeaveType, Blue),
            LabelValue("วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            LabelValue("รวม", $"{leave.TotalDays} วัน"),
            Separator(),
            new { type = "text", text = "✅ อนุมัติแล้ว", color = Green, size = "sm", margin = "md" }
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าหลัก", $"{baseUrl}/dashboard", Green))
    });

    public static object LeaveDeniedForEmployee(LeaveRequest leave, string? baseUrl) => Bubble(new
    {
        header = Header("❌ ใบลาไม่อนุมัติ", "ไม่อนุมัติ", Red),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ประเภท", leave.LeaveType),
            LabelValue("วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            Separator(),
            new { type = "text", text = $"หมายเหตุ: {leave.ApprovalNotes}", color = Red, size = "sm", margin = "md", wrap = true }
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าหลัก", $"{baseUrl}/dashboard", Red))
    });

    public static object ResignationCreatedForEmployee(Resignation resign, string? baseUrl) => Bubble(new
    {
        header = Header("📄 ใบลาออกของคุณ", "ส่งเรียบร้อยแล้ว", Orange),
        body = Body(
            LabelValue("ชื่อ", resign.EmployeeName),
            LabelValue("ตำแหน่ง", resign.Position),
            LabelValue("วันที่ยื่น", $"{resign.CreatedAt:dd/MM/yyyy}"),
            Separator(),
            new { type = "text", text = "⏳ รอการตรวจสอบจาก HR", color = Orange, size = "sm", margin = "md" }
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าหลัก", $"{baseUrl}/dashboard", Orange))
    });

    // ── HR templates ───────────────────────────────────

    public static object LeaveCreatedForHr(LeaveRequest leave, int leaveId, string? baseUrl) => Bubble(new
    {
        header = Header("📄 ใบลาใหม่", "จากพนักงาน", Blue),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ตำแหน่ง", leave.Position),
            LabelValue("📋 ประเภท", leave.LeaveType, Blue),
            LabelValue("📅 วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            LabelValue("📆 รวม", $"{leave.TotalDays} วัน"),
            LabelValue("เหตุผล", leave.Reason, White)
        ),
        footer = baseUrl == null ? null : FooterBox(
            Button("🔍 ดูใบลานี้", $"{baseUrl}/leave/{leaveId}/preview", Blue),
            Button("📋 รายการใบลาทั้งหมด", $"{baseUrl}/leave/hr", "#444444")
        )
    });

    public static object ResignationCreatedForHr(Resignation resign, int resignId, string? baseUrl) => Bubble(new
    {
        header = Header("📄 ใบลาออกใหม่", "จากพนักงาน", Red),
        body = Body(
            LabelValue("ชื่อ", resign.EmployeeName),
            LabelValue("ตำแหน่ง", resign.Position),
            LabelValue("แผนก", resign.Department),
            LabelValue("วันที่ลาออก", $"{resign.ResignationDate:dd/MM/yyyy}"),
            LabelValue("วันสุดท้าย", $"{resign.LastWorkingDate:dd/MM/yyyy}"),
            LabelValue("เหตุผล", resign.Reason, White)
        ),
        footer = baseUrl == null ? null : FooterBox(
            Button("🔍 ดูใบลาออกนี้", $"{baseUrl}/resign/{resignId}", Red),
            Button("📋 รายการทั้งหมด", $"{baseUrl}/resign", "#444444")
        )
    });

    // ── Supervisor / Approver templates ──────────────────

    public static object LeaveForSupervisor(LeaveRequest leave, string? baseUrl) => Bubble(new
    {
        header = Header("💬 ใบลารอการพิจารณา", "กรุณาให้ความเห็น", Orange),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ตำแหน่ง", leave.Position),
            LabelValue("📋 ประเภท", leave.LeaveType, Blue),
            LabelValue("📅 วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            LabelValue("📆 รวม", $"{leave.TotalDays} วัน"),
            LabelValue("เหตุผล", leave.Reason, White)
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าพิจารณา", $"{baseUrl}/leave/supervisor", Orange))
    });

    public static object LeaveForApprover(LeaveRequest leave, string? baseUrl) => Bubble(new
    {
        header = Header("🛡️ ใบลารออนุมัติ", "กรุณาอนุมัติหรือไม่อนุมัติ", Blue),
        body = Body(
            LabelValue("ชื่อ", leave.EmployeeName),
            LabelValue("ตำแหน่ง", leave.Position),
            LabelValue("📋 ประเภท", leave.LeaveType, Blue),
            LabelValue("📅 วันที่", $"{leave.StartDate:dd/MM/yyyy} - {leave.EndDate:dd/MM/yyyy}"),
            LabelValue("📆 รวม", $"{leave.TotalDays} วัน"),
            LabelValue("เหตุผล", leave.Reason, White)
        ),
        footer = baseUrl == null ? null : FooterBox(Button("📋 ไปยังหน้าอนุมัติ", $"{baseUrl}/leave/approve", Blue))
    });

    // ── Core bubble builder ─────────────────────────────

    private static object Bubble(object contents) => new
    {
        type = "bubble",
        size = "giga" as string,
        styles = new
        {
            header = new { backgroundColor = Dark },
            body = new { backgroundColor = "#1a1a1a" },
            footer = new { backgroundColor = Dark }
        },
        header = GetProperty(contents, "header"),
        body = GetProperty(contents, "body"),
        footer = GetProperty(contents, "footer")
    };

    private static object Header(string title, string subtitle, string titleColor) => new
    {
        type = "box",
        layout = "vertical",
        paddingAll = "16px" as string,
        backgroundColor = Dark,
        contents = new object[]
        {
            new { type = "text", text = title, weight = "bold" as string, size = "xl" as string, color = titleColor },
            new { type = "text", text = subtitle, size = "sm" as string, color = Grey, margin = "sm" as string }
        }
    };

    private static object Body(params object[] items) => new
    {
        type = "box",
        layout = "vertical",
        contents = items
    };

    private static object? GetProperty(object obj, string name)
    {
        var prop = obj.GetType().GetProperty(name);
        return prop?.GetValue(obj);
    }
}

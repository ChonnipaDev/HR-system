using System.Text;
using System.Text.Json;
using backend.Models;

namespace backend.Services;

public class LineNotificationService
{
    private readonly HttpClient _httpClient;
    private readonly string _channelAccessToken;
    private readonly string? _frontendBaseUrl;
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull
    };

    public LineNotificationService(HttpClient httpClient, IConfiguration config)
    {
        _httpClient = httpClient;
        _channelAccessToken = config["Line:ChannelAccessToken"] ?? "";
        _frontendBaseUrl = config["Line:FrontendBaseUrl"];
    }

    private async Task<bool> Send(string endpoint, object payload)
    {
        if (string.IsNullOrWhiteSpace(_channelAccessToken))
            return false;

        var request = new HttpRequestMessage(HttpMethod.Post, endpoint)
        {
            Content = new StringContent(JsonSerializer.Serialize(payload, JsonOpts), Encoding.UTF8, "application/json")
        };
        request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", _channelAccessToken);

        var response = await _httpClient.SendAsync(request);
        return response.IsSuccessStatusCode;
    }

    public async Task<bool> SendToUser(string lineUserId, string message)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return false;

        var payload = new
        {
            to = lineUserId,
            messages = new[]
            {
                new { type = "text" as string, text = message }
            }
        };

        return await Send("https://api.line.me/v2/bot/message/push", payload);
    }

    private async Task<bool> SendFlexMessage(string lineUserId, string altText, object flexContents)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return false;

        var payload = new
        {
            to = lineUserId,
            messages = new[]
            {
                new { type = "flex" as string, altText, contents = flexContents }
            }
        };

        return await Send("https://api.line.me/v2/bot/message/push", payload);
    }

    public async Task<bool> Reply(string replyToken, string message)
    {
        if (string.IsNullOrWhiteSpace(replyToken)) return false;

        var payload = new
        {
            replyToken,
            messages = new[]
            {
                new { type = "text" as string, text = message }
            }
        };

        return await Send("https://api.line.me/v2/bot/message/reply", payload);
    }

    // ── Notify methods ──────────────────────────────────

    public async Task NotifyLeaveCreated(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveCreatedForEmployee(leave, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"📄 ใบลาใหม่ - {leave.EmployeeName}", flex);
    }

    public async Task NotifyLeaveChecked(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveCheckedForEmployee(leave, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"✅ HR ตรวจสอบใบลา - {leave.EmployeeName}", flex);
    }

    public async Task NotifyLeaveReviewed(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveReviewedForEmployee(leave, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"💬 หัวหน้าพิจารณาใบลา - {leave.EmployeeName}", flex);
    }

    public async Task NotifyLeaveApproved(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveApprovedForEmployee(leave, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"✅ ใบลาอนุมัติ - {leave.EmployeeName}", flex);
    }

    public async Task NotifyLeaveDenied(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveDeniedForEmployee(leave, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"❌ ใบลาไม่อนุมัติ - {leave.EmployeeName}", flex);
    }

    public async Task NotifyResignationCreated(Resignation resignation, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.ResignationCreatedForEmployee(resignation, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"📄 ใบลาออก - {resignation.EmployeeName}", flex);
    }

    public async Task NotifyLeaveCreatedForHr(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveCreatedForHr(leave, leave.Id, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"📄 ใบลาใหม่จาก {leave.EmployeeName}", flex);
    }

    public async Task NotifyResignationCreatedForHr(Resignation resign, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.ResignationCreatedForHr(resign, resign.Id, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"📄 ใบลาออกใหม่จาก {resign.EmployeeName}", flex);
    }

    public async Task NotifyLeaveForSupervisor(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveForSupervisor(leave, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"💬 ใบลารอพิจารณา - {leave.EmployeeName}", flex);
    }

    public async Task NotifyLeaveForApprover(LeaveRequest leave, string? lineUserId)
    {
        if (string.IsNullOrWhiteSpace(lineUserId)) return;
        var flex = LineMessageTemplates.LeaveForApprover(leave, _frontendBaseUrl);
        await SendFlexMessage(lineUserId, $"🛡️ ใบลารออนุมัติ - {leave.EmployeeName}", flex);
    }
}

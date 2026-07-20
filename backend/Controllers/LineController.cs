using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using backend.Services;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LineController : ControllerBase
{
    private readonly string _channelSecret;
    private readonly LineNotificationService _line;

    public LineController(IConfiguration config, LineNotificationService line)
    {
        _channelSecret = config["Line:ChannelSecret"] ?? "";
        _line = line;
    }

    [HttpPost("webhook")]
    public async Task<IActionResult> Webhook()
    {
        string body;
        using (var reader = new StreamReader(Request.Body, Encoding.UTF8))
        {
            body = await reader.ReadToEndAsync();
        }

        // Verify signature
        var signature = Request.Headers["X-Line-Signature"].FirstOrDefault() ?? "";
        if (!VerifySignature(_channelSecret, body, signature))
        {
            return BadRequest(new { message = "Invalid signature" });
        }

        // Parse events
        using var doc = JsonDocument.Parse(body);
        var events = doc.RootElement.GetProperty("events");

        foreach (var evt in events.EnumerateArray())
        {
            var type = evt.GetProperty("type").GetString();

            if (type == "message")
            {
                var replyToken = evt.GetProperty("replyToken").GetString()!;
                var userId = evt.GetProperty("source").GetProperty("userId").GetString()!;
                var userMessage = evt.GetProperty("message").GetProperty("text").GetString() ?? "";

                var replyText = $"ยินดีต้อนรับ! LINE User ID ของคุณคือ:\n{userId}\n\nกรุณาคัดลอก ID นี้ไปวางในหน้าโปรไฟล์ของระบบ HR เพื่อรับการแจ้งเตือน";

                await _line.Reply(replyToken, replyText);
            }
        }

        return Ok();
    }

    private static bool VerifySignature(string channelSecret, string body, string signature)
    {
        if (string.IsNullOrEmpty(channelSecret) || string.IsNullOrEmpty(signature))
            return false;

        var key = Encoding.UTF8.GetBytes(channelSecret);
        using var hmac = new HMACSHA256(key);
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(body));
        var computed = Convert.ToBase64String(hash);

        return computed == signature;
    }
}

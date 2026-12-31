using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SnakeRush.Api.Data;
using SnakeRush.Api.Dtos;
using SnakeRush.Api.Models;
namespace SnakeRush.Api.Controllers;
[ApiController]
[Route("api/scores")]
public sealed class ScoresController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetTopScores([FromQuery] int limit = 10, CancellationToken ct = default)
    {
        if (limit is < 1 or > 100) return BadRequest(new { message = "limit 必須介於 1 到 100。" });
        var rows = await db.Scores.AsNoTracking().OrderByDescending(x => x.ScoreValue).ThenBy(x => x.CreatedAt).Take(limit)
            .Select(x => new { id = x.Id, nickname = x.Nickname, score = x.ScoreValue, created_at = x.CreatedAt }).ToListAsync(ct);
        return Ok(rows);
    }
    [HttpPost]
    [RequestSizeLimit(4096)]
    public async Task<IActionResult> CreateScore([FromBody] CreateScoreRequest request, CancellationToken ct)
    {
        var nickname = request.Nickname.Trim();
        if (nickname.Length is < 1 or > 20) return BadRequest(new { message = "暱稱長度必須介於 1 到 20 個字元。" });
        if (request.Score is < 0 or > 1_000_000) return BadRequest(new { message = "分數超出允許範圍。" });
        var row = new Score { Nickname = nickname, ScoreValue = request.Score, CreatedAt = DateTime.UtcNow };
        db.Scores.Add(row);
        await db.SaveChangesAsync(ct);
        return Created("/api/scores/" + row.Id, new { id = row.Id, nickname = row.Nickname, score = row.ScoreValue, created_at = row.CreatedAt });
    }
}

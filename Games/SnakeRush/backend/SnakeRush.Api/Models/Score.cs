namespace SnakeRush.Api.Models;
public sealed class Score
{
    public int Id { get; set; }
    public required string Nickname { get; set; }
    public int ScoreValue { get; set; }
    public DateTime CreatedAt { get; set; }
}

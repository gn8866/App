using System.ComponentModel.DataAnnotations;
namespace SnakeRush.Api.Dtos;
public sealed class CreateScoreRequest
{
    [Required, StringLength(20, MinimumLength = 1)]
    public string Nickname { get; init; } = string.Empty;
    [Range(0, 1_000_000)]
    public int Score { get; init; }
}

using Microsoft.EntityFrameworkCore;
using SnakeRush.Api.Models;
namespace SnakeRush.Api.Data;
public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Score> Scores => Set<Score>();
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var e = modelBuilder.Entity<Score>();
        e.ToTable("scores");
        e.HasKey(x => x.Id);
        e.Property(x => x.Id).HasColumnName("id");
        e.Property(x => x.Nickname).HasColumnName("nickname").HasMaxLength(20).IsRequired();
        e.Property(x => x.ScoreValue).HasColumnName("score").IsRequired();
        e.Property(x => x.CreatedAt).HasColumnName("created_at").HasColumnType("datetime(6)").IsRequired();
        e.HasIndex(x => new { x.ScoreValue, x.CreatedAt }).HasDatabaseName("ix_scores_score_created_at");
    }
}

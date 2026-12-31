using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Pomelo.EntityFrameworkCore.MySql.Metadata;
using SnakeRush.Api.Data;
#nullable disable
namespace SnakeRush.Api.Migrations;
[DbContext(typeof(AppDbContext))]
[Migration("20261231000000_InitialCreate")]
public partial class InitialCreate : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(name: "scores", columns: table => new
        {
            id = table.Column<int>(type: "int", nullable: false).Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
            nickname = table.Column<string>(type: "varchar(20)", maxLength: 20, nullable: false),
            score = table.Column<int>(type: "int", nullable: false),
            created_at = table.Column<DateTime>(type: "datetime(6)", nullable: false)
        }, constraints: table => table.PrimaryKey("PK_scores", x => x.id));
        migrationBuilder.CreateIndex(name: "ix_scores_score_created_at", table: "scores", columns: new[] { "score", "created_at" });
    }
    protected override void Down(MigrationBuilder migrationBuilder) => migrationBuilder.DropTable(name: "scores");
}

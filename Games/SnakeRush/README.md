# SnakeRush

貪食蛇遊戲：Vue 3 CDN + Canvas 前端、.NET 10 LTS Web API、EF Core 10、MariaDB。

## 部署
- GitHub Pages 僅提供前端；後端 API 與 MariaDB 需另外部署。
- 前端入口：frontend/index.html。
- 將 frontend/config.js 的 API_BASE_URL 設為正式 API 網址；留空時為展示模式，資料不會保存。
- 後端需安裝 .NET 10 SDK、Pomelo.EntityFrameworkCore.MySql 10、EF Core 10。

設定環境變數 ConnectionStrings__DefaultConnection（不要將密碼寫入程式或 GitHub），再於 backend/SnakeRush.Api 執行：
dotnet restore
dotnet tool install --global dotnet-ef --version 10.*
dotnet ef database update
dotnet run

## API
- GET /api/health：健康檢查
- GET /api/scores?limit=10：排行榜，limit 1–100
- POST /api/scores：新增成績，JSON 格式 { "nickname": "玩家", "score": 120 }
- nickname 去除前後空白後長度 1–20；score 範圍 0–1,000,000。

資料表 scores：id、nickname、score、created_at。
正式部署請設定 AllowedOrigins 為前端正式網域，並使用 HTTPS、備份及防濫用措施。暱稱不是身分驗證，排行榜仍可能被偽造分數；正式公開前需補強伺服器端防作弊。

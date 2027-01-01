# Large Video Demo｜極光下的雪夜

用 GitHub Pages 網頁播放存放在 Google Drive 的影片。

- 預覽：https://gn8866.github.io/App/Experiments/LargeVideoDemo/
- 影片：https://drive.google.com/file/d/1HCFy_aaGHvUtV2ZhE_jqORxTzrKkShE4/view （H.264、1280×720、約 37 秒、約 32MB、無聲）

影片由 Canvas 動畫錄製而成，不含外部素材。

## 更換影片

1. 把影片放進 Google Drive 的公開資料夾，權限為「知道連結的任何人可檢視」。
2. 取得檔案 ID，替換 `index.html` 裡的兩處：播放器 `/preview` 與按鈕 `/view`。

刪除 Drive 上的影片或關閉共用，網頁就無法播放。

## 備份

影片只存放在 Google Drive；舊版影片檔可從 Git 歷史（commit `afd286c`）取回。`media/poster.jpg` 是封面圖，網頁目前沒有使用。

# 水堀頭的時光信

臺南麻豆地景文學與 Scratch 六年級課程。12 節課，每節 40 分鐘，共 480 分鐘。

- [課程網頁](https://bond0744h871-svg.github.io/madou-scratch-literature/)
- [PowerPoint 教學簡報](materials/madou-scratch.pptx)
- [六階段 Scratch 範例（ZIP）](materials/scratch/madou-all-scratch-projects.zip)

以吳新榮日記和麻豆水堀頭遺址資料入門，透過三幕互動動畫、測試和影片剪輯完成作品。網頁列有課程目標、六次交件、課綱對應與資料來源。

開啟 index.html 可離線閱讀課程。編輯 curriculum.mjs 後執行 `node build-site.mjs` 更新網頁。舊港繪本圖為本課程 AI 生成的想像情境。

Scratch 範例包含第 2、4、6、8、10、12 節版本。Scratch 貓咪取自 Scratch 內建素材，其餘場景為課程用 AI 插圖與片尾文字。第 10、12 節的 .sb3 分別用於錄製與放映，影片由學生錄製、剪輯及匯出。

重新製作 .sb3 可執行 `python build-scratch.py --cat <Scratch貓咪SVG> --font <繁體中文字型>`。需安裝 Pillow。[Scratch 貓咪素材](https://assets.scratch.mit.edu/internalapi/asset/bcf454acf82e4504149f7ffe07081dbc.svg/get/)

## 麻豆地景繪圖室

- [麻豆地景封面與七站圖庫](https://bond0744h871-svg.github.io/madou-scratch-literature/illustrator/)
- [比較五種插圖風格](https://bond0744h871-svg.github.io/madou-scratch-literature/illustrator/styles.html)
- [下載 Scratch 圖庫 ZIP](https://bond0744h871-svg.github.io/madou-scratch-literature/illustrator/gallery/madou-scratch-gallery.zip)
- 七站與風格圖庫可直接下載 480 × 360 PNG。ChatGPT 插圖為課堂創作示意，可搭配實地紀錄核對。
- 選水堀頭並帶入範例，按「生成繪本插圖」。把「兩個麻袋」改為「一個麻袋」後再按生成，就能比較兩張繪本示範圖。可下載 480 × 360 或 960 × 720 PNG，也可保留原始尺寸。
- 地點與寫作提示取自《麻豆七大地景走讀與地景文學創作學習指南》與本課程。《學習指南》與範例插圖可配合國語文 5-Ⅲ-4、6-Ⅲ-4、2-Ⅲ-6 練習分辨史實與想像、修訂描寫和運用科技表達。

### 教師開啟自由生圖

GitHub Pages 提供可直接使用的圖庫與靜態寫作示範。自由生圖需另行執行 Node.js 20 以上的課堂服務，並在執行環境設定有使用權限與額度的 OpenAI API 金鑰。

1. 在教師電腦的 PowerShell 進入專案資料夾。執行下列指令，依提示輸入金鑰。金鑰只供後端使用。

   ```powershell
   $env:OPENAI_API_KEY = Read-Host 'OpenAI API 金鑰' -MaskInput
   node serve-illustrator.mjs
   ```

2. 開啟 `http://127.0.0.1:8787/illustrator/`。若由校內其他電腦使用，請在受控的校內環境設定 `STUDIO_HOST=0.0.0.0` 後啟動，學生開啟教師電腦的校內位址與連接埠。公開部署時須由主機提供登入或存取控制。可用 `PORT` 調整連接埠。
3. 服務依序檢查學生文字的適齡性、地景課程關聯、繪圖描述與輸出圖。請以課堂文字測試後再開放使用。插圖屬 AI 示意，地點外觀、數量和位置由學生與教師核對。修改完整描述後可重新生成。
4. 若帳號使用不同的相容模型，可在伺服器設定 `STUDIO_TEXT_MODEL`、`STUDIO_IMAGE_MODEL`。API 規格請參考 [生圖](https://developers.openai.com/api/docs/guides/image-generation)、[結構化輸出](https://developers.openai.com/api/docs/guides/structured-outputs)及[內容審查](https://developers.openai.com/api/docs/guides/moderation)。

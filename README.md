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
- [免金鑰的圖庫配圖](https://bond0744h871-svg.github.io/madou-scratch-literature/illustrator/studio.html)依景點、風格及文字線索挑選插圖。
- [瀏覽 100 張備用圖](https://bond0744h871-svg.github.io/madou-scratch-literature/illustrator/reserve.html)或[下載 100 張 Scratch PNG](https://bond0744h871-svg.github.io/madou-scratch-literature/illustrator/reserve/madou-100-scratch.zip)。同一瀏覽器會優先選同景點未配過的圖，景點圖用完後輪換。各裝置的紀錄獨立。若全班需各用一張不同的圖，在備用圖庫選「依座號領圖」，座號 1–100 各分配一張。
- [下載 Scratch 圖庫 ZIP](https://bond0744h871-svg.github.io/madou-scratch-literature/illustrator/gallery/madou-scratch-gallery.zip)
- 七站與風格圖庫可直接下載 480 × 360 PNG。ChatGPT 插圖為課堂創作示意，可搭配實地紀錄核對。
- 選一個地點，帶入範例或寫自己的描述，再按「從圖庫配圖」。修改描述後可再挑一張。可下載 480 × 360 或 960 × 720 PNG，也可保留原始尺寸。
- 地點與寫作提示取自《麻豆七大地景走讀與地景文學創作學習指南》與本課程。《學習指南》與範例插圖可配合國語文 5-Ⅲ-4、6-Ⅲ-4、2-Ⅲ-6 練習分辨史實與想像、修訂描寫和運用科技表達。

### 教師設定校內即時生圖

公開圖庫可照常使用。即時生圖由教師電腦執行，需要 Node.js 20 以上版本及可使用生圖模型的 OpenAI API 專案。

1. 登入 [OpenAI API 帳務](https://platform.openai.com/settings/organization/billing/overview)確認 API 額度。API 和 ChatGPT 訂閱分開計費。到 [API 金鑰頁](https://platform.openai.com/api-keys)選擇專案，按 **Create new secret key**，複製金鑰。若使用受限金鑰，請讓它能使用 Responses、Moderations 和 Images 端點。[OpenAI 快速入門](https://developers.openai.com/api/docs/quickstart)
2. 用 PowerShell 進入本專案資料夾，執行下列指令，先只開放教師電腦。看到提示時貼上金鑰並按 Enter。輸入會遮蔽，金鑰只存在執行期間的環境變數。學生只需班級碼。

   ```powershell
   .\start-classroom.ps1 -TeacherOnly
   ```

3. 在同一臺電腦開啟 [本機繪圖室](http://127.0.0.1:8787/illustrator/studio.html?live=1)。選「北勢國小外道路」和「清新風」，輸入「放學時，左邊是柚園，右邊是排水溝。夕陽把小路照成金黃色。」按「生成插圖」。接著改成「陰天」，修改光線描述，再按一次生成，最後下載 Scratch 480 × 360 PNG。這一步會使用 API 額度。
4. 本機試成功後，在 PowerShell 按 **Ctrl+C**，接著以校內模式啟動。輸入金鑰後，把畫面上同校網段可連的網址和班級碼提供給學生。請先用一臺學生電腦測試。若校內網路隔離或防火牆擋住連線，請校內資訊管理人員確認 TCP 8787 的校內存取。若連接埠已占用，可加 `-Port 8788`。

   ```powershell
   .\start-classroom.ps1
   ```

5. 下課按 **Ctrl+C** 停止服務。下次重新啟動會產生新的班級碼。

若老師本機可以開網頁但無法生圖，可在教師端 PowerShell 查看 API 狀態碼。401 請檢查金鑰，403 請檢查專案或模型權限，429 請檢查額度與速率限制。部分圖像模型可能要求 [API 組織驗證](https://help.openai.com/en/articles/10910291-api-organization-verification)。插圖屬 AI 示意，請和觀察筆記核對。課堂服務依序檢查學生文字的適齡性、地景課程關聯、繪圖描述與輸出圖。

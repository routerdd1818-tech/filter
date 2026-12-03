# Koma v1.1 功能擴充實施計劃書

> **執行方式**：由主模型依 Andrej Karpathy 開發原則（精簡、零依賴、外科手術式修改、嚴格驗證）逐步實作與驗證。

**Goal:** 在現有 Koma PWA 基礎上，加入兩款日系清冷微富士新預設、完整的自訂底片檔新增與 JSON 匯入／匯出功能、跨模板字體切換功能、GPU 即時照片模糊虛化（黑柔鏡柔焦／景深散景／全圖柔霧），以及日系極窄白邊「電影雙格」上下寬幅排版模板。

**Architecture:** 維持純原生靜態 PWA（Vanilla ES Modules + WebGL2 + Canvas 2D + Service Worker），不引入任何外部函式庫或網路字型。新預設與使用者自訂底片檔共用同一套資料結構；模糊虛化整合進 `FilmEngine` 的 WebGL2 Fragment Shader（附 Canvas 2D 降級）；字體選擇集中管理於 `templates.js` 並統一套用至所有含文字相框。

**Tech Stack:** HTML5, CSS3, ES Modules, WebGL2 GLSL ES 3.00, Canvas 2D, `localStorage`, Service Worker (`koma-film-pwa-v3`).

**Spec Reference:** [2026-12-03-film-pwa-design.md](file:///Users/routertt/Library/CloudStorage/GoogleDrive-routert1818@gmail.com/我的雲端硬碟/濾鏡/docs/specs/2026-12-03-film-pwa-design.md)

---

## Global Constraints

- 零外部依賴、無 Build Step，所有資源皆須離線可用（包含字體僅使用系統原生字型堆疊）。
- 維持純記憶體照片編輯生命週期；僅用 `localStorage` 儲存偏好與自訂底片設定檔。
- 預覽長邊維持 `≤ 1200px`、匯出長邊維持安全上限（不超過 iOS Safari 記憶體紅線）。
- 每次修改靜態檔案須同步更新 `sw.js` 快取版本號（升至 `koma-film-pwa-v3`）避免舊快取殘留。
- iPhone `390×844` 視口維持零水平捲動、控制項無截斷、格位工具列不遮擋畫布。

## Review Focus（高風險邊界與必測情境）

1. **JSON 匯入格式毀損或惡意缺欄位**：使用者匯入非 JSON、缺數值欄位或超界數值（如 `contrast: 999`）的設定檔時，必須安全驗證、clamp 至合法範圍並提示錯誤，不可讓 `FilmEngine` 產出 NaN 畫面或崩潰。
2. **模糊虛化於高解析匯出與預覽的半徑一致性**：預覽圖（`1200px`）與匯出圖（`2400px`）像素尺寸不同，Shader 的模糊半徑必須以「畫面短邊比例（normalized UV radius）」而非固定像素計算，否則匯出成品的模糊程度會比預覽少一半。
3. **黑點（Black Point）與褪色（Fade）交互作用**：新富士預設需要紮實黑點（`blackPoint > 0`）讓暗部俐落不發灰，Shader 須在 `fade` 之前正確執行黑點收縮且防止負值產生色斑。
4. **多字體在不同模板的對齊與溢位**：切換較寬字體（如等寬字型或打字機字型）時，拍立得下巴、相機白邊 EXIF 與人生四格底部不可超出畫布左右邊界。
5. **Canvas 2D 降級一致性**：若環境無 WebGL2，Canvas 2D Fallback 仍須安全支援 `blurMode`（透過 `ctx.filter = 'blur(...)'` 合成）與新底片參數，不拋錯。

---

## 檔案異動總覽

| 檔案 | 異動範圍與責任 |
|---|---|
| `js/presets.js` | 新增 2 款日系微富士預設（`Fuji Sora 100`、`Fuji Mist 200`）；補充 `blackPoint` 預設欄位；新增 `BLUR_MODES` 與 `FONT_STYLES` 定義；提供自訂底片檔正規化與驗證函式 `normalizeCustomPreset(raw)`。 |
| `js/engine.js` | WebGL2 Shader 新增 `u_pBlackPoint` 與 `u_blurMode` / `u_blurStrength`（16-tap Vogel Disk 圓盤採樣，依 UV 比例縮放半徑，支援黑柔鏡柔焦、中心清晰四周散景、全圖柔霧）；同步更新 Canvas 2D Fallback。 |
| `js/templates.js` | 支援 `layoutOpts.fontId`，透過 `resolveFont(fontId, role, sizePx)` 統一套用 5 種離線字體風格至所有含文字相框並加上 `maxWidth` 防溢位保護；新增第 15 款模板 **`電影雙格（cinema-stack，2 張）`**（精準還原參考圖：極細均勻純白邊 `~2%`、極細中線、銳利直角上下寬幅堆疊，支援白／黑／奶油紙色與選配極簡電影字幕）。 |
| `index.html` & `css/styles.css` | 「底片」頁新增「＋新增底片檔」與「匯入檔」入口；新增「新增／編輯底片設定檔」彈窗（支援調整完整色調參數並匯出 `.json`）；「微調」頁新增「模糊虛化」模式膠囊＋強度滑桿；「拼貼」頁於支援文字的模板顯示「字體」選擇膠囊。 |
| `js/app.js` | 串接自訂底片設定檔 CRUD（新增／編輯／刪除／匯出 JSON／匯入 JSON，存於 `localStorage`）、模糊虛化狀態、字體切換與偏好記憶；統一 `gradeKey` 確保快取正確失效。 |
| `sw.js` | 快取版本號由 `koma-film-pwa-v2` 升至 `koma-film-pwa-v3`。 |
| `tests/verify.html` | 補齊新預設差異測試、模糊虛化三模式渲染測試、字體切換模板渲染測試，以及自訂底片 JSON 匯入驗證／防呆測試。 |

---

## 分步實作任務

### Task 1：新增兩款日系清冷微富士預設與命名定案

**目標檔案：** `js/presets.js`

1. **命名與定位設計**：
   - **`Fuji Sora 100`（青空富士）** — 對應你貼的第一版濃郁清冷空氣富士
     - `id`: `'fuji-sora'`、`shortName`: `'SORA 100'`、`filmCode`: `'FUJI SORA AIR 100'`、`tag`: `'日系清冷空氣'`
     - `swatches`: `['#1c2d38', '#6b8ea3', '#e8eef2']`
     - 參數映射（忠實對照 iPhone 戲劇+85、曝光-10、增豔+8、亮部+20、陰影-10、對比-10、亮度+6、黑點+10、自然飽和度-7、色溫-15、暈影+10）：
       - `exposure: -0.06`、`contrast: -0.06`、`saturation: -0.14`、`warmth: -0.16`、`tint: -0.02`
       - `highlights: 0.22`、`shadows: -0.14`、`blackPoint: 0.045`、`fade: 0.0`
       - `shadowTint: [-0.025, 0.012, 0.038]`、`highlightTint: [-0.008, 0.012, 0.022]`
       - `clarity: 0.14`、`grain: 0.12`、`vignette: 0.18`、`halation: 0.0`
   - **`Fuji Mist 200`（微霧富士）** — 對應你貼的第二版低調克制微富士
     - `id`: `'fuji-mist'`、`shortName`: `'MIST 200'`、`filmCode`: `'FUJI MIST 200'`、`tag`: `'微富士淡雅冷灰'`
     - `swatches`: `['#222c33', '#71828c', '#dfe4e7']`
     - 參數映射（忠實對照 iPhone 戲劇+95、曝光-5、增豔-8、亮部+15、陰影-12、自然飽和度-6、色溫-10、暈影+9）：
       - `exposure: -0.04`、`contrast: 0.08`、`saturation: -0.18`、`warmth: -0.11`、`tint: -0.015`
       - `highlights: 0.16`、`shadows: -0.18`、`blackPoint: 0.03`、`fade: 0.012`
       - `shadowTint: [-0.018, 0.010, 0.028]`、`highlightTint: [-0.004, 0.008, 0.014]`
       - `clarity: 0.12`、`grain: 0.14`、`vignette: 0.16`、`halation: 0.0`
2. 為既有 10 款預設補上 `blackPoint: 0.0` 維持資料結構統一。
3. 新增 `BLUR_MODES`（`0: 關`、`1: 黑柔鏡柔焦`、`2: 景深散景`、`3: 全圖柔霧`）與 `FONT_STYLES`（5 款離線字體定義）。
4. 新增 `normalizeCustomPreset(raw)`：對名稱、標籤、所有數值欄位做型別檢查與安全範圍 clamp，自動依色溫與矩陣推算 3 色簽名色塊。

**驗證方式：** `tests/verify.html` 驗證 12 款內建預設皆可渲染且與原色有明確色彩差異；`normalizeCustomPreset` 測試缺欄／極端數值／無效輸入不會拋錯。

---

### Task 2：GPU 黑點控制與照片模糊虛化管線

**目標檔案：** `js/engine.js`

1. 在 Fragment Shader 新增 uniform：
   - `u_pBlackPoint`：於底片色調階段執行 `col = max(vec3(0.0), (col - u_pBlackPoint) / max(0.001, 1.0 - u_pBlackPoint))`，讓暗部俐落收黑不發灰。
   - `u_blurMode`（`int`: `0=off`, `1=soft-glow`, `2=depth-bokeh`, `3=full-blur`）與 `u_blurStrength`（`0.0 ~ 1.0`）。
2. 實作解析度無關的 **16-tap Vogel Disk 圓盤模糊採樣**（以黃金角 `2.399963` 分布採樣點，最大半徑以 UV 比例 `0.028 * u_blurStrength` 計算，確保 1200px 預覽與 2400px 匯出虛化強度一致）：
   - **模式 1（黑柔鏡柔焦 Soft Glow）**：混合模糊光暈與清晰原圖，針對中高亮度區域加強柔光溢出（仿 Black Pro-Mist 濾鏡，保留主體銳利度）。
   - **模式 2（景深散景 Depth Bokeh）**：以畫面中心為清晰焦區（`smoothstep(0.24, 0.72, distFromCenter)`），外圍隨距離平滑過渡至圓盤散景模糊。
   - **模式 3（全圖柔霧 Full Blur）**：整張平滑失焦，適合氛圍背景與夢核風格。
3. 同步在 `_renderFallback2D` 加入 `blackPoint` 與對應的 Canvas 2D `filter: blur(...)` 降級合成。

**驗證方式：** `tests/verify.html` 測試 3 種模糊模式於高對比條紋測試圖上的像素方差變化（全圖模糊方差顯著下降、景深模式中心銳利而邊緣方差下降、柔焦模式高光溢散），並確認零 WebGL 錯誤。

---

### Task 3：多字體風格切換系統與「電影雙格」上下寬幅模板

**目標檔案：** `js/templates.js`

1. 定義 5 款系統離線字體堆疊（零外部網路請求、iOS / macOS 完美支援）：
   - `handwriting`（手寫楷韻）：`"Bradley Hand", "Kaiti TC", "STKaiti", Georgia, serif`
   - `editorial`（雜誌襯線）：`"Songti TC", "STSong", Georgia, "Times New Roman", serif`
   - `modern`（極簡無襯）：`-apple-system, BlinkMacSystemFont, "PingFang TC", "Helvetica Neue", sans-serif`
   - `mono`（底片等寬）：`ui-monospace, "SF Mono", Menlo, monospace`
   - `typewriter`（復古打字）：`"American Typewriter", "Courier New", "Songti TC", serif`
2. 實作 `buildFont(fontId, sizePx, weight, italic)` 工具函式，取代目前各模板中寫死的字型字串，套用至：經典拍立得、相機白邊框、色票極簡框、畫中畫浮卡、雙拍立得散落、撕紙膠帶手帳、人生四格拍貼機、暗房印樣表與電影雙格選配字幕。
3. 所有 `fillText` 呼叫補上 `maxWidth` 參數，避免長字或寬字體溢位破版。
4. 在模板 metadata `options` 中標記支援字體的模板（新增 `'font'` 選項標記）。
5. **新增第 15 款模板：`電影雙格（cinema-stack，2 張）`**（依使用者提供之日系車窗雪山雙格參考圖設計）：
   - **預設純淨外觀**：純白底色（可切換純白 `#FFFFFF`／純黑 `#111214`／奶油米 `#F4EFE4`）、極細外框留白（寬度 `2.0%`）、上下兩格間極細分隔條（高度 `1.4%`）、**零圓角銳利直角**。
   - **比例自適應**：
     - 在 `4:5`（IG 貼文預設，與參考圖一致）與 `1:1` 下，上下兩張寬幅橫圖精準填滿畫面（每格約 `1.6:1 ~ 2.1:1` 電影感寬畫幅）。
     - 在 `9:16`（IG 限動）下，將兩張維持 `16:10` 寬幅居中堆疊於畫布中央，上下自然留白，避免把寬幅風景強拉成正方形破壞電影感。
   - **選配極簡電影字幕**：`caption` 留白時完全不顯示任何字（100% 還原參考圖的極簡純淨感）；若使用者輸入自訂文字，則在下格底部加上細微柔和陰影的極簡置中電影字幕（支援剛加入的 5 種字體切換！）。

**驗證方式：** `tests/verify.html` 逐一驗證全部 **15 款模板**（含 `cinema-stack` 於 4:5 / 1:1 / 9:16 比例、無字與有字幕模式）與 5 種字體皆正確渲染且零例外。

---

### Task 4：自訂底片設定檔建立、編輯與 JSON 匯入／匯出 UI

**目標檔案：** `index.html`, `css/styles.css`, `js/app.js`

1. **「底片」頁新增自訂檔入口**：
   - 工具列提供 `＋新增檔` 按鈕（開啟自訂底片設定檔建置彈窗，可從當前調色或指定底片出發，自訂名稱、標籤、曝光、對比、飽和度、色溫、高光、陰影、黑點、褪色、微粒、暗角、紅暈，並支援一鍵「匯出 `.json` 檔」）與 `匯入檔` 按鈕（開啟 `<input type="file" accept=".json,application/json">` 匯入 `.json` 設定檔）。
   - 使用者自訂的底片檔存在 `localStorage`（`koma.customPresets.v1`），與內建 12 款底片同規格顯示在底片列（標記「自訂檔」），卡片上提供快速編輯／匯出／刪除按鈕。
   - 保留原有輕量「＋存配方」（或整合進「新增自訂檔」彈窗，一鍵以目前畫面參數建立新檔，減少按鈕重複與畫面擁擠——建議直接將原本的 `＋存配方` 升級成「**＋建底片檔**」，點開預設帶入目前滑桿狀態，想快速存就填名稱按儲存，想細調或匯出 JSON 就在同彈窗展開進階參數，維持極簡介面！）。
2. **「微調」頁新增「照片虛化」控制列**：
   - 模式切換膠囊：`關`｜`黑柔鏡`｜`景深散景`｜`全圖柔霧`
   - 啟用時展開 `虛化強度` 滑桿（`0–100`），同步連動 `gradeKey` 即時重繪。
3. **「拼貼」頁新增「字體」切換控制**：
   - 凡模板包含 `'font'` 選項時，在 `layoutOptions` 列顯示精簡字體下拉選單（`<select class="font-select">`），選取後即時預覽並記憶於 `localStorage`。
4. 更新 `sw.js` 快取版本至 `koma-film-pwa-v3`。

**驗證方式：**
- 瀏覽器於 `390×844` 視口實際操作：
  1. 切換 `Fuji Sora 100` 與 `Fuji Mist 200`，確認色彩明顯不同且預覽流暢。
  2. 開啟「新增底片檔」建立新設定檔、重載頁面確認持久留存、匯出 JSON 並重新匯入驗證成功、最後刪除清理。
  3. 於「微調」頁切換三種模糊虛化並調整強度，確認預覽畫面即時變化且無版面截斷。
  4. 於「拼貼」頁切換「經典拍立得」與「相機白邊」並更換 5 種字體，確認畫面字體即時更新且未撐爆 `390px` 寬度。
  5. 跑完 `tests/verify.html` 全部自動化斷言全綠（PASS），零 console 錯誤。

---

## 待確認的細微設計決定（核可計畫時可一併微調）

1. **新底片命名**：目前規劃為 **`Fuji Sora 100`（青空富士）**（濃郁空氣感版）與 **`Fuji Mist 200`（微霧富士）**（低調淡雅版），你喜歡這兩個名字，還是想換成其他稱呼？
2. **「存配方」與「新增底片檔」整合**：建議直接把原本右上角的 `＋存配方` 升級為 **`＋建底片檔`**（打開直接帶入當前參數，填個名字就能秒存，同時能展開細調或匯入／匯出 `.json`），這樣工具列不會多出一堆重複按鈕。

---
version: alpha
name: MerchantIQ
description: 商家智慧分析平台。保留查詢範圍、比較基準與逐筆查核路徑。
colors:
  primary: '#087F65'
  canvas: '#F5F6F4'
  surface: '#FFFFFF'
  surface-subtle: '#F8FAF8'
  surface-hover: '#EDF2EF'
  text: '#182D2A'
  muted: '#596C65'
  accent: '#087F65'
  accent-strong: '#06634F'
  accent-subtle: '#BDE8D7'
  accent-wash: '#E7F4ED'
  border: '#DCE3E0'
  negative: '#AA3434'
  negative-wash: '#FCECEC'
  warning: '#805A14'
  warning-wash: '#FAF0DA'
  positive: '#09694F'
  focus: '#2469B2'
  chart-primary: '#087F65'
  chart-secondary: '#487A9D'
  chart-grid: '#DCE3E0'
  chart-fill: '#E7F4ED'
  heat-0: '#F0F4F1'
  heat-1: '#DEEEE5'
  heat-2: '#BDE0CD'
  heat-3: '#8EC5AC'
  heat-4: '#65AA8E'
  dark-canvas: '#111C19'
  dark-surface: '#192823'
  dark-surface-subtle: '#1C2D27'
  dark-surface-hover: '#233A31'
  dark-text: '#ECF3EF'
  dark-muted: '#AFC1B7'
  dark-accent: '#72D4AD'
  dark-accent-strong: '#9CE5C8'
  dark-accent-subtle: '#284C3D'
  dark-accent-wash: '#203A2E'
  dark-border: '#34483E'
  dark-negative: '#FFAAAA'
  dark-negative-wash: '#402824'
  dark-warning: '#E7C77E'
  dark-warning-wash: '#3B3423'
  dark-positive: '#8BDFB7'
  dark-focus: '#9AC5FF'
  dark-chart-primary: '#72D4AD'
  dark-chart-secondary: '#9DC7E6'
  dark-chart-grid: '#34483E'
  dark-chart-fill: '#203A2E'
  dark-heat-0: '#21362B'
  dark-heat-1: '#2A4936'
  dark-heat-2: '#356045'
  dark-heat-3: '#407953'
  dark-heat-4: '#3F7652'
typography:
  title:
    fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Noto Sans TC", "Helvetica Neue",
      Arial, sans-serif'
    fontSize: 2rem
    fontWeight: 600
    lineHeight: 1.2
  section:
    fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Noto Sans TC", "Helvetica Neue",
      Arial, sans-serif'
    fontSize: 1.125rem
    fontWeight: 600
    lineHeight: 1.3
  metric:
    fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Noto Sans TC", "Helvetica Neue",
      Arial, sans-serif'
    fontSize: 2.25rem
    fontWeight: 600
    lineHeight: 1.15
  body:
    fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Noto Sans TC", "Helvetica Neue",
      Arial, sans-serif'
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Noto Sans TC", "Helvetica Neue",
      Arial, sans-serif'
    fontSize: 0.8125rem
    fontWeight: 500
    lineHeight: 1.4
  note:
    fontFamily: '"SF Pro Display", "SF Pro Text", -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang TC", "Noto Sans TC", "Helvetica Neue",
      Arial, sans-serif'
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 8px
  control: 10px
  panel: 16px
  glass: 24px
  pill: 999px
spacing:
  space-1: 4px
  space-2: 8px
  space-3: 12px
  space-4: 16px
  space-5: 20px
  space-6: 24px
  space-8: 32px
  space-10: 40px
  space-12: 48px
motion:
  micro:
    duration: 120ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
  standard:
    duration: 200ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
  drawer:
    duration: 300ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
  fast:
    duration: 140ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
  layout:
    duration: 240ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
components:
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.surface}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: 8px 12px
  button-primary-hover:
    backgroundColor: '{colors.accent-strong}'
    textColor: '{colors.surface}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: 8px 12px
  panel:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
    rounded: '{rounded.panel}'
    padding: 24px
  filter-active:
    backgroundColor: '{colors.accent-wash}'
    textColor: '{colors.accent-strong}'
    typography: '{typography.label}'
    rounded: '{rounded.pill}'
  warning:
    backgroundColor: '{colors.warning-wash}'
    textColor: '{colors.warning}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
  negative:
    backgroundColor: '{colors.negative-wash}'
    textColor: '{colors.negative}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
  dark-button-primary:
    backgroundColor: '{colors.dark-accent}'
    textColor: '{colors.dark-canvas}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: 8px 12px
  dark-button-primary-hover:
    backgroundColor: '{colors.dark-accent-strong}'
    textColor: '{colors.dark-canvas}'
    typography: '{typography.label}'
    rounded: '{rounded.control}'
    padding: 8px 12px
  dark-panel:
    backgroundColor: '{colors.dark-surface}'
    textColor: '{colors.dark-text}'
    typography: '{typography.body}'
    rounded: '{rounded.panel}'
    padding: 24px
  dark-filter-active:
    backgroundColor: '{colors.dark-accent-wash}'
    textColor: '{colors.dark-accent-strong}'
    typography: '{typography.label}'
    rounded: '{rounded.pill}'
  dark-warning:
    backgroundColor: '{colors.dark-warning-wash}'
    textColor: '{colors.dark-warning}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
  dark-negative:
    backgroundColor: '{colors.dark-negative-wash}'
    textColor: '{colors.dark-negative}'
    typography: '{typography.label}'
    rounded: '{rounded.sm}'
  workspace:
    backgroundColor: '{colors.canvas}'
    textColor: '{colors.text}'
    typography: '{typography.title}'
  table-head:
    backgroundColor: '{colors.surface-subtle}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
  table-hover:
    backgroundColor: '{colors.surface-hover}'
    textColor: '{colors.text}'
    typography: '{typography.body}'
  metric-value:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.metric}'
  metric-label:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.muted}'
    typography: '{typography.label}'
  metric-positive:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.positive}'
    typography: '{typography.label}'
  section-title:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.section}'
  scope-selected:
    backgroundColor: '{colors.accent-subtle}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
  method-note:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.muted}'
    typography: '{typography.note}'
  text-action:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.accent}'
    typography: '{typography.label}'
  cohort-bin-0:
    backgroundColor: '{colors.heat-0}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
  cohort-bin-1:
    backgroundColor: '{colors.heat-1}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
  cohort-bin-2:
    backgroundColor: '{colors.heat-2}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
  cohort-bin-3:
    backgroundColor: '{colors.heat-3}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
  cohort-bin-4:
    backgroundColor: '{colors.heat-4}'
    textColor: '{colors.text}'
    typography: '{typography.label}'
  focus-ring:
    backgroundColor: '{colors.focus}'
  separator:
    backgroundColor: '{colors.border}'
  trend-line:
    backgroundColor: '{colors.chart-primary}'
  comparison-line:
    backgroundColor: '{colors.chart-secondary}'
  grid-line:
    backgroundColor: '{colors.chart-grid}'
  trend-area:
    backgroundColor: '{colors.chart-fill}'
  dark-workspace:
    backgroundColor: '{colors.dark-canvas}'
    textColor: '{colors.dark-text}'
    typography: '{typography.title}'
  dark-table-head:
    backgroundColor: '{colors.dark-surface-subtle}'
    textColor: '{colors.dark-text}'
    typography: '{typography.label}'
  dark-table-hover:
    backgroundColor: '{colors.dark-surface-hover}'
    textColor: '{colors.dark-text}'
    typography: '{typography.body}'
  dark-metric-value:
    backgroundColor: '{colors.dark-surface}'
    textColor: '{colors.dark-text}'
    typography: '{typography.metric}'
  dark-metric-label:
    backgroundColor: '{colors.dark-surface}'
    textColor: '{colors.dark-muted}'
    typography: '{typography.label}'
  dark-metric-positive:
    backgroundColor: '{colors.dark-surface}'
    textColor: '{colors.dark-positive}'
    typography: '{typography.label}'
  dark-section-title:
    backgroundColor: '{colors.dark-surface}'
    textColor: '{colors.dark-text}'
    typography: '{typography.section}'
  dark-scope-selected:
    backgroundColor: '{colors.dark-accent-subtle}'
    textColor: '{colors.dark-text}'
    typography: '{typography.label}'
  dark-method-note:
    backgroundColor: '{colors.dark-surface}'
    textColor: '{colors.dark-muted}'
    typography: '{typography.note}'
  dark-text-action:
    backgroundColor: '{colors.dark-surface}'
    textColor: '{colors.dark-accent}'
    typography: '{typography.label}'
  dark-cohort-bin-0:
    backgroundColor: '{colors.dark-heat-0}'
    textColor: '{colors.dark-text}'
    typography: '{typography.label}'
  dark-cohort-bin-1:
    backgroundColor: '{colors.dark-heat-1}'
    textColor: '{colors.dark-text}'
    typography: '{typography.label}'
  dark-cohort-bin-2:
    backgroundColor: '{colors.dark-heat-2}'
    textColor: '{colors.dark-text}'
    typography: '{typography.label}'
  dark-cohort-bin-3:
    backgroundColor: '{colors.dark-heat-3}'
    textColor: '{colors.dark-text}'
    typography: '{typography.label}'
  dark-cohort-bin-4:
    backgroundColor: '{colors.dark-heat-4}'
    textColor: '{colors.dark-text}'
    typography: '{typography.label}'
  dark-focus-ring:
    backgroundColor: '{colors.dark-focus}'
  dark-separator:
    backgroundColor: '{colors.dark-border}'
  dark-trend-line:
    backgroundColor: '{colors.dark-chart-primary}'
  dark-comparison-line:
    backgroundColor: '{colors.dark-chart-secondary}'
  dark-grid-line:
    backgroundColor: '{colors.dark-chart-grid}'
  dark-trend-area:
    backgroundColor: '{colors.dark-chart-fill}'
---

## Overview

**MerchantIQ · 商家智慧分析平台**　／　設計指南 1.0　／　2027-01-02

讓分析者在一次查詢中看懂三件事：這批訂單涵蓋什麼範圍、哪個指標有變化、從哪裡查到明細。總覽先交代範圍，再顯示指標與趨勢。進入商家頁後保留日期和適用的篩選條件。

**實作依據**　先讀專案的 `AGENTS.md`。視覺值以 `frontend/src/tokens.css` 為準，排版查 `frontend/src/styles.css`，互動查 `docs/phase2.1-design-system.md`。本文件整理現有設定並提供新頁面範例。元件引用 CSS 變數，勿把 YAML 色碼再寫成另一套主題。指標定義以 `docs/kpis.md` 和 `docs/data-dictionary.md` 為準。

## Colors

YAML 的無前綴色票對應亮色，`dark-` 對應深色。primary 對應亮色 accent，深色主操作用 dark-accent。實作時兩種外觀都用相同的 CSS 變數，由根元素的主題切換。選擇系統外觀時跟隨裝置設定。

| 角色 | 亮色 | 深色 | 用法 |
|---|---|---|---|
| canvas / surface | #F5F6F4 / #FFFFFF | #111C19 / #192823 | 頁底與資料面板 |
| text / muted | #182D2A / #596C65 | #ECF3EF / #AFC1B7 | 數值與輔助說明 |
| accent / accent-strong | #087F65 / #06634F | #72D4AD / #9CE5C8 | 主操作與文字連結 |
| chart-secondary | #487A9D | #9DC7E6 | 比較序列，另用線型或標籤區分 |
| focus | #2469B2 | #9AC5FF | 鍵盤焦點，2px 外框，外移 3px |

狀態同時呈現文字與符號。遲交率上升代表惡化，不能只按正負號決定顏色。次要文字放在實色面板上，圖表格線不承擔資料語意。

## Typography

沿用系統字體，拉丁字優先 SF Pro，繁體中文優先 PingFang TC、Noto Sans TC。英文標題字距 −0.035em，中文維持正常字距。金額、比率與表格數字啟用 `tabular-nums`。識別碼使用 `--font-mono`，允許複製完整值。

YAML 標題與指標字級列出上限。網頁標題用 `clamp(1.65rem, 2.5vw, 2rem)`，指標用 `clamp(1.5rem, 2.6vw, 2.25rem)`。長金額沿用 `.metric-long`，空間不足先換欄，避免截斷小數。內文 15px、區段標題 18px、標籤 13px，均按 16px 根字級換算。

## Layout

- **桌面**　側欄展開 240px、收合 68px，外距 16px。語言與外觀控制放在下方，1280 × 800 也要能操作。
- **內容**　頁名與日期 → 已套用條件 → 同一列核心指標 → 趨勢與比較 → 可核對的明細。面板內距 24px，相關指標以細線分隔。每個數字各自加框會妨礙橫向比較。
- **960px 以下含邊界**　導覽改用抽屜。640px 以下讓篩選換行，表格保留欄名與商家識別欄。橫向捲動限於表格或熱圖容器。
- **全域例外**　資料品質頁固定說明「完整資料快照」，避免讓使用者誤以為查核只涵蓋目前商家。

## Elevation & Depth

表格、圖表與指標使用不透明底色。只在導覽、抽屜及浮動選單沿用玻璃效果與既有陰影。背景模糊 20px，飽和度 1.4，無法套用時退回實色。浮層不可遮住目前操作的欄位。

## Shapes

沿用 `BrandMark.tsx` 的三根升高直柱與 Q 形圓環，頁籤使用現有的 `mark.svg`。小元件 8px、控制項 10px、面板 16px、導覽外框 24px。膠囊形保留給簡短篩選條件，長標題直接排字。

## Motion & Micro-interaction

沿用 CSS 的 120–140ms 操作回饋、200ms 一般轉場、240ms 版面調整、300ms 抽屜。尊重減少動態效果設定。切換範圍時讓使用者看見載入狀態，捨棄過期回應。數字直接呈現最終值，禁止從零跳數。

## Voice & Content Strategy

每條洞察先說觀察，再交代日期、比較期、分母或限制。正式介面使用英式英文與臺灣繁體中文，透過現有翻譯機制切換。下例為文案建議。

| 情境 | 繁體中文 | English |
|---|---|---|
| 有草稿 | 篩選條件已修改，尚未套用。 | Filter changes have not been applied. |
| 無比較基準 | 前期 GMV 為零，無法計算成長率。 | Growth is unavailable because prior-period GMV was zero. |
| 未觀察 | 尚未觀察到這個月份。 | This month has not yet been observed. |
| 請求失敗 | 無法載入商家排名，請重試。 | Could not load merchant rankings. Try again. |

描述歷史資料時保留來源、授權、資料涵蓋期間和限制。GMV 以 BRL 表示，排除運費，避免寫成淨營收。風險規則標示門檻與樣本數，避免推斷詐欺或因果關係。

## Components

1. **篩選列**　草稿與已套用值分開。按下「套用」才更新結果及網址。移除已套用標籤時，實際清除該條件。按鈕最小高度 36px，內距 8px × 12px。
2. **趨勢與前期比較**　自動模式按含首尾的天數切換。最多 62 天按日，63 至 366 天按週，更長按月。只有一個觀察點就顯示摘要。保留缺口，不補零或插值。每張圖提供可用鍵盤開啟的數值表。
3. **商家排名**　數值靠右，排序標頭表明目前排序，預設每頁 50 筆，可選 25 或 100。點選商家後可查訂單。抽屜分開標示完整購物籃與該商家貢獻，關閉時焦點回到觸發列。
4. **留存熱圖**　獨立顯示 M0 基準、人數與兩位小數百分比。已觀察的 0.00% 使用最低色階，未觀察月份用短橫線及可讀標籤。沿用 `--heat-0` 至 `--heat-4`。
5. **空值與錯誤**　沒有符合資格的訂單時，GMV 可為 0，AOV 顯示「—」並附原因。網路錯誤提供重試且保留查詢條件。指標與風險結果均取自 API。

## Do's and Don'ts

**新增分析頁的驗收路徑**　選擇日期 → 套用商家條件 → 核對圖表與明細 → 開啟訂單 → 切換語言 → 關閉並回到原列。全程以鍵盤再走一次。

- [ ] 1440 × 1000、1280 × 800、768 × 1024、390 × 844、320px 寬均可讀，頁面本身沒有水平溢出。
- [ ] 亮色、深色、系統外觀、繁中與英文皆可操作。檢查焦點、長金額、無資料、缺基準與載入失敗。
- [ ] 沒有在前端重算 KPI、混用訂單與品項筆數、填入虛構交易或將缺值顯示成零。
- [ ] 若改動前端，依專案指示在本機服務啟動後於 `frontend/` 執行 `npm run build` 與 `npx playwright test`，記錄實際通過範圍。

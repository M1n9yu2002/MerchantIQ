# MerchantIQ — Phase 2.1 internationalisation

## Language contract

Supported locales are `en-GB` and `zh-TW`. A first-time visitor defaults to English regardless of browser language. The plain locale code is stored in `mqi-locale`; it is independent of the existing `mip-appearance` and `mip-sidebar-collapsed` preferences. Switching locale updates `html.lang`, the document title and description immediately without reload.

`messages.ts` defines an English source catalog and a Traditional Chinese `Record<keyof typeof enGB, string>`. This enforces complete keys at compile time. Browser tests also check non-empty translations and matching interpolation placeholders. `i18n.ts` owns the small subscribed locale store, interpolation and UI-message lookup. Components do not contain scattered English/Chinese conditional rendering. Language names use their own endonyms.

The root subscribes to the locale store, so existing component instances re-render while keeping page, filters, search, sort, pagination, chart selection and open order state. Query keys do not include the locale. A dedicated assertion verifies that switching language does not refetch analytical endpoints. Stable table-column keys preserve the originating focus target after an open order drawer is translated.

## Formats and source values

`Intl.NumberFormat` and `Intl.DateTimeFormat` use the current locale. Currency always remains BRL, with no GBP/TWD conversion. Date-only displays use the source calendar date rather than shifting naive source timestamps through the browser timezone. Numerical precision and cohort denominators are unchanged.

Known source status codes are given translated display labels without changing request values. Merchant IDs, source filenames, state abbreviations, database identifiers, hashes and exception names such as DivisionByZero remain original. Source check names receive human-readable labels in the interface while their original API evidence remains accessible. Technical Markdown is explicitly identified as an original English technical source, including Mermaid source; OpenAPI may remain English.

The catalog covers navigation, filters/presets, metrics/definitions, chart labels and inspection, table headers/pagination, search, merchant/order detail, evidence/rules, quality checks, loading/empty/errors, resource links and footer. Chinese wording uses Taiwanese analytics terms such as 商品交易總額、平均訂單金額、顧客留存率、履約與顧客體驗 and 來源資料警示. Chinese headings do not inherit excessive Latin tracking.

## Extending translations

Add an English UI message and its Chinese equivalent to the typed catalog. Use named interpolation placeholders such as `{v0}` rather than concatenating language-dependent sentences. Apply the existing `tr` helper at render time for source-dependent labels. Do not translate technical identity fields or source transactions. Re-run type checking, translation-coverage assertions and both-language viewport/accessibility checks.

The original Phase 1/2 screenshots are historical artifacts and are not relabelled. New MerchantIQ screenshots and interaction recordings are stored only under the Phase 2.1 documentation directory.

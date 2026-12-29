# MerchantIQ — Phase 2.1 interaction system

## Timing and implementation

Motion tokens in `tokens.css` define micro interactions (120ms), standard changes (200ms), layout (240ms) and drawer entrance (300ms). The shared easing is `cubic-bezier(.2,.7,.2,1)`. No motion dependency or numerical counter library is added.

Buttons have subtle hover and press feedback. Sidebar width and workspace margin use the same layout timing. Language menus enter with a short transform; page headings and freshly loaded metric strips use a restrained 3px entrance. Entire tables are not animated row by row. Expandable methodology and evidence content reveal as one section. Rows use hover/focus-within feedback, and chart points show the selected observation through size, outline, text and keyboard focus.

Text panels enter by translation without fading the entire text layer: an initial opacity animation could temporarily reduce contrast. Blur is confined to navigation and overlays, not large scrolling tables. Theme changes share semantic tokens; the initial document script restores appearance before application paint. Language and appearance preferences are independent.

## Drawer lifecycle

`useDismiss` retains a modal for a 280ms exit when dismissed normally. Escape, close and outside-click share that path. Reduced-motion closes immediately. Navigation is immediate and does not wait for an exit animation. Timers are cleared on unmount; rapid navigation is not blocked.

The native dialog provides modal semantics and background inertness. Focus is trapped at its boundaries and restored to the originating control; body scrolling is restored on unmount. Table column positions have stable keys across translation so the originating order link remains connected when the drawer language changes. The drawer scrolls independently, and mobile uses a full-screen view.

## Shared language and appearance menus

Language and appearance use the same `PreferenceMenu` component, button geometry, glass surface, checked-option highlight, check mark and entrance/exit styling. This replaces the native appearance select while retaining the existing system/light/dark preference and storage key. The labelled Language control supports expanded/collapsed sidebar layouts and a compact order-drawer variant. Menu items expose their checked language. Arrow keys, Home/End, Escape, outside click and focus return are supported. Menu items are reached through arrow keys rather than separate Tab stops; Tab leaves and dismisses the menu. Selecting a language updates the store immediately without navigating or resetting analytical state.

## Filters, charts and data states

Applied scope is encoded in the existing URL fields. Drafts require Apply. Removing a scope indicator changes that field immediately; removing a merchant ID returns to the merchant list while preserving other scope fields. Date presets remain anchored to the actual historical extract.

`useAPI` keeps request-key matching, abort and retry. Disabled monthly fallback requests do not fetch new data; switching locale never changes query keys. Pending filters do not present previous-scope values as current. Loading indicators, empty results, unavailable measures and service errors are separate in both languages. There are no fabricated fallback values.

Charts expose exact values through focus/hover, keyboard arrows, mobile observation selectors and data alternatives. Adaptive bucket choices are sourced from `/api/timeseries`; the original `/api/overview` contract still returns its unchanged monthly series. Single-bucket scopes show a summary. Selection and metric choice are retained on a language or appearance change.

Key Insights calculate comparisons and concentration over the complete selected scope on the backend. Unsupported prior coverage, non-positive baselines and the known sparse source tail suppress interpretive period changes. They do not modify the original facts, results or monitoring thresholds. There is no external LLM, chatbot, causal inference or predictive risk score.

## Performance and verification

The production build is used for the final interaction recordings. Runtime code adds no new library beyond existing React/Lucide; typed message resources are bundled locally. The verification report records actual build sizes, browser checks, console errors and a local frame-timing sample. A short local sample is not a universal device-performance guarantee. Reduced-motion and static alternatives preserve all functionality without animation.

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  SlidersHorizontal,
  X,
  Info,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import { defaults, type Filters } from "./api";
export const number = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(n);
export const money = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-GB", {
        style: "currency",
        currency: "BRL",
      }).format(n);
export const pct = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-GB", {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(n);
export const decimal = (n: number | null | undefined) =>
  n == null ? "—" : n.toFixed(2);
export const shortDate = (s: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(s.slice(0, 10) + "T00:00:00Z"));
export const monthLabel = (s: string) =>
  new Intl.DateTimeFormat("en-GB", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  }).format(new Date(s));
export function State({
  loading,
  error,
  children,
  retry,
}: {
  loading: boolean;
  error: string;
  children: ReactNode;
  retry?: () => void;
}) {
  if (loading)
    return (
      <div className="data-state" role="status">
        <LoaderCircle className="spinner" size={20} />
        <div>
          <strong>Loading data…</strong>
          <p>Updating this view for the selected scope.</p>
        </div>
      </div>
    );
  if (error)
    return (
      <div className="data-state error" role="alert">
        <Info size={20} />
        <div>
          <strong>Unable to load data.</strong>
          <p>{error}</p>
          {retry && <button onClick={retry}>Try again</button>}
        </div>
      </div>
    );
  return <>{children}</>;
}
export function Empty({
  children = "No records match these filters.",
}: {
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <Info size={22} />
      <p>{children}</p>
      <small>Try a wider historical period or reset the filters.</small>
    </div>
  );
}
export function PageHeading({
  title,
  description,
  children,
}: {
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}
export function Section({
  title,
  description,
  children,
  action,
  className = "",
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section className={"panel " + className}>
      <div className="section-heading">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
export function KPIs({
  items,
}: {
  items: {
    label: string;
    value: string;
    note?: string;
    trend?: number | null;
  }[];
}) {
  return (
    <div className="kpis">
      {items.map((x) => (
        <article
          className={"metric " + (x.value.length > 12 ? "metric-long" : "")}
          key={x.label}
        >
          <h2>{x.label}</h2>
          <strong>{x.value}</strong>
          {x.trend != null && <Growth value={x.trend} />}
          <small>{x.note ?? " "}</small>
        </article>
      ))}
    </div>
  );
}
export function Growth({ value }: { value: number | null }) {
  return value == null ? (
    <span className="muted" title="No positive prior-period GMV baseline">
      —<span className="sr-only"> No comparison baseline</span>
    </span>
  ) : (
    <span className={"growth " + (value < 0 ? "negative" : "positive")}>
      {value < 0 ? <ArrowDown size={12} /> : <ArrowUp size={12} />} {pct(value)}
    </span>
  );
}
export function Table<T>({
  rows,
  columns,
  keyOf,
  empty,
  caption,
}: {
  rows: T[];
  columns: {
    title: string;
    render: (r: T) => ReactNode;
    numeric?: boolean;
    className?: string;
  }[];
  keyOf: (r: T) => string;
  empty?: string;
  caption?: string;
}) {
  return rows.length ? (
    <div
      className="table-scroll"
      tabIndex={0}
      role="region"
      aria-label={caption ?? "Scrollable data table"}
    >
      <table>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                scope="col"
                className={(c.numeric ? "numeric " : "") + (c.className ?? "")}
                key={c.title}
              >
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={keyOf(r)}>
              {columns.map((c) => (
                <td
                  className={
                    (c.numeric ? "numeric " : "") + (c.className ?? "")
                  }
                  key={c.title}
                >
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty>{empty ?? "No records match these filters."}</Empty>
  );
}
export function Pager({
  offset,
  total,
  onChange,
  size = 50,
  onSize,
}: {
  offset: number;
  total: number;
  onChange: (x: number) => void;
  size?: number;
  onSize?: (n: number) => void;
}) {
  return (
    <div className="pager">
      <span>
        {total
          ? `${number(offset + 1)}–${number(Math.min(offset + size, total))} of ${number(total)}`
          : "No results"}
      </span>
      {onSize && (
        <label>
          Rows per page
          <select
            aria-label="Rows per page"
            value={size}
            onChange={(e) => onSize(Number(e.target.value))}
          >
            {[25, 50, 100].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
      <button
        disabled={!offset}
        onClick={() => onChange(Math.max(0, offset - size))}
      >
        <ChevronLeft size={14} />
        Previous
      </button>
      <button
        disabled={offset + size >= total}
        onClick={() => onChange(offset + size)}
      >
        Next
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
export function CopyID({
  id,
  label = "identifier",
}: {
  id: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <div className="copy-id">
      <code title={id}>{id}</code>
      <button
        className="icon-button"
        aria-label={"Copy " + label}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(id);
            setCopied(true);
          } catch {
            setFailed(true);
          }
        }}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied
          ? "Copied"
          : failed
            ? "Copy unavailable. Select and copy the full identifier."
            : ""}
      </span>
    </div>
  );
}
export function Dialog({
  label,
  onClose,
  children,
  className = "",
}: {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const origin = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    el.showModal();
    return () => {
      el.close();
      document.body.style.overflow = overflow;
      if (origin?.isConnected) origin.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const items = [
          ...e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
          ),
        ].filter((el) => el.getClientRects().length);
        if (!items.length) {
          e.preventDefault();
          return;
        }
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const box = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            onClose();
        }
      }}
    >
      {children}
    </dialog>
  );
}
export function FilterBar({
  value,
  states,
  onApply,
  onReset,
  bounds = defaults,
}: {
  value: Filters;
  states: string[];
  onApply: (f: Filters) => void;
  onReset: () => void;
  bounds?: { start: string; end: string };
}) {
  const [draft, setDraft] = useState(value),
    [open, setOpen] = useState(false);
  useEffect(() => setDraft(value), [value]);
  const set = (k: keyof Filters, v: string) => setDraft({ ...draft, [k]: v });
  const active = [
    value.start !== bounds.start || value.end !== bounds.end
      ? `${shortDate(value.start)} – ${shortDate(value.end)}`
      : "Full source history",
    value.state && `State: ${value.state}`,
    value.status &&
      `Status: ${value.status === "canceled" ? "cancelled" : value.status}`,
    value.merchant && `Merchant: ${value.merchant.slice(0, 8)}…`,
  ].filter(Boolean);
  return (
    <div className="filter-wrap">
      <div className="filter-summary">
        <span className="filter-caption">
          <SlidersHorizontal size={15} />
          Scope
        </span>
        <span className="active-filters" aria-label="Active filters">
          {active.join(" · ")}
        </span>
        <button
          className="mobile-filter-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="filter-form"
        >
          Filters
          <SlidersHorizontal size={15} />
        </button>
      </div>
      <form
        id="filter-form"
        className={"filters " + (open ? "filters-open" : "")}
        onSubmit={(e) => {
          e.preventDefault();
          onApply(draft);
        }}
      >
        <label>
          Historical period
          <select
            aria-label="Historical period preset"
            value="custom"
            onChange={(e) => {
              const v = e.target.value;
              if (v === "full")
                setDraft({ ...draft, start: bounds.start, end: bounds.end });
              if (v === "august")
                setDraft({ ...draft, start: "2018-08-01", end: "2018-08-31" });
              if (v === "year")
                setDraft({ ...draft, start: "2018-01-01", end: "2018-08-31" });
            }}
          >
            <option value="custom">Custom dates</option>
            <option value="full">Full source history</option>
            <option value="august">August 2018</option>
            <option value="year">Jan–Aug 2018</option>
          </select>
        </label>
        <label>
          Purchase / cohort start
          <input
            required
            type="date"
            value={draft.start}
            max={draft.end}
            onChange={(e) => set("start", e.target.value)}
          />
        </label>
        <label>
          End (inclusive)
          <input
            required
            type="date"
            value={draft.end}
            min={draft.start}
            onChange={(e) => set("end", e.target.value)}
          />
        </label>
        <label>
          Merchant state
          <select
            aria-label="Merchant state"
            value={draft.state}
            onChange={(e) => set("state", e.target.value)}
          >
            <option value="">All states</option>
            {states.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Order status
          <select
            aria-label="Order status"
            value={draft.status}
            onChange={(e) => set("status", e.target.value)}
          >
            <option value="">All statuses</option>
            {[
              "delivered",
              "shipped",
              "canceled",
              "unavailable",
              "invoiced",
              "processing",
              "created",
              "approved",
            ].map((s) => (
              <option value={s} key={s}>
                {s === "canceled"
                  ? "Cancelled"
                  : s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </label>
        <div className="filter-actions">
          <button className="primary" type="submit">
            Apply filters
          </button>
          <button type="button" onClick={onReset}>
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}

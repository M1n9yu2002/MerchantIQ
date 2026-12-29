import { useEffect, useState, type ReactNode } from "react";
import { type Filters } from "./api";
export const number = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
export const money = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "BRL",
      }).format(n);
export const pct = (n: number | null | undefined) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en-US", {
        style: "percent",
        maximumFractionDigits: 1,
      }).format(n);
export const decimal = (n: number | null | undefined) =>
  n == null ? "—" : n.toFixed(2);
export function State({
  loading,
  error,
  children,
}: {
  loading: boolean;
  error: string;
  children: ReactNode;
}) {
  return loading ? (
    <p role="status" className="notice">
      Loading data…
    </p>
  ) : error ? (
    <p role="alert" className="error">
      Unable to load data. {error}
    </p>
  ) : (
    <>{children}</>
  );
}
export function KPIs({
  items,
}: {
  items: { label: string; value: string; note?: string }[];
}) {
  return (
    <div className="kpis">
      {items.map((x) => (
        <article className="card" key={x.label}>
          <div className="eyebrow">{x.label}</div>
          <strong>{x.value}</strong>
          {x.note && <small>{x.note}</small>}
        </article>
      ))}
    </div>
  );
}
export function Table<T>({
  rows,
  columns,
  keyOf,
  empty = "No records match these filters.",
}: {
  rows: T[];
  columns: { title: string; render: (r: T) => ReactNode }[];
  keyOf: (r: T) => string;
  empty?: string;
}) {
  return rows.length ? (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.title}>{c.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={keyOf(r)}>
              {columns.map((c) => (
                <td key={c.title}>{c.render(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="notice">{empty}</p>
  );
}
export function Pager({
  offset,
  total,
  onChange,
}: {
  offset: number;
  total: number;
  onChange: (x: number) => void;
}) {
  return (
    <div className="pager">
      <span>
        {total
          ? `${number(offset + 1)}–${number(Math.min(offset + 50, total))} of ${number(total)}`
          : "No results"}
      </span>
      <button
        disabled={!offset}
        onClick={() => onChange(Math.max(0, offset - 50))}
      >
        Previous
      </button>
      <button
        disabled={offset + 50 >= total}
        onClick={() => onChange(offset + 50)}
      >
        Next
      </button>
    </div>
  );
}
export function FilterBar({
  value,
  states,
  onApply,
  onReset,
}: {
  value: Filters;
  states: string[];
  onApply: (f: Filters) => void;
  onReset: () => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const set = (k: keyof Filters, v: string) => setDraft({ ...draft, [k]: v });
  return (
    <form
      className="filters card"
      onSubmit={(e) => {
        e.preventDefault();
        onApply(draft);
      }}
    >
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
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
      <button className="primary" type="submit">
        Apply filters
      </button>
      <button type="button" onClick={onReset}>
        Reset
      </button>
      {value.merchant && (
        <small className="filter-scope">Merchant: {value.merchant}</small>
      )}
    </form>
  );
}

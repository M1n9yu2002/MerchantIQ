import { useState } from "react";
import { Empty, Table, number, pct } from "../components";
export function BarChart({
  rows,
  label,
}: {
  rows: { label: string; value: number; missing?: boolean }[];
  label: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const total = rows.reduce((n, r) => n + r.value, 0),
    max = Math.max(...rows.map((r) => r.value), 1);
  return rows.length ? (
    <>
      <ul className="bar-chart" aria-label={label}>
        {rows.map((r, i) => (
          <li key={r.label}>
            <button
              onFocus={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className={"bar-row " + (r.missing ? "bar-missing" : "")}
              aria-label={`${r.label}: ${number(r.value)} orders, ${pct(total ? r.value / total : 0)}`}
            >
              <span className="bar-label">{r.label}</span>
              <span className="bar-track">
                <span style={{ width: `${(r.value / max) * 100}%` }} />
              </span>
              <strong>{number(r.value)}</strong>
            </button>
          </li>
        ))}
      </ul>
      <div className="chart-inspector" aria-live="polite">
        {active === null
          ? "Focus or hover a bar to inspect its share."
          : `${rows[active].label}: ${number(rows[active].value)} of ${number(total)} (${pct(total ? rows[active].value / total : 0)})`}
      </div>
      <details className="data-details">
        <summary>{label} data table</summary>
        <Table
          rows={rows}
          keyOf={(r) => r.label}
          caption={label}
          columns={[
            { title: "Category", render: (r) => r.label },
            {
              title: "Orders / merchants",
              numeric: true,
              render: (r) => number(r.value),
            },
          ]}
        />
      </details>
    </>
  ) : (
    <Empty />
  );
}

import { tr } from "../i18n";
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
      <ul className="bar-chart" aria-label={tr(label)}>
        {rows.map((r, i) => (
          <li key={r.label}>
            <button
              onFocus={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className={"bar-row " + (r.missing ? "bar-missing" : "")}
              aria-label={
                tr(r.label) +
                ": " +
                tr("{v0} orders, {v1}", {
                  v0: number(r.value),
                  v1: pct(total ? r.value / total : 0),
                })
              }
            >
              <span className="bar-label">{tr(r.label)}</span>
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
          ? tr("Focus or hover a bar to inspect its share.")
          : tr("{v0}: {v1} of {v2} ({v3})", {
              v0: tr(rows[active].label),
              v1: number(rows[active].value),
              v2: number(total),
              v3: pct(total ? rows[active].value / total : 0),
            })}
      </div>
      <details className="data-details">
        <summary>
          {tr(label)} {tr("data table")}{" "}
        </summary>
        <Table
          rows={rows}
          keyOf={(r) => r.label}
          caption={label}
          columns={[
            { title: tr("Category"), render: (r) => r.label },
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

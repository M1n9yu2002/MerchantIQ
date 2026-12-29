import { useId, useRef, useState, useLayoutEffect } from "react";
import { type Filters, type Trend, defaults } from "../api";
import {
  Empty,
  Table,
  money,
  number,
  monthLabel,
  Section,
} from "../components";
const index = (s: string) =>
  Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;
export function TrendChart({
  rows,
  filters,
  title = "Monthly performance",
}: {
  rows: Trend[];
  filters: Filters;
  title?: string;
}) {
  const [metric, setMetric] = useState<"gmv" | "orders">("gmv"),
    [active, setActive] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(960);
  useLayoutEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setWidth(Math.max(280, el.clientWidth)),
    );
    observer.observe(el);
    setWidth(Math.max(280, el.clientWidth));
    return () => observer.disconnect();
  }, [rows.length]);
  const id = useId();
  const format = metric === "gmv" ? money : number;
  const maximum = Math.max(...rows.map((r) => r[metric]), 1);
  const top =
    (Math.ceil((maximum / 10 ** Math.floor(Math.log10(maximum))) * 5) *
      10 ** Math.floor(Math.log10(maximum))) /
    5;
  const x = (i: number) =>
    56 +
    ((index(rows[i].month) - index(rows[0].month)) /
      Math.max(index(rows[rows.length - 1].month) - index(rows[0].month), 1)) *
      (width - 84);
  const y = (v: number) => 246 - (v / top) * 212;
  const partial = (r: Trend) =>
    (r.month.slice(0, 7) === filters.start.slice(0, 7) &&
      filters.start.slice(-2) !== "01") ||
    (r.month.slice(0, 7) === filters.end.slice(0, 7) &&
      Number(filters.end.slice(-2)) <
        new Date(
          Number(filters.end.slice(0, 4)),
          Number(filters.end.slice(5, 7)),
          0,
        ).getDate());
  const flag = (r: Trend) =>
    [
      r.orders < 30 ? "Sparse: fewer than 30 eligible orders" : null,
      r.month.slice(0, 7) === defaults.end.slice(0, 7)
        ? "Incomplete source month"
        : partial(r)
          ? "Partial selected month"
          : null,
    ]
      .filter(Boolean)
      .join(" · ");
  const selected = active === null ? null : rows[active];
  let line = "";
  rows.forEach((r, i) => {
    line += `${i === 0 || r.orders < 30 || rows[i - 1].orders < 30 || index(r.month) - index(rows[i - 1].month) > 1 ? "M" : "L"}${x(i)},${y(r[metric])} `;
  });
  return (
    <Section
      title={title}
      description="Purchase month · nominal BRL · eligible orders"
      action={
        <label className="inline-label">
          Measure
          <select
            aria-label="Chart metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as "gmv" | "orders")}
          >
            <option value="gmv">GMV</option>
            <option value="orders">Eligible orders</option>
          </select>
        </label>
      }
    >
      {rows.length ? (
        <>
          <label className="chart-month-select inline-label">
            Inspect month
            <select
              aria-label="Inspect chart month"
              value={active ?? ""}
              onChange={(e) =>
                setActive(e.target.value === "" ? null : Number(e.target.value))
              }
            >
              <option value="">Select a month</option>
              {rows.map((r, i) => (
                <option key={r.month} value={i}>
                  {monthLabel(r.month)}
                </option>
              ))}
            </select>
          </label>
          <div className="chart-inspector" aria-live="polite">
            {selected ? (
              <>
                <strong>{monthLabel(selected.month)}</strong>
                <span>{format(selected[metric])}</span>
                {flag(selected) && (
                  <span className="warning-text">{flag(selected)}</span>
                )}
              </>
            ) : (
              <span>
                Hover a point or use Tab and arrow keys to inspect values.
              </span>
            )}
          </div>
          <div
            ref={chartRef}
            className="trend-chart"
            tabIndex={0}
            role="region"
            aria-label="Monthly chart"
          >
            <svg
              ref={ref}
              viewBox={`0 0 ${width} 296`}
              role="group"
              aria-label={`${metric === "gmv" ? "Monthly GMV in BRL" : "Monthly eligible orders"} chart`}
              aria-describedby={id}
            >
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <g key={t}>
                  <line
                    x1="56"
                    x2={width - 28}
                    y1={y(top * t)}
                    y2={y(top * t)}
                    className="chart-grid"
                  />
                  <text
                    x="46"
                    y={y(top * t) + 4}
                    textAnchor="end"
                    className="chart-axis"
                  >
                    {metric === "gmv"
                      ? `${top * t >= 1e6 ? ((top * t) / 1e6).toFixed(1) + "m" : top * t >= 1000 ? number((top * t) / 1000) + "k" : number(top * t)}`
                      : number(top * t)}
                  </text>
                </g>
              ))}
              <text x="56" y="15" className="chart-unit">
                {metric === "gmv" ? "BRL" : "Orders"}
              </text>
              <path d={line} className="chart-line" />
              {rows.map((r, i) => (
                <g key={r.month}>
                  {(i === 0 ||
                    i === rows.length - 1 ||
                    i %
                      Math.max(
                        1,
                        Math.ceil(rows.length / (width < 500 ? 3 : 6)),
                      ) ===
                      0) && (
                    <text
                      x={x(i)}
                      y="278"
                      textAnchor="middle"
                      className="chart-axis"
                    >
                      {monthLabel(r.month)}
                    </text>
                  )}
                  <circle
                    data-point
                    data-month={r.month}
                    data-value={r[metric]}
                    cx={x(i)}
                    cy={y(r[metric])}
                    r={active === i ? 6 : 4}
                    className={
                      "chart-point " + (flag(r) ? "chart-point-sparse" : "")
                    }
                    tabIndex={i === (active ?? 0) ? 0 : -1}
                    role="button"
                    aria-label={`${monthLabel(r.month)}: ${format(r[metric])}${flag(r) ? ". " + flag(r) : ""}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onKeyDown={(e) => {
                      if (
                        ["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                          e.key,
                        )
                      ) {
                        e.preventDefault();
                        const n =
                          e.key === "Home"
                            ? 0
                            : e.key === "End"
                              ? rows.length - 1
                              : Math.max(
                                  0,
                                  Math.min(
                                    rows.length - 1,
                                    i + (e.key === "ArrowRight" ? 1 : -1),
                                  ),
                                );
                        setActive(n);
                        (
                          ref.current?.querySelectorAll("[data-point]")[
                            n
                          ] as SVGElement
                        )?.focus();
                      }
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActive(i);
                      }
                      if (e.key === "Escape") {
                        setActive(null);
                      }
                    }}
                  >
                    <title>
                      {monthLabel(r.month)}: {format(r[metric])}
                    </title>
                  </circle>
                </g>
              ))}
            </svg>
          </div>
          <p className="chart-note" id={id}>
            Hollow markers flag sparse or partial periods. Sparse points are not
            connected to the trend line. Missing source months are gaps, not
            zeros. September–October 2018 is a sparse source tail; do not
            interpret it as a business decline.
          </p>
          <details className="data-details">
            <summary>Monthly data table</summary>
            <Table
              caption="Monthly performance data"
              rows={rows}
              keyOf={(r) => r.month}
              columns={[
                { title: "Month", render: (r) => monthLabel(r.month) },
                {
                  title: "GMV (BRL)",
                  numeric: true,
                  render: (r) => money(r.gmv),
                },
                {
                  title: "Eligible orders",
                  numeric: true,
                  render: (r) => number(r.orders),
                },
                {
                  title: "Source context",
                  render: (r) => flag(r) || "Observed",
                },
              ]}
            />
          </details>
        </>
      ) : (
        <Empty />
      )}
    </Section>
  );
}

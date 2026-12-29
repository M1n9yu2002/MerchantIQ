import { tr, getLocale } from "../i18n";
import { useId, useRef, useState, useLayoutEffect } from "react";
import { type Filters, type Trend, defaults, useAPI, params } from "../api";
import {
  Empty,
  Table,
  money,
  number,
  monthLabel,
  Section,
  State,
  shortDate,
} from "../components";
const index = (s: string) =>
  Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;
export function TrendChart({
  rows: monthlyRows,
  filters,
  title,
}: {
  rows: Trend[];
  filters: Filters;
  title?: string;
}) {
  const [metric, setMetric] = useState<"gmv" | "orders">("gmv"),
    [active, setActive] = useState<number | null>(null);
  const [choice, setChoice] = useState<"auto" | "day" | "week" | "month">(
    "auto",
  );
  const days =
    (Date.parse(filters.end) - Date.parse(filters.start)) / 86400000 + 1;
  const grain =
    choice === "auto"
      ? days <= 62
        ? "day"
        : days <= 366
          ? "week"
          : "month"
      : choice;
  const series = useAPI<{
    rows: { period: string; gmv: number; orders: number }[];
  }>(`timeseries?${params(filters)}&grain=${grain}`, grain !== "month");
  const rows: Trend[] =
    grain === "month"
      ? monthlyRows
      : (series.data?.rows.map((r) => ({
          month: r.period,
          gmv: r.gmv,
          orders: r.orders,
        })) ?? []);
  const periodLabel = (date: string) =>
    grain === "month" ? monthLabel(date) : shortDate(date);
  const axisLabel = (date: string) =>
    grain === "month"
      ? monthLabel(date)
      : new Intl.DateTimeFormat(getLocale(), {
          day: "numeric",
          month: "short",
          timeZone: "UTC",
        }).format(new Date(date + "T00:00:00Z"));
  const resolvedTitle =
    title ??
    tr(
      grain === "day"
        ? "Daily performance"
        : grain === "week"
          ? "Weekly performance"
          : "Monthly performance",
    );
  const step = grain === "day" ? 1 : grain === "week" ? 7 : 32;
  const dayIndex = (date: string) => Date.parse(date) / 86400000;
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
    ((dayIndex(rows[i].month) - dayIndex(rows[0].month)) /
      Math.max(
        dayIndex(rows[rows.length - 1].month) - dayIndex(rows[0].month),
        1,
      )) *
      (width - 84);
  const y = (v: number) => 246 - (v / top) * 212;
  const partial = (r: Trend) =>
    grain !== "month"
      ? grain === "week" &&
        (r.month < filters.start ||
          dayIndex(r.month) + 6 > dayIndex(filters.end))
      : (r.month.slice(0, 7) === filters.start.slice(0, 7) &&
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
      r.orders < 30 ? tr("Sparse: fewer than 30 eligible orders") : null,
      grain === "week"
        ? tr(
            partial(r)
              ? "Partial selected week"
              : r.month < defaults.start ||
                  dayIndex(r.month) + 6 > dayIndex(defaults.end)
                ? "Partial source week"
                : "Full selected week",
          )
        : partial(r)
          ? tr(
              grain === "month"
                ? "Partial selected month"
                : "Partial selected period",
            )
          : null,
      r.month.slice(0, 7) === defaults.end.slice(0, 7)
        ? tr("Incomplete source month")
        : null,
      Math.min(
        dayIndex(r.month) + (grain === "week" ? 6 : 0),
        dayIndex(filters.end),
      ) >= dayIndex("2018-09-01")
        ? tr("Limited source coverage")
        : null,
    ]
      .filter(Boolean)
      .join(" · ");
  const selected = active === null ? null : rows[active];
  let line = "";
  rows.forEach((r, i) => {
    line += `${i === 0 || r.orders < 30 || rows[i - 1].orders < 30 || dayIndex(r.month) - dayIndex(rows[i - 1].month) > step ? "M" : "L"}${x(i)},${y(r[metric])} `;
  });
  return (
    <Section
      title={resolvedTitle}
      description={tr(
        grain === "month"
          ? "Purchase month · nominal BRL · eligible orders"
          : grain === "week"
            ? "Purchase week (Monday–Sunday) · nominal BRL · eligible orders"
            : "Purchase day · nominal BRL · eligible orders",
      )}
      action={
        <div className="chart-controls">
          <label className="inline-label">
            {tr("Temporal granularity")}
            <select
              aria-label={tr("Temporal granularity")}
              value={choice}
              onChange={(e) => {
                setChoice(e.target.value as typeof choice);
                setActive(null);
              }}
            >
              {(["auto", "day", "week", "month"] as const).map((g) => (
                <option key={g} value={g}>
                  {tr(
                    {
                      auto: "Automatic",
                      day: "Day",
                      week: "Week",
                      month: "Month",
                    }[g],
                  )}
                </option>
              ))}
            </select>
          </label>
          <label className="inline-label">
            {tr("Measure")}{" "}
            <select
              aria-label={tr("Chart metric")}
              value={metric}
              onChange={(e) => setMetric(e.target.value as "gmv" | "orders")}
            >
              <option value="gmv">{tr("GMV")} </option>
              <option value="orders">{tr("Eligible orders")} </option>
            </select>
          </label>
        </div>
      }
    >
      <State {...series}>
        {rows.length === 1 ? (
          <div className="single-observation">
            <span>
              {tr("One observed period")} · {periodLabel(rows[0].month)}
            </span>
            <strong>{format(rows[0][metric])}</strong>
            <p>{tr("A single observation is a summary, not a trend.")}</p>
            {flag(rows[0]) && <p className="chart-note">{flag(rows[0])}</p>}
            <Table
              caption={tr("Trend data table")}
              rows={rows}
              keyOf={(r) => r.month}
              columns={[
                { title: tr("Period"), render: (r) => periodLabel(r.month) },
                {
                  title: tr("GMV (BRL)"),
                  render: (r) => money(r.gmv),
                  numeric: true,
                },
                {
                  title: tr("Eligible orders"),
                  render: (r) => number(r.orders),
                  numeric: true,
                },
              ]}
            />
          </div>
        ) : rows.length ? (
          <>
            <label className="chart-month-select inline-label">
              {tr(grain === "month" ? "Inspect month" : "Inspect observation")}{" "}
              <select
                aria-label={tr(
                  grain === "month"
                    ? "Inspect chart month"
                    : "Inspect observation",
                )}
                value={active ?? ""}
                onChange={(e) =>
                  setActive(
                    e.target.value === "" ? null : Number(e.target.value),
                  )
                }
              >
                <option value="">
                  {tr(
                    grain === "month"
                      ? "Select a month"
                      : "Select an observation",
                  )}{" "}
                </option>
                {rows.map((r, i) => (
                  <option key={r.month} value={i}>
                    {periodLabel(r.month)}
                  </option>
                ))}
              </select>
            </label>
            <div className="chart-inspector" aria-live="polite">
              {selected ? (
                <>
                  <strong>{periodLabel(selected.month)}</strong>
                  <span>{format(selected[metric])}</span>
                  {flag(selected) && (
                    <span className="warning-text">{flag(selected)}</span>
                  )}
                </>
              ) : (
                <span>
                  {tr(
                    "Hover a point or use Tab and arrow keys to inspect values.",
                  )}{" "}
                </span>
              )}
            </div>
            <div
              ref={chartRef}
              className="trend-chart"
              tabIndex={0}
              role="region"
              aria-label={tr(
                grain === "month" ? "Monthly chart" : "Observed periods",
              )}
            >
              <svg
                ref={ref}
                viewBox={`0 0 ${width} 296`}
                role="group"
                aria-label={`${metric === "gmv" ? tr("Monthly GMV in BRL") : tr("Monthly eligible orders")} ${tr("chart")}`}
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
                  {metric === "gmv" ? "BRL" : tr("Orders")}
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
                        data-axis-tick
                        textAnchor="middle"
                        className="chart-axis"
                      >
                        {axisLabel(r.month)}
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
                      aria-label={`${periodLabel(r.month)}: ${format(r[metric])}${flag(r) ? ". " + flag(r) : ""}`}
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
                        {periodLabel(r.month)}: {format(r[metric])}
                      </title>
                    </circle>
                  </g>
                ))}
              </svg>
            </div>
            <p className="chart-note" id={id}>
              {tr(
                "Hollow markers flag sparse or partial periods. Sparse points are not connected to the trend line. Missing source months are gaps, not zeros. September–October 2018 is a sparse source tail; do not interpret it as a business decline.",
              )}{" "}
            </p>
            <details className="data-details">
              <summary>
                {tr(
                  grain === "month" ? "Monthly data table" : "Trend data table",
                )}{" "}
              </summary>
              <Table
                caption={tr(
                  grain === "month"
                    ? "Monthly performance data"
                    : "Trend data table",
                )}
                rows={rows}
                keyOf={(r) => r.month}
                columns={[
                  {
                    title: tr(grain === "month" ? "Month" : "Period"),
                    render: (r) => periodLabel(r.month),
                  },
                  {
                    title: tr("GMV (BRL)"),
                    numeric: true,
                    render: (r) => money(r.gmv),
                  },
                  {
                    title: tr("Eligible orders"),
                    numeric: true,
                    render: (r) => number(r.orders),
                  },
                  {
                    title: tr("Source context"),
                    render: (r) => flag(r) || tr("Observed"),
                  },
                ]}
              />
            </details>
          </>
        ) : (
          <Empty />
        )}
      </State>
    </Section>
  );
}

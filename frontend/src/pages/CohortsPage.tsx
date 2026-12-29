import { tr, getLocale } from "../i18n";
import { useRef, useState } from "react";
import { useAPI, params, type Filters, type Cohorts } from "../api";
import {
  State,
  KPIs,
  number,
  pct,
  PageHeading,
  Section,
  Empty,
  monthLabel,
} from "../components";
const retentionRate = (value: number) =>
  value > 0 && value < 0.0001
    ? "<0.01%"
    : new Intl.NumberFormat(getLocale(), {
        style: "percent",
        maximumFractionDigits: 2,
      }).format(value);
const monthIndex = (s: string) =>
  Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;
export function CohortsPage({ filters }: { filters: Filters }) {
  const r = useAPI<Cohorts>("cohorts?" + params(filters));
  const d = r.data;
  const [selected, setSelected] = useState<{
    cohort: string;
    month: number;
    count: number;
    size: number;
  } | null>(null);
  const [focus, setFocus] = useState("");
  const table = useRef<HTMLTableElement>(null);
  const cohorts = d ? [...new Set(d.rows.map((r) => r.cohort))] : [];
  const max =
    d && cohorts.length ? monthIndex(d.cutoff) - monthIndex(cohorts[0]) : 0;
  return (
    <>
      <PageHeading
        title={tr("Customer cohorts & repeat purchase")}
        description={tr(
          "Follow first observed purchases and subsequent activity within the selected scope.",
        )}
      />
      <State {...r}>
        {d && (
          <>
            <KPIs
              items={[
                {
                  label: tr("Cohort customers"),
                  value: number(d.summary.customers),
                  note: "Distinct customer_unique_id",
                },
                {
                  label: tr("Repeat customers"),
                  value: number(d.summary.repeat_customers),
                  note: tr("At least two eligible orders in scope"),
                },
                {
                  label: tr("Repeat purchase rate"),
                  value: pct(d.summary.repeat_rate),
                  note: tr("Observed through the dataset cutoff"),
                },
              ]}
            />
            <Section
              title={tr("Monthly customer retention")}
              description={tr(
                "Active customers / cohort size · observed through {v0}",
                { v0: d.cutoff },
              )}
            >
              <div className="heatmap-legend">
                <span>{tr("Retention after M0")} </span>
                {[
                  ["0", "0%"],
                  ["1", "≤0.1%"],
                  ["2", "≤0.5%"],
                  ["3", "≤1%"],
                  ["4", ">1%"],
                ].map(([c, l]) => (
                  <span key={c}>
                    <i className={"heat-" + c} />
                    {l}
                  </span>
                ))}
                <span>
                  <i className="unobserved" />
                  {tr("Unobserved")}{" "}
                </span>
              </div>
              <div className="chart-inspector" aria-live="polite">
                {selected ? (
                  <>
                    <strong>
                      {monthLabel(selected.cohort)} ·{" "}
                      {tr("Retention month {v0}", { v0: selected.month })}
                    </strong>
                    <span>
                      {number(selected.count)} / {number(selected.size)}{" "}
                      {tr("customers (")}{" "}
                      {retentionRate(selected.count / selected.size)})
                    </span>
                  </>
                ) : (
                  <span>
                    {tr(
                      "Hover or focus a cell for counts. Use arrow keys to explore the heatmap.",
                    )}{" "}
                  </span>
                )}
              </div>
              {cohorts.length ? (
                <div
                  className="table-scroll heatmap-scroll"
                  role="region"
                  aria-label={tr("Scrollable customer retention heatmap")}
                  tabIndex={0}
                >
                  <table ref={table} className="cohort">
                    <caption className="sr-only">
                      {tr(
                        "Monthly customer retention, including distinct active counts, cohort sizes and observation status",
                      )}{" "}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col" className="sticky-id">
                          {tr("Cohort")}{" "}
                        </th>
                        <th scope="col">{tr("Customer count")} </th>
                        <th scope="col" className="baseline">
                          {tr("M0 · baseline")}{" "}
                        </th>
                        {Array.from({ length: max }, (_, i) => (
                          <th scope="col" key={i}>
                            {tr("Retention month {v0}", { v0: i + 1 })}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {cohorts.map((c, row) => {
                        const cells = d.rows.filter((r) => r.cohort === c),
                          size =
                            cells.find((r) => r.month_number === 0)
                              ?.customers ?? 0;
                        return (
                          <tr key={c}>
                            <th scope="row" className="sticky-id">
                              {monthLabel(c)}
                            </th>
                            <td className="numeric">{number(size)}</td>
                            <td
                              className="baseline"
                              title={tr("{v0} initial purchasers", {
                                v0: size,
                              })}
                            >
                              100%
                            </td>
                            {Array.from({ length: max }, (_, j) => {
                              const i = j + 1,
                                future =
                                  monthIndex(c) + i > monthIndex(d.cutoff),
                                n =
                                  cells.find((r) => r.month_number === i)
                                    ?.customers ?? 0,
                                rate = n / size,
                                key = `${row}:${i}`;
                              const level =
                                rate === 0
                                  ? 0
                                  : rate <= 0.001
                                    ? 1
                                    : rate <= 0.005
                                      ? 2
                                      : rate <= 0.01
                                        ? 3
                                        : 4;
                              const pick = () => {
                                setSelected({
                                  cohort: c,
                                  month: i,
                                  count: n,
                                  size,
                                });
                                setFocus(key);
                              };
                              return (
                                <td
                                  key={i}
                                  className={
                                    future ? "unobserved" : "heat-" + level
                                  }
                                >
                                  {future ? (
                                    <span
                                      aria-label={tr("Unobserved future month")}
                                    >
                                      —
                                    </span>
                                  ) : (
                                    <button
                                      data-cell={key}
                                      data-count={n}
                                      data-size={size}
                                      tabIndex={
                                        key === (focus || "0:1") ? 0 : -1
                                      }
                                      aria-label={tr(
                                        "{v0}, month {v1}: {v2} of {v3} customers, {v4}",
                                        {
                                          v0: monthLabel(c),
                                          v1: i,
                                          v2: n,
                                          v3: size,
                                          v4: retentionRate(rate),
                                        },
                                      )}
                                      onFocus={pick}
                                      onMouseEnter={pick}
                                      onClick={pick}
                                      onKeyDown={(e) => {
                                        if (
                                          ![
                                            "ArrowRight",
                                            "ArrowLeft",
                                            "ArrowUp",
                                            "ArrowDown",
                                            "Home",
                                            "End",
                                          ].includes(e.key)
                                        )
                                          return;
                                        e.preventDefault();
                                        let nr = row,
                                          ni = i;
                                        if (e.key === "ArrowUp") nr--;
                                        if (e.key === "ArrowDown") nr++;
                                        if (e.key === "ArrowRight") ni++;
                                        if (e.key === "ArrowLeft") ni--;
                                        if (e.key === "Home") ni = 1;
                                        if (e.key === "End")
                                          ni =
                                            monthIndex(d.cutoff) -
                                            monthIndex(c);
                                        table.current
                                          ?.querySelector<HTMLButtonElement>(
                                            `[data-cell="${Math.max(0, Math.min(cohorts.length - 1, nr))}:${Math.max(1, ni)}"]`,
                                          )
                                          ?.focus();
                                      }}
                                    >
                                      {n === 0 ? "0%" : retentionRate(rate)}
                                    </button>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Empty>{tr("No cohort customers match these filters.")} </Empty>
              )}
              <p className="chart-note">
                {tr(
                  "Month 0 is the initial-purchase baseline, shown separately from the retention scale. A printed 0% is observed with no purchase; a hatched dash is a future, unobserved month. The final source month is incomplete. Recent cohorts have less time to repeat.",
                )}{" "}
              </p>
            </Section>
            <details className="method-note">
              <summary>
                {tr("Cohort definitions & observation window")}{" "}
              </summary>
              <p>
                {tr(
                  "Customer identity uses customer_unique_id. Cohort is the first eligible purchase within the selected merchant, state and status scope over all source history. Date filters select cohort entry dates; subsequent activity continues through",
                )}{" "}
                {d.cutoff}
                {tr(
                  ". Partial-month entry filters produce partial cohorts.",
                )}{" "}
              </p>
              <p>
                {tr(
                  "Multiple orders in one month count as a repeat purchase, but the retention cell counts that customer once. These are first observed purchases in this scope, not necessarily first-ever purchases. Rates are not adjusted for right-censoring.",
                )}{" "}
              </p>
            </details>
          </>
        )}
      </State>
    </>
  );
}

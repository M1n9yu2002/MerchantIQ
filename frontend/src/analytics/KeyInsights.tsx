import { tr } from "../i18n";
import { useAPI, params, type Filters } from "../api";
import {
  State,
  Section,
  money,
  number,
  pct,
  Growth,
  shortDate,
} from "../components";
type Facts = {
  gmv: number;
  orders: number;
  all_orders: number;
  delivery_observed: number;
  late_orders: number;
  late_rate: number | null;
};
type Insights = {
  current: Facts;
  previous: Facts;
  period: { start: string; end: string };
  comparison: {
    start: string;
    end: string;
    available: boolean;
    unavailable_reason: string | null;
  };
  gmv_change: number | null;
  orders_change: number | null;
  concentration: {
    top_n: number;
    gmv: number;
    share: number | null;
    merchants: { merchant_id: string; gmv: number }[];
  };
};
export function KeyInsights({ filters }: { filters: Filters }) {
  const request = useAPI<Insights>("insights?" + params(filters));
  const d = request.data;
  const unavailable: Record<string, string> = {
    outside_source_coverage: "Outside source coverage",
    sparse_source_tail: "Sparse source tail",
    no_positive_baseline: "No positive comparison baseline",
  };
  return (
    <Section
      title={tr("Key insights")}
      description={tr(
        "Historical observations, not causal or predictive claims.",
      )}
    >
      <State {...request}>
        {d && (
          <div className="insights-list">
            <article>
              <div>
                <h3>{tr("Period comparison")}</h3>
                <p>
                  {shortDate(d.period.start)} — {shortDate(d.period.end)}
                </p>
              </div>
              {d.comparison.available ? (
                <div>
                  <span>
                    {tr("GMV movement")} <Growth value={d.gmv_change} />
                  </span>
                  <span>
                    {tr("Order volume movement")}{" "}
                    <Growth value={d.orders_change} />
                  </span>
                  <small>
                    {tr("Compared with {v0} – {v1}", {
                      v0: shortDate(d.comparison.start),
                      v1: shortDate(d.comparison.end),
                    })}
                  </small>
                </div>
              ) : (
                <div>
                  <strong>{tr("Comparison unavailable")}</strong>
                  <p>
                    {tr(
                      unavailable[d.comparison.unavailable_reason ?? ""] ??
                        "No positive comparison baseline",
                    )}
                  </p>
                </div>
              )}
              <details>
                <summary>{tr("Calculation evidence")}</summary>
                <dl>
                  <dt>{tr("Current period")}</dt>
                  <dd>
                    {money(d.current.gmv)} · {number(d.current.orders)}{" "}
                    {tr("orders")}
                  </dd>
                  <dt>{tr("Comparison period")}</dt>
                  <dd>
                    {d.comparison.start} — {d.comparison.end} ·{" "}
                    {money(d.previous.gmv)} · {number(d.previous.orders)}{" "}
                    {tr("orders")}
                  </dd>
                </dl>
                <p>{tr("Current / previous − 1; equal calendar-day spans.")}</p>
                <p>
                  {tr(
                    "Not seasonally adjusted. Inspect coverage before interpreting change.",
                  )}
                </p>
              </details>
            </article>
            <article>
              <div>
                <h3>{tr("Merchant concentration")}</h3>
                <p>
                  {tr("Top {v0} merchants", {
                    v0: number(d.concentration.top_n),
                  })}
                </p>
              </div>
              <div>
                <strong>{pct(d.concentration.share)}</strong>
                <p>
                  {d.concentration.share === null
                    ? tr("No eligible GMV in this scope.")
                    : tr("{v0} of scoped GMV", {
                        v0: money(d.concentration.gmv),
                      })}
                </p>
              </div>
              <details>
                <summary>{tr("Calculation evidence")}</summary>
                <p>
                  {tr(
                    "Sum of the largest merchant contributions / selected GMV.",
                  )}
                </p>
                <p>
                  {money(d.concentration.gmv)} / {money(d.current.gmv)}
                </p>
                <ul>
                  {d.concentration.merchants.map((m) => (
                    <li key={m.merchant_id}>
                      <code>{m.merchant_id}</code> · {money(m.gmv)}
                    </li>
                  ))}
                </ul>
              </details>
            </article>
            <article>
              <div>
                <h3>{tr("Delivery reliability")}</h3>
                <p>
                  {tr("{v0} late / {v1} observed deliveries", {
                    v0: number(d.current.late_orders),
                    v1: number(d.current.delivery_observed),
                  })}
                </p>
              </div>
              <div>
                <strong>{pct(d.current.late_rate)}</strong>
                {d.current.late_rate === null && (
                  <p>{tr("No observed deliveries in this scope.")}</p>
                )}
              </div>
              <details>
                <summary>{tr("Calculation evidence")}</summary>
                <p>
                  {tr(
                    "Late deliveries / delivered orders with both delivery dates.",
                  )}
                </p>
                <p>
                  {number(d.current.late_orders)} /{" "}
                  {number(d.current.delivery_observed)}
                </p>
              </details>
            </article>
          </div>
        )}
      </State>
    </Section>
  );
}

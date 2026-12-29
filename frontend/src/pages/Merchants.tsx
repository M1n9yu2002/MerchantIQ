import { useState, useEffect } from "react";
import { useAPI, params, type Filters, type MerchantResult } from "../api";
import {
  State,
  Table,
  Pager,
  number,
  money,
  pct,
  decimal,
} from "../components";
export function Merchants({
  filters,
  onMerchant,
  risk = false,
}: {
  filters: Filters;
  onMerchant: (id: string) => void;
  risk?: boolean;
}) {
  const [offset, setOffset] = useState(0),
    [sort, setSort] = useState(risk ? "risk" : "gmv");
  useEffect(() => setOffset(0), [filters, sort]);
  const r = useAPI<MerchantResult>(
    `merchants?${params(filters)}&offset=${offset}&sort=${sort}`,
  );
  const d = r.data;
  return (
    <State {...r}>
      <h2>{risk ? "Merchant risk signals" : "Merchant performance"}</h2>
      <p>
        {risk
          ? "Explainable monitoring rules based on historical associations. Delivery and review signals describe the full order and are shared across its merchants."
          : "Rank merchants by their item revenue contribution. Orders can belong to more than one merchant; merchant order counts are not additive."}
      </p>
      <label className="sort">
        Sort by{" "}
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="gmv">GMV</option>
          <option value="growth">GMV growth</option>
          <option value="risk">Number of risk signals</option>
        </select>
      </label>
      {d && (
        <>
          <p>
            {number(d.flagged)} of {number(d.total)} merchants have signals.
            Growth compares with {d.comparison.start} to {d.comparison.end}{" "}
            (equal calendar-day span; not seasonally adjusted). A dash means no
            comparison baseline.
          </p>
          <section className="card">
            <Table
              rows={d.rows}
              keyOf={(r) => r.merchant_id}
              columns={[
                {
                  title: "Merchant / location",
                  render: (r) => (
                    <>
                      <button
                        className="link mono"
                        onClick={() => onMerchant(r.merchant_id)}
                      >
                        {r.merchant_id.slice(0, 12)}…
                      </button>
                      <small>
                        {r.city}, {r.state}
                      </small>
                    </>
                  ),
                },
                { title: "GMV", render: (r) => money(r.gmv) },
                {
                  title: "Eligible / all orders",
                  render: (r) =>
                    `${number(r.eligible_orders)} / ${number(r.orders)}`,
                },
                { title: "Growth", render: (r) => pct(r.growth) },
                {
                  title: "Late deliveries",
                  render: (r) => (
                    <>
                      {pct(r.late_rate)}
                      <small>n={number(r.delivery_observed)}</small>
                    </>
                  ),
                },
                {
                  title: "Review average",
                  render: (r) => (
                    <>
                      {decimal(r.review_score)}
                      <small>n={number(r.reviewed)}</small>
                    </>
                  ),
                },
                {
                  title: "Signals",
                  render: (r) =>
                    r.reasons.length ? (
                      <ul className="signals">
                        {r.reasons.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="muted">No rule triggered</span>
                    ),
                },
              ]}
            />
            <Pager offset={offset} total={d.total} onChange={setOffset} />
          </section>
          {risk && (
            <details className="card">
              <summary>Rule definitions</summary>
              <p>
                Late delivery rate &gt;20% with at least 20 observed deliveries.
                Cancellation rate &gt;5% with at least 20 orders. Review average
                &lt;3.5 with at least 20 reviewed orders. GMV decline &gt;30%
                with at least 20 prior eligible orders. Small samples may
                trigger no rules; this does not establish low risk.
              </p>
            </details>
          )}
        </>
      )}
    </State>
  );
}

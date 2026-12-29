import { useAPI, params, type Filters, type Summary, type Trend } from "../api";
import { State, KPIs, Table, number, money } from "../components";
export function Overview({ filters }: { filters: Filters }) {
  const r = useAPI<{ summary: Summary; trends: Trend[] }>(
    "overview?" + params(filters),
  );
  const d = r.data;
  return (
    <State {...r}>
      <h2>Executive overview</h2>
      <p>
        Booked merchandise value, excluding canceled and unavailable orders.
        Freight is excluded. Currency: BRL.
      </p>
      {d && (
        <>
          <KPIs
            items={[
              { label: "GMV", value: money(d.summary.gmv) },
              { label: "Eligible orders", value: number(d.summary.orders) },
              { label: "Average order value", value: money(d.summary.aov) },
              {
                label: "Active merchants",
                value: number(d.summary.active_merchants),
              },
            ]}
          />
          <section className="card">
            <h3>Monthly performance</h3>
            <p>
              Based on purchase month. Merchant-scoped AOV uses that merchant’s
              contribution to each distinct order.
            </p>
            <Table
              rows={d.trends}
              keyOf={(r) => r.month}
              columns={[
                { title: "Month", render: (r) => r.month.slice(0, 7) },
                {
                  title: "GMV (BRL)",
                  render: (r) => (
                    <div className="bar-cell">
                      <span
                        className="bar"
                        style={{
                          width: `${Math.max(0, r.gmv / Math.max(...d.trends.map((t) => t.gmv), 1)) * 100}%`,
                        }}
                      />
                      <span>{money(r.gmv)}</span>
                    </div>
                  ),
                },
                { title: "Eligible orders", render: (r) => number(r.orders) },
              ]}
            />
          </section>
        </>
      )}
    </State>
  );
}

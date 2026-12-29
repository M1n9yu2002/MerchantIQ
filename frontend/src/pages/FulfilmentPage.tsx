import { useAPI, params, type Filters, type Fulfilment } from "../api";
import { State, KPIs, Table, number, pct, decimal } from "../components";
export function FulfilmentPage({ filters }: { filters: Filters }) {
  const r = useAPI<Fulfilment>("fulfilment?" + params(filters));
  const d = r.data;
  return (
    <State {...r}>
      <h2>Fulfilment & customer experience</h2>
      <p>
        All selected orders, including cancellations and itemless orders when no
        merchant scope is applied. A delivery is late only when its delivery
        calendar date exceeds its estimated delivery date.
      </p>
      {d && (
        <>
          <KPIs
            items={[
              {
                label: "Cancellation rate",
                value: pct(d.summary.cancellation_rate),
                note: `${number(d.summary.cancellations)} / ${number(d.summary.orders)} orders`,
              },
              {
                label: "Late delivery rate",
                value: pct(d.summary.late_rate),
                note: `${number(d.summary.delivery_observed)} observed delivered orders`,
              },
              {
                label: "Review average",
                value: decimal(d.summary.review_score),
                note: `${number(d.summary.reviewed)} reviewed orders`,
              },
              {
                label: "Mean delay days",
                value: decimal(d.summary.mean_delay_days),
                note: "All observed deliveries; early/on-time = 0",
              },
            ]}
          />
          <div className="split">
            <section className="card">
              <h3>Order statuses</h3>
              <Table
                rows={d.statuses}
                keyOf={(r) => r.status}
                columns={[
                  { title: "Status", render: (r) => r.status },
                  { title: "Orders", render: (r) => number(r.orders) },
                ]}
              />
            </section>
            <section className="card">
              <h3>Review distribution</h3>
              <p>
                Latest answered review per order; missing reviews remain
                visible.
              </p>
              <Table
                rows={d.reviews}
                keyOf={(r) => String(r.review_score)}
                columns={[
                  {
                    title: "Score",
                    render: (r) => r.review_score ?? "Missing",
                  },
                  { title: "Orders", render: (r) => number(r.orders) },
                ]}
              />
            </section>
          </div>
        </>
      )}
    </State>
  );
}

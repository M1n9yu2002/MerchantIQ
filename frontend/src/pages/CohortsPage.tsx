import { useAPI, params, type Filters, type Cohorts } from "../api";
import { State, KPIs, number, pct } from "../components";
function monthIndex(s: string) {
  return Number(s.slice(0, 4)) * 12 + Number(s.slice(5, 7)) - 1;
}
export function CohortsPage({ filters }: { filters: Filters }) {
  const r = useAPI<Cohorts>("cohorts?" + params(filters));
  const d = r.data;
  const cohorts = d ? [...new Set(d.rows.map((r) => r.cohort))] : [];
  const max =
    d && cohorts.length ? monthIndex(d.cutoff) - monthIndex(cohorts[0]) : 0;
  return (
    <State {...r}>
      <h2>Customer cohorts & repeat purchase</h2>
      <p>
        Customer identity uses customer_unique_id. Cohort = first eligible
        purchase within the selected merchant, state and status scope, over full
        source history. Date filters select cohort entry dates; subsequent
        activity continues through the dataset cutoff.
      </p>
      {d && (
        <>
          <KPIs
            items={[
              { label: "Cohort customers", value: number(d.summary.customers) },
              {
                label: "Repeat customers",
                value: number(d.summary.repeat_customers),
                note: "At least two eligible orders in this scope",
              },
              {
                label: "Repeat purchase rate",
                value: pct(d.summary.repeat_rate),
              },
            ]}
          />
          <section className="card">
            <h3>Monthly customer retention</h3>
            <p>
              Cells show distinct active customers / cohort size. Month 0
              includes the first purchase. Blank cells are unobserved future
              months; 0% is observed with no purchase. Cutoff: {d.cutoff}; the
              last month is incomplete. Recent cohorts have less time to repeat.
            </p>
            {cohorts.length ? (
              <div className="table-scroll">
                <table className="cohort">
                  <thead>
                    <tr>
                      <th>Cohort</th>
                      <th>Customers</th>
                      {Array.from({ length: max + 1 }, (_, i) => (
                        <th key={i}>M{i}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cohorts.map((c) => {
                      const cells = d.rows.filter((r) => r.cohort === c);
                      const size =
                        cells.find((r) => r.month_number === 0)?.customers ?? 0;
                      return (
                        <tr key={c}>
                          <th>{c.slice(0, 7)}</th>
                          <td>{number(size)}</td>
                          {Array.from({ length: max + 1 }, (_, i) => {
                            const future =
                              monthIndex(c) + i > monthIndex(d.cutoff);
                            const n =
                              cells.find((r) => r.month_number === i)
                                ?.customers ?? 0;
                            return (
                              <td
                                key={i}
                                title={
                                  future
                                    ? "Unobserved"
                                    : `${n} / ${size} customers`
                                }
                                style={{
                                  background: future
                                    ? undefined
                                    : `rgba(23,107,91,${0.05 + (0.45 * n) / Math.max(size, 1)})`,
                                }}
                              >
                                {future ? "—" : pct(n / size)}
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
              <p>No cohort customers match these filters.</p>
            )}
          </section>
        </>
      )}
    </State>
  );
}

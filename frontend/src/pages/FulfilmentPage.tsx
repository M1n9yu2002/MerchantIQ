import { useAPI, params, type Filters, type Fulfilment } from "../api";
import {
  State,
  KPIs,
  number,
  pct,
  decimal,
  PageHeading,
  Section,
} from "../components";
import { BarChart } from "../analytics/BarChart";
export function FulfilmentPage({ filters }: { filters: Filters }) {
  const r = useAPI<Fulfilment>("fulfilment?" + params(filters));
  const d = r.data;
  return (
    <>
      <PageHeading
        title="Fulfilment & customer experience"
        description="Delivery reliability, cancellations and reviews for Olist ecommerce orders."
      />
      <State {...r}>
        {d && (
          <>
            <KPIs
              items={[
                {
                  label: "Cancellation rate",
                  value: pct(d.summary.cancellation_rate),
                  note: `${number(d.summary.cancellations)} / ${number(d.summary.orders)} selected orders`,
                },
                {
                  label: "Late delivery rate",
                  value: pct(d.summary.late_rate),
                  note: `${number(d.summary.delivery_observed)} observed deliveries`,
                },
                {
                  label: "Review average",
                  value: decimal(d.summary.review_score),
                  note: `${number(d.summary.reviewed)} reviewed orders · out of 5`,
                },
                {
                  label: "Mean delay days",
                  value: decimal(d.summary.mean_delay_days),
                  note: "Early / on-time deliveries count as zero",
                },
              ]}
            />
            <div className="split">
              <Section
                title="Order statuses"
                description={`${number(d.summary.orders)} selected orders, regardless of GMV eligibility.`}
              >
                <BarChart
                  label="Order status distribution"
                  rows={d.statuses.map((r) => ({
                    label:
                      r.status === "canceled"
                        ? "Cancelled"
                        : r.status.charAt(0).toUpperCase() + r.status.slice(1),
                    value: r.orders,
                  }))}
                />
              </Section>
              <Section
                title="Review distribution"
                description="Latest answered review per order. Missing reviews remain visible."
              >
                <BarChart
                  label="Review score distribution"
                  rows={d.reviews.map((r) => ({
                    label:
                      r.review_score == null
                        ? "Missing"
                        : `${r.review_score} ${r.review_score === 1 ? "star" : "stars"}`,
                    value: r.orders,
                    missing: r.review_score == null,
                  }))}
                />
              </Section>
            </div>
            <details className="method-note">
              <summary>Delivery definitions & denominators</summary>
              <p>
                A delivery is late only if its calendar delivery date is after
                its estimated delivery date. Observed deliveries have status
                delivered and both timestamps. Missing outcomes are excluded
                from this denominator, not counted as on time. Mean delay
                includes every observed delivery, with early or on-time values
                set to zero.
              </p>
              <p>
                Cancellation rate uses all selected orders, including itemless
                orders when no merchant scope is applied. Unavailable is a
                separate status. Review and delivery outcomes belong to whole
                orders and do not isolate individual merchant responsibility.
              </p>
            </details>
          </>
        )}
      </State>
    </>
  );
}

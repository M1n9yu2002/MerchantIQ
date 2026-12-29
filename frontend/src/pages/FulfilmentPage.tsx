import { tr } from "../i18n";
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
        title={tr("Fulfilment & customer experience")}
        description={tr(
          "Delivery reliability, cancellations and reviews for Olist ecommerce orders.",
        )}
      />
      <State {...r}>
        {d && (
          <>
            <KPIs
              items={[
                {
                  label: tr("Cancellation rate"),
                  value: pct(d.summary.cancellation_rate),
                  note: tr("{v0} / {v1} selected orders", {
                    v0: number(d.summary.cancellations),
                    v1: number(d.summary.orders),
                  }),
                },
                {
                  label: tr("Late delivery rate"),
                  value: pct(d.summary.late_rate),
                  note: tr("{v0} observed deliveries", {
                    v0: number(d.summary.delivery_observed),
                  }),
                },
                {
                  label: tr("Review average"),
                  value: decimal(d.summary.review_score),
                  note: tr("{v0} reviewed orders · out of 5", {
                    v0: number(d.summary.reviewed),
                  }),
                },
                {
                  label: tr("Mean delay days"),
                  value: decimal(d.summary.mean_delay_days),
                  note: tr("Early / on-time deliveries count as zero"),
                },
              ]}
            />
            <div className="split">
              <Section
                title={tr("Order statuses")}
                description={tr(
                  "{v0} selected orders, regardless of GMV eligibility.",
                  { v0: number(d.summary.orders) },
                )}
              >
                <BarChart
                  label={tr("Order status distribution")}
                  rows={d.statuses.map((r) => ({
                    label:
                      r.status === "canceled"
                        ? tr("Cancelled")
                        : r.status.charAt(0).toUpperCase() + r.status.slice(1),
                    value: r.orders,
                  }))}
                />
              </Section>
              <Section
                title={tr("Review distribution")}
                description={tr(
                  "Latest answered review per order. Missing reviews remain visible.",
                )}
              >
                <BarChart
                  label={tr("Review score distribution")}
                  rows={d.reviews.map((r) => ({
                    label:
                      r.review_score == null
                        ? tr("Missing")
                        : `${r.review_score} ${r.review_score === 1 ? "star" : "stars"}`,
                    value: r.orders,
                    missing: r.review_score == null,
                  }))}
                />
              </Section>
            </div>
            <details className="method-note">
              <summary>{tr("Delivery definitions & denominators")} </summary>
              <p>
                {tr(
                  "A delivery is late only if its calendar delivery date is after its estimated delivery date. Observed deliveries have status delivered and both timestamps. Missing outcomes are excluded from this denominator, not counted as on time. Mean delay includes every observed delivery, with early or on-time values set to zero.",
                )}{" "}
              </p>
              <p>
                {tr(
                  "Cancellation rate uses all selected orders, including itemless orders when no merchant scope is applied. Unavailable is a separate status. Review and delivery outcomes belong to whole orders and do not isolate individual merchant responsibility.",
                )}{" "}
              </p>
            </details>
          </>
        )}
      </State>
    </>
  );
}

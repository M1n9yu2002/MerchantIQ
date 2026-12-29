import { tr, sourceStatus, getLocale } from "../i18n";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import {
  useAPI,
  params,
  type Filters,
  type Order,
  type Summary,
  type Trend,
  type MerchantResult,
} from "../api";
import {
  State,
  Table,
  Pager,
  money,
  number,
  pct,
  decimal,
  KPIs,
  PageHeading,
  Section,
  CopyID,
  Growth,
  Empty,
} from "../components";
import { TrendChart } from "../analytics/TrendChart";
import { RiskEvidence, RuleDefinitions } from "../analytics/RiskEvidence";
export function MerchantDetail({
  filters,
  onOrder,
  onBack,
}: {
  filters: Filters;
  onOrder: (id: string) => void;
  onBack: () => void;
}) {
  const dimension = useAPI<{
    merchant_id: string;
    city: string;
    state: string;
  }>("merchants/" + filters.merchant);
  const overview = useAPI<{ summary: Summary; trends: Trend[] }>(
    "overview?" + params(filters),
  );
  const stats = useAPI<MerchantResult>("merchants?" + params(filters));
  const [offset, setOffset] = useState(0);
  const orders = useAPI<{ rows: Order[]; total: number }>(
    `orders?${params(filters)}&offset=${offset}`,
  );
  const d = overview.data,
    m = stats.data?.rows[0];
  return (
    <>
      <nav className="breadcrumbs" aria-label={tr("Breadcrumb")}>
        <button className="link" onClick={onBack}>
          {tr("Merchants")}{" "}
        </button>
        <ChevronRight size={14} />
        <span>{tr("Merchant detail")} </span>
      </nav>
      <State {...dimension}>
        {dimension.data && (
          <>
            <PageHeading
              title={`${dimension.data.city}, ${dimension.data.state}`}
              description={tr("Merchant detail · anonymised Olist seller")}
            />
            <CopyID
              id={dimension.data.merchant_id}
              label={tr("merchant identifier")}
            />
          </>
        )}
      </State>
      <State {...overview}>
        {d && (
          <KPIs
            items={[
              {
                label: tr("Merchant GMV"),
                value: money(d.summary.gmv),
                note: tr("Selected merchant contribution"),
              },
              {
                label: tr("Eligible orders"),
                value: number(d.summary.orders),
                note: tr("{v0} total orders in scope", {
                  v0: number(d.summary.all_orders),
                }),
              },
              {
                label: tr("Average order value"),
                value: money(d.summary.aov),
                note: tr("Merchant GMV / eligible orders"),
              },
              {
                label: tr("Period growth"),
                value: m ? pct(m.growth) : "—",
                note: stats.data
                  ? `${stats.data.comparison.start} — ${stats.data.comparison.end}`
                  : tr("Equal-span previous period"),
              },
            ]}
          />
        )}
      </State>
      <div className="split">
        <Section
          title="Delivery & reviews"
          description={tr(
            "Whole-order outcomes associated with this merchant.",
          )}
        >
          <State {...stats}>
            {m ? (
              <dl className="metric-list">
                <div>
                  <dt>{tr("Late deliveries")} </dt>
                  <dd>
                    {pct(m.late_rate)}
                    <small>
                      {tr("n=")} {number(m.delivery_observed)}{" "}
                      {tr("observed")}{" "}
                    </small>
                  </dd>
                </div>
                <div>
                  <dt>{tr("Review average")} </dt>
                  <dd>
                    {decimal(m.review_score)} / 5
                    <small>
                      {tr("n=")} {number(m.reviewed)} {tr("reviewed")}{" "}
                    </small>
                  </dd>
                </div>
                <div>
                  <dt>{tr("Cancellation rate")} </dt>
                  <dd>
                    {pct(m.cancellation_rate)}
                    <small>
                      {tr("n=")} {number(m.orders)} {tr("selected orders")}{" "}
                    </small>
                  </dd>
                </div>
                <div>
                  <dt>{tr("GMV comparison")} </dt>
                  <dd>
                    <Growth value={m.growth} />
                    <small>
                      {tr("Prior GMV")} {money(m.previous_gmv)}
                    </small>
                  </dd>
                </div>
              </dl>
            ) : (
              <Empty />
            )}
          </State>
        </Section>
        <Section
          title={tr("Monitoring signals")}
          description={tr("Thresholds, observed evidence and sample coverage.")}
        >
          <State {...stats}>
            {m ? <RiskEvidence merchant={m} /> : <Empty />}
          </State>
        </Section>
      </div>
      <State {...overview}>
        {d && (
          <TrendChart
            title={tr("Merchant historical trends")}
            rows={d.trends}
            filters={filters}
          />
        )}
      </State>
      <Section
        title={tr("Order drill-down")}
        description={tr(
          "Values below show this merchant’s contribution. Open an order for its full basket.",
        )}
      >
        <State {...orders}>
          {orders.data && (
            <>
              <Table
                caption={tr("Merchant order history")}
                rows={orders.data.rows}
                keyOf={(r) => r.order_id}
                columns={[
                  {
                    title: tr("Order"),
                    className: "sticky-id",
                    render: (r) => (
                      <button
                        className="link mono order-link"
                        title={r.order_id}
                        onClick={() => onOrder(r.order_id)}
                      >
                        {r.order_id.slice(0, 12)}…
                      </button>
                    ),
                  },
                  {
                    title: tr("Purchased"),
                    render: (r) => r.purchased_at.slice(0, 10),
                  },
                  {
                    title: tr("Status"),
                    render: (r) => (
                      <span
                        className={
                          "status-label " +
                          (r.status === "canceled" ? "negative" : "")
                        }
                      >
                        {r.status === "canceled"
                          ? tr("Cancelled")
                          : sourceStatus(r.status)}
                      </span>
                    ),
                  },
                  {
                    title: tr("Merchandise"),
                    numeric: true,
                    render: (r) => money(r.item_value),
                  },
                  {
                    title: tr("Late"),
                    render: (r) =>
                      r.late == null
                        ? tr("Unavailable")
                        : r.late
                          ? tr("Yes")
                          : tr("No"),
                  },
                  {
                    title: tr("Review"),
                    numeric: true,
                    render: (r) => r.review_score ?? "—",
                  },
                ]}
              />
              <Pager
                offset={offset}
                total={orders.data.total}
                onChange={setOffset}
              />
            </>
          )}
        </State>
      </Section>
      <RuleDefinitions />
    </>
  );
}

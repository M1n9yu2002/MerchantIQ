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
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <button className="link" onClick={onBack}>
          Merchants
        </button>
        <ChevronRight size={14} />
        <span>Merchant detail</span>
      </nav>
      <State {...dimension}>
        {dimension.data && (
          <>
            <PageHeading
              title={`${dimension.data.city}, ${dimension.data.state}`}
              description="Merchant detail · anonymised Olist seller"
            />
            <CopyID
              id={dimension.data.merchant_id}
              label="merchant identifier"
            />
          </>
        )}
      </State>
      <State {...overview}>
        {d && (
          <KPIs
            items={[
              {
                label: "Merchant GMV",
                value: money(d.summary.gmv),
                note: "Selected merchant contribution",
              },
              {
                label: "Eligible orders",
                value: number(d.summary.orders),
                note: `${number(d.summary.all_orders)} total orders in scope`,
              },
              {
                label: "Average order value",
                value: money(d.summary.aov),
                note: "Merchant GMV / eligible orders",
              },
              {
                label: "Period growth",
                value: m ? pct(m.growth) : "—",
                note: stats.data
                  ? `${stats.data.comparison.start} — ${stats.data.comparison.end}`
                  : "Equal-span previous period",
              },
            ]}
          />
        )}
      </State>
      <div className="split">
        <Section
          title="Delivery & reviews"
          description="Whole-order outcomes associated with this merchant."
        >
          <State {...stats}>
            {m ? (
              <dl className="metric-list">
                <div>
                  <dt>Late deliveries</dt>
                  <dd>
                    {pct(m.late_rate)}
                    <small>n={number(m.delivery_observed)} observed</small>
                  </dd>
                </div>
                <div>
                  <dt>Review average</dt>
                  <dd>
                    {decimal(m.review_score)} / 5
                    <small>n={number(m.reviewed)} reviewed</small>
                  </dd>
                </div>
                <div>
                  <dt>Cancellation rate</dt>
                  <dd>
                    {pct(m.cancellation_rate)}
                    <small>n={number(m.orders)} selected orders</small>
                  </dd>
                </div>
                <div>
                  <dt>GMV comparison</dt>
                  <dd>
                    <Growth value={m.growth} />
                    <small>Prior GMV {money(m.previous_gmv)}</small>
                  </dd>
                </div>
              </dl>
            ) : (
              <Empty />
            )}
          </State>
        </Section>
        <Section
          title="Monitoring signals"
          description="Thresholds, observed evidence and sample coverage."
        >
          <State {...stats}>
            {m ? <RiskEvidence merchant={m} /> : <Empty />}
          </State>
        </Section>
      </div>
      <State {...overview}>
        {d && (
          <TrendChart
            title="Merchant historical trends"
            rows={d.trends}
            filters={filters}
          />
        )}
      </State>
      <Section
        title="Order drill-down"
        description="Values below show this merchant’s contribution. Open an order for its full basket."
      >
        <State {...orders}>
          {orders.data && (
            <>
              <Table
                caption="Merchant order history"
                rows={orders.data.rows}
                keyOf={(r) => r.order_id}
                columns={[
                  {
                    title: "Order",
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
                    title: "Purchased",
                    render: (r) => r.purchased_at.slice(0, 10),
                  },
                  {
                    title: "Status",
                    render: (r) => (
                      <span
                        className={
                          "status-label " +
                          (r.status === "canceled" ? "negative" : "")
                        }
                      >
                        {r.status === "canceled" ? "Cancelled" : r.status}
                      </span>
                    ),
                  },
                  {
                    title: "Merchandise",
                    numeric: true,
                    render: (r) => money(r.item_value),
                  },
                  {
                    title: "Late",
                    render: (r) =>
                      r.late == null ? "Unavailable" : r.late ? "Yes" : "No",
                  },
                  {
                    title: "Review",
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

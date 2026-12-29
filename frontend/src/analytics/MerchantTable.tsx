import { tr } from "../i18n";
import { type Merchant } from "../api";
import { Table, number, money, pct, decimal, Growth } from "../components";
import { RiskEvidence } from "./RiskEvidence";
export function MerchantTable({
  rows,
  onMerchant,
  monitoring = false,
  sort,
  onSort,
}: {
  rows: Merchant[];
  onMerchant: (id: string) => void;
  monitoring?: boolean;
  sort?: string;
  onSort?: (key: string) => void;
}) {
  return (
    <Table
      caption={
        monitoring
          ? tr("Merchant monitoring queue")
          : tr("Merchant performance ranking")
      }
      sort={sort}
      onSort={onSort}
      rows={rows}
      keyOf={(r) => r.merchant_id}
      columns={[
        {
          title: "Merchant / location",
          className: "sticky-id",
          render: (r) => (
            <>
              <button
                className="link mono merchant-link"
                title={r.merchant_id}
                onClick={() => onMerchant(r.merchant_id)}
              >
                {r.merchant_id.slice(0, 10)}…
              </button>
              <small>
                {r.city}, {r.state}
              </small>
            </>
          ),
        },
        {
          title: "GMV",
          sortKey: "gmv",
          numeric: true,
          render: (r) => money(r.gmv),
        },
        {
          title: "Eligible / total",
          numeric: true,
          render: (r) => (
            <>
              {number(r.eligible_orders)}
              <small>
                {tr("of")} {number(r.orders)} {tr("orders")}{" "}
              </small>
            </>
          ),
        },
        {
          title: tr("Period growth"),
          sortKey: "growth",
          numeric: true,
          render: (r) => <Growth value={r.growth} />,
        },
        {
          title: tr("Late deliveries"),
          numeric: true,
          render: (r) => (
            <>
              {pct(r.late_rate)}
              <small>
                {tr("n=")} {number(r.delivery_observed)}
              </small>
            </>
          ),
        },
        {
          title: tr("Review average"),
          numeric: true,
          render: (r) => (
            <>
              {decimal(r.review_score)}
              <small>
                {tr("n=")} {number(r.reviewed)}
              </small>
            </>
          ),
        },
        {
          title: tr("Monitoring evidence"),
          sortKey: "risk",
          render: (r) => <RiskEvidence merchant={r} />,
        },
      ]}
    />
  );
}

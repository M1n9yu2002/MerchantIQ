import { type Merchant } from "../api";
import { Table, number, money, pct, decimal, Growth } from "../components";
import { RiskEvidence } from "./RiskEvidence";
export function MerchantTable({
  rows,
  onMerchant,
  monitoring = false,
}: {
  rows: Merchant[];
  onMerchant: (id: string) => void;
  monitoring?: boolean;
}) {
  return (
    <Table
      caption={
        monitoring
          ? "Merchant monitoring queue"
          : "Merchant performance ranking"
      }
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
        { title: "GMV", numeric: true, render: (r) => money(r.gmv) },
        {
          title: "Eligible / total",
          numeric: true,
          render: (r) => (
            <>
              {number(r.eligible_orders)}
              <small>of {number(r.orders)} orders</small>
            </>
          ),
        },
        {
          title: "Period growth",
          numeric: true,
          render: (r) => <Growth value={r.growth} />,
        },
        {
          title: "Late deliveries",
          numeric: true,
          render: (r) => (
            <>
              {pct(r.late_rate)}
              <small>n={number(r.delivery_observed)}</small>
            </>
          ),
        },
        {
          title: "Review average",
          numeric: true,
          render: (r) => (
            <>
              {decimal(r.review_score)}
              <small>n={number(r.reviewed)}</small>
            </>
          ),
        },
        {
          title: "Monitoring evidence",
          render: (r) => <RiskEvidence merchant={r} />,
        },
      ]}
    />
  );
}

import { X, ArrowUpRight } from "lucide-react";
import { useAPI, type Order } from "../api";
import {
  State,
  KPIs,
  Table,
  money,
  CopyID,
  Dialog,
  Section,
  shortDate,
} from "../components";
export function OrderModal({
  id,
  onClose,
  merchant,
  onMerchant,
}: {
  id: string;
  onClose: () => void;
  merchant?: string;
  onMerchant?: (id: string) => void;
}) {
  const r = useAPI<{
    order: Order & {
      freight: number;
      payment_value: number | null;
      payment_rows: number;
      delivered_at: string | null;
      estimated_at: string | null;
    };
    items: {
      item_number: number;
      merchant_id: string;
      product_id: string;
      price: number;
      freight: number;
    }[];
  }>("orders/" + id);
  const d = r.data;
  return (
    <Dialog label="Order detail" onClose={onClose} className="order-drawer">
      <header className="drawer-header">
        <div>
          <span className="eyebrow">Full basket · all merchants</span>
          <h2>Order detail</h2>
        </div>
        <button className="icon-button" aria-label="Close" onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      <div className="drawer-content">
        <CopyID id={id} label="order identifier" />
        <State {...r}>
          {d && (
            <>
              <p className="order-scope-note">
                Full order basket across all merchants.{" "}
                {merchant
                  ? "Your selected merchant’s contribution is identified in the item breakdown."
                  : "Values include every participating merchant."}
              </p>
              <div className="order-status">
                <span
                  className={
                    "status-label " +
                    (d.order.status === "canceled" ? "negative" : "")
                  }
                >
                  {d.order.status === "canceled" ? "Cancelled" : d.order.status}
                </span>
                <span>Eligible for GMV: {d.order.eligible ? "Yes" : "No"}</span>
              </div>
              <KPIs
                items={[
                  { label: "Merchandise", value: money(d.order.item_value) },
                  { label: "Freight", value: money(d.order.freight) },
                  {
                    label: "Payments",
                    value: money(d.order.payment_value),
                    note: `${d.order.payment_rows} original payment rows`,
                  },
                ]}
              />
              <Section title="Delivery timing">
                <dl className="metric-list">
                  <div>
                    <dt>Purchased</dt>
                    <dd>{shortDate(d.order.purchased_at)}</dd>
                  </div>
                  <div>
                    <dt>Estimated delivery</dt>
                    <dd>
                      {d.order.estimated_at
                        ? shortDate(d.order.estimated_at)
                        : "Missing"}
                    </dd>
                  </div>
                  <div>
                    <dt>Delivered</dt>
                    <dd>
                      {d.order.delivered_at
                        ? shortDate(d.order.delivered_at)
                        : "Missing"}
                    </dd>
                  </div>
                  <div>
                    <dt>Late delivery</dt>
                    <dd>
                      {d.order.late == null
                        ? "Unavailable"
                        : d.order.late
                          ? "Yes"
                          : "No"}
                    </dd>
                  </div>
                </dl>
              </Section>
              <Section
                title="Order item breakdown"
                description="Original item grain; price and freight remain separate."
              >
                <Table
                  caption="Full order item breakdown"
                  rows={d.items}
                  keyOf={(r) => String(r.item_number)}
                  columns={[
                    {
                      title: "Item",
                      render: (r) => (
                        <span title={r.product_id}>
                          #{r.item_number}
                          <small className="mono">
                            {r.product_id.slice(0, 10)}…
                          </small>
                        </span>
                      ),
                    },
                    {
                      title: "Merchant",
                      render: (r) => (
                        <>
                          <button
                            className="link mono"
                            title={r.merchant_id}
                            onClick={() => onMerchant?.(r.merchant_id)}
                          >
                            {r.merchant_id.slice(0, 10)}…
                            <ArrowUpRight size={12} />
                          </button>
                          {r.merchant_id === merchant && (
                            <small>Selected merchant</small>
                          )}
                        </>
                      ),
                    },
                    {
                      title: "Price",
                      numeric: true,
                      render: (r) => money(r.price),
                    },
                    {
                      title: "Freight",
                      numeric: true,
                      render: (r) => money(r.freight),
                    },
                  ]}
                />
              </Section>
              <p className="chart-note">
                Payment-to-basket differences are retained from the source. No
                refund or adjustment ledger is available to explain them.
              </p>
            </>
          )}
        </State>
      </div>
    </Dialog>
  );
}

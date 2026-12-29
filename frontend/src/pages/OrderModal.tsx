import { tr, sourceStatus, getLocale } from "../i18n";
import { LanguageControl } from "../LanguageControl";
import { useDismiss } from "../ui";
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
  const motion = useDismiss(onClose);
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
    <Dialog
      label={tr("Order detail")}
      onClose={motion.dismiss}
      className={"order-drawer " + (motion.closing ? "is-closing" : "")}
    >
      <header className="drawer-header">
        <div>
          <span className="eyebrow">{tr("Full basket · all merchants")} </span>
          <h2>{tr("Order detail")} </h2>
        </div>
        <div className="drawer-actions">
          <LanguageControl compact />{" "}
          <button
            className="icon-button"
            aria-label={tr("Close")}
            onClick={motion.dismiss}
          >
            <X size={20} />
          </button>
        </div>
      </header>
      <div className="drawer-content">
        <CopyID id={id} label={tr("order identifier")} />
        <State {...r}>
          {d && (
            <>
              <p className="order-scope-note">
                {tr("Full order basket across all merchants.")}{" "}
                {merchant
                  ? tr(
                      "Your selected merchant’s contribution is identified in the item breakdown.",
                    )
                  : tr("Values include every participating merchant.")}
              </p>
              <div className="order-status">
                <span
                  className={
                    "status-label " +
                    (d.order.status === "canceled" ? "negative" : "")
                  }
                >
                  {d.order.status === "canceled"
                    ? tr("Cancelled")
                    : sourceStatus(d.order.status)}
                </span>
                <span>
                  {tr("Eligible for GMV:")}{" "}
                  {d.order.eligible ? tr("Yes") : tr("No")}
                </span>
              </div>
              <KPIs
                items={[
                  {
                    label: tr("Merchandise"),
                    value: money(d.order.item_value),
                  },
                  { label: tr("Freight"), value: money(d.order.freight) },
                  {
                    label: tr("Payments"),
                    value: money(d.order.payment_value),
                    note: tr("{v0} original payment rows", {
                      v0: d.order.payment_rows,
                    }),
                  },
                ]}
              />
              <Section title={tr("Delivery timing")}>
                <dl className="metric-list">
                  <div>
                    <dt>{tr("Purchased")} </dt>
                    <dd>{shortDate(d.order.purchased_at)}</dd>
                  </div>
                  <div>
                    <dt>{tr("Estimated delivery")} </dt>
                    <dd>
                      {d.order.estimated_at
                        ? shortDate(d.order.estimated_at)
                        : tr("Missing")}
                    </dd>
                  </div>
                  <div>
                    <dt>{tr("Delivered")} </dt>
                    <dd>
                      {d.order.delivered_at
                        ? shortDate(d.order.delivered_at)
                        : tr("Missing")}
                    </dd>
                  </div>
                  <div>
                    <dt>{tr("Late delivery")} </dt>
                    <dd>
                      {d.order.late == null
                        ? tr("Unavailable")
                        : d.order.late
                          ? tr("Yes")
                          : tr("No")}
                    </dd>
                  </div>
                </dl>
              </Section>
              <Section
                title={tr("Order item breakdown")}
                description={tr(
                  "Original item grain; price and freight remain separate.",
                )}
              >
                <Table
                  caption={tr("Full order item breakdown")}
                  rows={d.items}
                  keyOf={(r) => String(r.item_number)}
                  columns={[
                    {
                      title: tr("Item"),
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
                      title: tr("Merchant"),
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
                            <small>{tr("Selected merchant")} </small>
                          )}
                        </>
                      ),
                    },
                    {
                      title: tr("Price"),
                      numeric: true,
                      render: (r) => money(r.price),
                    },
                    {
                      title: tr("Freight"),
                      numeric: true,
                      render: (r) => money(r.freight),
                    },
                  ]}
                />
              </Section>
              <p className="chart-note">
                {tr(
                  "Payment-to-basket differences are retained from the source. No refund or adjustment ledger is available to explain them.",
                )}{" "}
              </p>
            </>
          )}
        </State>
      </div>
    </Dialog>
  );
}

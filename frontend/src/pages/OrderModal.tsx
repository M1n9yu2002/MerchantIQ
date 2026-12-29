import { useEffect, useRef } from "react";
import { useAPI, type Order } from "../api";
import { State, KPIs, Table, money } from "../components";
export function OrderModal({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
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
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  const d = r.data;
  return (
    <dialog ref={ref} onCancel={onClose} aria-label="Order detail">
      <div className="dialog-head">
        <h2>Order detail</h2>
        <button onClick={onClose}>Close</button>
      </div>
      <p className="mono">{id}</p>
      <State {...r}>
        {d && (
          <>
            <p>
              Full order basket across all merchants. Status: {d.order.status}.
              Eligible for GMV: {d.order.eligible ? "Yes" : "No"}.
            </p>
            <KPIs
              items={[
                { label: "Merchandise", value: money(d.order.item_value) },
                { label: "Freight", value: money(d.order.freight) },
                {
                  label: "Payments",
                  value: money(d.order.payment_value),
                  note: `${d.order.payment_rows} payment rows`,
                },
              ]}
            />
            <p>
              Delivered: {d.order.delivered_at ?? "Missing"} · Estimated:{" "}
              {d.order.estimated_at ?? "Missing"}
            </p>
            <Table
              rows={d.items}
              keyOf={(r) => String(r.item_number)}
              columns={[
                { title: "Item", render: (r) => r.item_number },
                {
                  title: "Merchant",
                  render: (r) => <span className="mono">{r.merchant_id}</span>,
                },
                { title: "Price", render: (r) => money(r.price) },
                { title: "Freight", render: (r) => money(r.freight) },
              ]}
            />
          </>
        )}
      </State>
    </dialog>
  );
}

import { useState, useEffect } from "react";
import { useAPI, params, type Filters, type Order } from "../api";
import { State, Table, Pager, money } from "../components";
import { Overview } from "./Overview";
import { Merchants } from "./Merchants";
export function MerchantDetail({
  filters,
  onOrder,
}: {
  filters: Filters;
  onOrder: (id: string) => void;
}) {
  const r = useAPI<{ merchant_id: string; city: string; state: string }>(
    "merchants/" + filters.merchant,
  );
  const [offset, setOffset] = useState(0);
  useEffect(() => setOffset(0), [filters]);
  const orders = useAPI<{ rows: Order[]; total: number }>(
    `orders?${params(filters)}&offset=${offset}`,
  );
  return (
    <>
      <State {...r}>
        {r.data && (
          <div className="card">
            <div className="eyebrow">Merchant detail</div>
            <h2>
              {r.data.city}, {r.data.state}
            </h2>
            <p className="mono">{r.data.merchant_id}</p>
          </div>
        )}
      </State>
      <Overview filters={filters} />
      <Merchants filters={filters} onMerchant={() => {}} />
      <section className="card">
        <h3>Order drill-down</h3>
        <p>
          Values below show the selected merchant’s contribution. Open an order
          to see its full basket.
        </p>
        <State {...orders}>
          {orders.data && (
            <>
              <Table
                rows={orders.data.rows}
                keyOf={(r) => r.order_id}
                columns={[
                  {
                    title: "Order",
                    render: (r) => (
                      <button
                        className="link mono"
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
                  { title: "Status", render: (r) => r.status },
                  { title: "Merchandise", render: (r) => money(r.item_value) },
                  {
                    title: "Late",
                    render: (r) =>
                      r.late == null ? "—" : r.late ? "Yes" : "No",
                  },
                  { title: "Review", render: (r) => r.review_score ?? "—" },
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
      </section>
    </>
  );
}

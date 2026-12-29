import { useEffect, useState } from "react";
export type Filters = {
  start: string;
  end: string;
  state: string;
  status: string;
  merchant: string;
};
export const defaults: Filters = {
  start: "2016-09-04",
  end: "2018-10-17",
  state: "",
  status: "",
  merchant: "",
};
export function params(f: Filters) {
  return new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
}
export function useAPI<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const c = new AbortController();
    setLoading(true);
    setData(undefined);
    setError("");
    fetch("/api/" + path, { signal: c.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(`${r.status}: ${await r.text()}`);
        return r.json();
      })
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name !== "AbortError") {
          setError(e.message);
          setLoading(false);
        }
      });
    return () => c.abort();
  }, [path]);
  return { data, error, loading };
}
export type Summary = {
  gmv: number;
  orders: number;
  aov: number | null;
  active_merchants: number;
  all_orders: number;
};
export type Trend = { month: string; gmv: number; orders: number };
export type Merchant = {
  merchant_id: string;
  city: string;
  state: string;
  orders: number;
  eligible_orders: number;
  gmv: number;
  previous_gmv: number;
  previous_orders: number;
  growth: number | null;
  delivery_observed: number;
  late_rate: number | null;
  reviewed: number;
  review_score: number | null;
  cancellation_rate: number;
  reasons: string[];
};
export type MerchantResult = {
  total: number;
  flagged: number;
  rows: Merchant[];
  comparison: { start: string; end: string };
};
export type Order = {
  order_id: string;
  purchased_at: string;
  status: string;
  item_value: number;
  eligible: boolean;
  late: boolean | null;
  review_score: number | null;
};
export type Fulfilment = {
  summary: {
    orders: number;
    cancellations: number;
    cancellation_rate: number | null;
    delivery_observed: number;
    late_rate: number | null;
    reviewed: number;
    review_score: number | null;
    mean_delay_days: number | null;
  };
  statuses: { status: string; orders: number }[];
  reviews: { review_score: number | null; orders: number }[];
};
export type Cohorts = {
  summary: {
    customers: number;
    repeat_customers: number;
    repeat_rate: number | null;
  };
  rows: { cohort: string; month_number: number; customers: number }[];
  cutoff: string;
};
export type Quality = {
  attempts: {
    started_at: string;
    finished_at: string | null;
    status: string;
    error: string | null;
  }[];
  run_id: string;
  finished_at: string;
  manifest: {
    file: string;
    table: string;
    rows: number;
    sha256: string;
    nulls: Record<string, number>;
  }[];
  checks: { name: string; severity: string; failures: number }[];
};

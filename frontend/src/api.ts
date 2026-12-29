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
export function useAPI<T>(path: string, enabled = true) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    data?: T;
    error: string;
    loading: boolean;
  }>({ key: "", error: "", loading: true });
  const key = path + "#" + version;
  useEffect(() => {
    if (!enabled) return;
    const c = new AbortController();
    setResult({ key, error: "", loading: true });
    fetch("/api/" + path, { signal: c.signal })
      .then(async (r) => {
        if (!r.ok)
          throw new Error(
            r.status === 422
              ? "Check the selected filters."
              : `Data service returned ${r.status}. Please try again.`,
          );
        return r.json();
      })
      .then((data) => {
        if (!c.signal.aborted)
          setResult({ key, data, error: "", loading: false });
      })
      .catch((e) => {
        if (!c.signal.aborted)
          setResult({ key, error: e.message, loading: false });
      });
    return () => c.abort();
  }, [key, path, enabled]);
  return {
    ...(!enabled
      ? { data: undefined, error: "", loading: false }
      : result.key === key
        ? result
        : { data: undefined, error: "", loading: true }),
    retry: () => setVersion((v) => v + 1),
  };
}
export type Evidence = {
  key: string;
  label: string;
  value: number | null;
  sample: number;
  minimum: number;
  threshold: number;
  direction: "above" | "below";
  unit: "rate" | "score";
  available: boolean;
  triggered: boolean;
};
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
  evidence: Evidence[];
};
export type MerchantResult = {
  monitoring: {
    assessed: number;
    with_signals: number;
    insufficient_observations: number;
    signal_counts: Record<string, number>;
  };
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

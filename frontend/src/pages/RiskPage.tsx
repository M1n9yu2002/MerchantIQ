import { useState } from "react";
import { useAPI, params, type Filters, type MerchantResult } from "../api";
import {
  State,
  PageHeading,
  KPIs,
  number,
  pct,
  Section,
  Pager,
} from "../components";
import { BarChart } from "../analytics/BarChart";
import { MerchantTable } from "../analytics/MerchantTable";
import { RuleDefinitions } from "../analytics/RiskEvidence";
const labels: Record<string, string> = {
  delivery: "Late delivery",
  cancellation: "Cancellation",
  reviews: "Low reviews",
  growth: "GMV decline",
};
export function RiskPage({
  filters,
  onMerchant,
}: {
  filters: Filters;
  onMerchant: (id: string) => void;
}) {
  const [queue, setQueue] = useState("triggered"),
    [offset, setOffset] = useState(0);
  const r = useAPI<MerchantResult>(
    `merchants?${params(filters)}&sort=risk&signal=${queue}&offset=${offset}`,
  );
  const d = r.data;
  return (
    <>
      <PageHeading
        title="Merchant risk signals"
        description="An explainable monitoring workspace for historical merchant outcomes."
      />
      <State {...r}>
        {d && (
          <>
            <KPIs
              items={[
                {
                  label: "Merchants assessed",
                  value: number(d.monitoring.assessed),
                  note: "With orders in the selected scope",
                },
                {
                  label: "With triggered signals",
                  value: number(d.monitoring.with_signals),
                  note: `${pct(d.monitoring.assessed ? d.monitoring.with_signals / d.monitoring.assessed : null)} of assessed merchants`,
                },
                {
                  label: "Incomplete evidence",
                  value: number(d.monitoring.insufficient_observations),
                  note: "At least one rule lacks observations",
                },
              ]}
            />
            <div className="split monitoring-summary">
              <Section
                title="Observed signal types"
                description="A merchant can trigger more than one rule; counts are not additive."
              >
                <BarChart
                  rows={Object.entries(d.monitoring.signal_counts).map(
                    ([key, value]) => ({ label: labels[key], value }),
                  )}
                  label="Signal type distribution"
                />
              </Section>
              <Section
                title="Interpret the evidence"
                description="Illustrative rules, not predictions."
              >
                <p>
                  Each rule has a minimum sample of 20. Coverage is shown for
                  all four rules, including a positive prior GMV baseline for
                  growth.
                </p>
                <p>
                  <strong>No rule triggered</strong> means the observed
                  thresholds were not crossed.{" "}
                  <strong>Insufficient observations</strong> means at least one
                  rule cannot be evaluated. Neither establishes low risk.
                </p>
                <p className="comparison-note">
                  Previous period: {d.comparison.start} — {d.comparison.end}. A
                  sparse source tail can affect comparisons; inspect dates and
                  samples before interpretation.
                </p>
              </Section>
            </div>
          </>
        )}
      </State>
      <Section
        title="Merchant monitoring queue"
        description="Inspect the observed rate, sample and threshold behind each rule."
        action={
          <label className="inline-label">
            Queue
            <select
              aria-label="Monitoring queue"
              value={queue}
              onChange={(e) => {
                setQueue(e.target.value);
                setOffset(0);
              }}
            >
              <option value="triggered">Triggered signals</option>
              <option value="all">All assessed merchants</option>
              <option value="insufficient">Incomplete evidence</option>
            </select>
          </label>
        }
      >
        <State {...r}>
          {d && (
            <>
              <MerchantTable rows={d.rows} onMerchant={onMerchant} monitoring />
              <Pager offset={offset} total={d.total} onChange={setOffset} />
            </>
          )}
        </State>
      </Section>
      <RuleDefinitions />
    </>
  );
}

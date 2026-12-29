import { type Merchant } from "../api";
import { Table, number, pct, decimal } from "../components";
export function RiskEvidence({ merchant }: { merchant: Merchant }) {
  const available = merchant.evidence.filter((e) => e.available).length;
  return (
    <div className="risk-evidence">
      {merchant.reasons.length ? (
        <ul className="signals">
          {merchant.evidence
            .filter((e) => e.triggered)
            .map((e) => (
              <li key={e.key}>{e.label}</li>
            ))}
        </ul>
      ) : (
        <span className="muted">No rule triggered</span>
      )}
      <small>
        {available}/4 rules observable
        {available < 4 ? " · incomplete evidence" : ""}
      </small>
      <details>
        <summary>Inspect evidence</summary>
        <Table
          caption="Merchant rule evidence"
          rows={merchant.evidence}
          keyOf={(e) => e.key}
          columns={[
            { title: "Rule", render: (e) => e.label },
            {
              title: "Observed",
              numeric: true,
              render: (e) =>
                e.unit === "rate" ? pct(e.value) : decimal(e.value),
            },
            {
              title: "Sample",
              numeric: true,
              render: (e) => `${number(e.sample)} / ${e.minimum} min.`,
            },
            {
              title: "Trigger",
              render: (e) =>
                `${e.direction === "above" ? ">" : "<"} ${e.unit === "rate" ? pct(e.threshold) : decimal(e.threshold)}`,
            },
            {
              title: "Result",
              render: (e) =>
                e.triggered
                  ? "Triggered"
                  : e.available
                    ? "Not triggered"
                    : "Insufficient observations",
            },
          ]}
        />
      </details>
    </div>
  );
}
export function RuleDefinitions() {
  return (
    <details className="method-note">
      <summary>Rule definitions</summary>
      <div className="rule-grid">
        {[
          {
            title: "Late delivery",
            rule: "More than 20% late",
            sample: "At least 20 observed delivered orders",
          },
          {
            title: "Cancellation",
            rule: "More than 5% cancelled",
            sample: "At least 20 selected orders",
          },
          {
            title: "Review average",
            rule: "Below 3.5 / 5",
            sample: "At least 20 reviewed orders",
          },
          {
            title: "GMV decline",
            rule: "More than 30% decline",
            sample: "At least 20 prior eligible orders; positive prior GMV",
          },
        ].map((r) => (
          <div key={r.title}>
            <h3>{r.title}</h3>
            <strong>{r.rule}</strong>
            <p>{r.sample}</p>
          </div>
        ))}
      </div>
      <p>
        Illustrative historical monitoring rules, not predictive probabilities.
        Delivery and review outcomes describe the full order, shared by its
        participating merchants. Small samples may trigger no rules; this does
        not establish low risk.
      </p>
    </details>
  );
}

import { tr } from "../i18n";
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
              <li key={e.key}>{tr(e.label)}</li>
            ))}
        </ul>
      ) : (
        <span className="muted">{tr("No rule triggered")} </span>
      )}
      <small>
        {available}
        {tr("/4 rules observable")}{" "}
        {available < 4 ? tr(" · incomplete evidence") : ""}
      </small>
      <details>
        <summary>{tr("Inspect evidence")} </summary>
        <Table
          caption={tr("Merchant rule evidence")}
          rows={merchant.evidence}
          keyOf={(e) => e.key}
          columns={[
            { title: tr("Rule"), render: (e) => tr(e.label) },
            {
              title: tr("Observed"),
              numeric: true,
              render: (e) =>
                e.unit === "rate" ? pct(e.value) : decimal(e.value),
            },
            {
              title: tr("Sample"),
              numeric: true,
              render: (e) =>
                tr("{v0} / {v1} min.", {
                  v0: number(e.sample),
                  v1: number(e.minimum),
                }),
            },
            {
              title: tr("Trigger"),
              render: (e) =>
                `${e.direction === "above" ? ">" : "<"} ${e.unit === "rate" ? pct(e.threshold) : decimal(e.threshold)}`,
            },
            {
              title: tr("Result"),
              render: (e) =>
                e.triggered
                  ? tr("Triggered")
                  : e.available
                    ? tr("Not triggered")
                    : tr("Insufficient observations"),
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
      <summary>{tr("Rule definitions")} </summary>
      <div className="rule-grid">
        {[
          {
            title: tr("Late delivery"),
            rule: tr("More than 20% late"),
            sample: tr("At least 20 observed delivered orders"),
          },
          {
            title: tr("Cancellation"),
            rule: tr("More than 5% cancelled"),
            sample: tr("At least 20 selected orders"),
          },
          {
            title: tr("Review average"),
            rule: tr("Below 3.5 / 5"),
            sample: tr("At least 20 reviewed orders"),
          },
          {
            title: tr("GMV decline"),
            rule: tr("More than 30% decline"),
            sample: tr("At least 20 prior eligible orders; positive prior GMV"),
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
        {tr(
          "Illustrative historical monitoring rules, not predictive probabilities. Delivery and review outcomes describe the full order, shared by its participating merchants. Small samples may trigger no rules; this does not establish low risk.",
        )}{" "}
      </p>
    </details>
  );
}

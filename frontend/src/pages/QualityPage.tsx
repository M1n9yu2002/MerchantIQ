import { CheckCircle2, AlertTriangle, XCircle, Clock3 } from "lucide-react";
import { useAPI, type Quality } from "../api";
import {
  State,
  Table,
  number,
  KPIs,
  PageHeading,
  Section,
} from "../components";
export function QualityPage() {
  const r = useAPI<Quality>("quality");
  const d = r.data;
  const checks = d?.checks.filter((c) => c.severity === "error") ?? [],
    warnings = d?.checks.filter((c) => c.severity === "warning") ?? [];
  return (
    <>
      <PageHeading
        title="Data quality monitoring"
        description="Global source snapshot. Dashboard filters do not apply to this view."
      />
      <State {...r}>
        {d && (
          <>
            <KPIs
              items={[
                {
                  label: "Publication checks passed",
                  value: `${checks.filter((c) => c.failures === 0).length} / ${checks.length}`,
                  note: "Gates evaluated before publication",
                },
                {
                  label: "Source warnings",
                  value: number(warnings.filter((c) => c.failures > 0).length),
                  note: "Retained source limitations",
                },
                {
                  label: "Source rows",
                  value: number(d.manifest.reduce((n, f) => n + f.rows, 0)),
                  note: `${d.manifest.length} original CSV files`,
                },
              ]}
            />
            <div className="ingestion-banner">
              <CheckCircle2 size={19} className="positive" />
              <div>
                <strong>Last successful ingestion</strong>
                <p>
                  {new Date(d.finished_at).toLocaleString("en-GB")} · Published
                  warehouse preserved until the next successful load.
                </p>
              </div>
            </div>
            <Section
              title="Publication-gating checks"
              description="Validation errors must be zero before a warehouse version can be published."
            >
              <Table
                caption="Publication validation"
                rows={checks}
                keyOf={(c) => c.name}
                columns={[
                  { title: "Check", render: (c) => c.name },
                  {
                    title: "Result",
                    render: (c) => (
                      <span
                        className={
                          c.failures
                            ? "negative status-inline"
                            : "positive status-inline"
                        }
                      >
                        {c.failures ? (
                          <XCircle size={15} />
                        ) : (
                          <CheckCircle2 size={15} />
                        )}{" "}
                        {c.failures ? "Failed" : "Passed"}
                      </span>
                    ),
                  },
                  {
                    title: "Failures",
                    numeric: true,
                    render: (c) => number(c.failures),
                  },
                ]}
              />
            </Section>
            <Section
              title="Source warnings & reconciliation"
              description="These observations are retained, reported and never silently repaired."
            >
              <Table
                caption="Source warning evidence"
                rows={warnings}
                keyOf={(c) => c.name}
                columns={[
                  { title: "Observation", render: (c) => c.name },
                  {
                    title: "Status",
                    render: (c) => (
                      <span
                        className={
                          "status-inline " +
                          (c.failures ? "warning-text" : "muted")
                        }
                      >
                        {c.failures ? (
                          <AlertTriangle size={15} />
                        ) : (
                          <CheckCircle2 size={15} />
                        )}{" "}
                        {c.failures ? "Source warning" : "No affected rows"}
                      </span>
                    ),
                  },
                  {
                    title: "Affected rows",
                    numeric: true,
                    render: (c) => number(c.failures),
                  },
                ]}
              />
              <p className="chart-note">
                Payment totals reconcile from raw to the order fact.
                Payment-versus-basket discrepancies are a separate source
                observation, not a failed aggregation check.
              </p>
            </Section>
            <Section
              title="Recent ingestion attempts"
              description="Failed attempts retain the previous published warehouse; historical failures remain visible."
            >
              <Table
                caption="Ingestion attempt history"
                rows={d.attempts}
                keyOf={(c) => c.started_at}
                columns={[
                  {
                    title: "Started",
                    render: (c) =>
                      new Date(c.started_at).toLocaleString("en-GB"),
                  },
                  {
                    title: "Finished",
                    render: (c) =>
                      c.finished_at
                        ? new Date(c.finished_at).toLocaleString("en-GB")
                        : "Not finished",
                  },
                  {
                    title: "Status",
                    render: (c) => (
                      <span
                        className={
                          "status-inline " +
                          (c.status === "failed"
                            ? "negative"
                            : c.status === "succeeded"
                              ? "positive"
                              : "warning-text")
                        }
                      >
                        {c.status === "failed" ? (
                          <XCircle size={15} />
                        ) : c.status === "succeeded" ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Clock3 size={15} />
                        )}{" "}
                        {c.status}
                      </span>
                    ),
                  },
                  {
                    title: "Technical evidence",
                    render: (c) => <code>{c.error ?? "—"}</code>,
                  },
                ]}
              />
              <p className="chart-note">
                DivisionByZero entries are retained resilience-test failures.
                Interrupted attempts can remain marked running and require
                investigation.
              </p>
            </Section>
            <Section
              title="Source manifest"
              description="Original file counts, SHA-256 hashes and per-column missing values."
            >
              <Table
                caption="Source provenance manifest"
                rows={d.manifest}
                keyOf={(c) => c.file}
                columns={[
                  { title: "File", render: (c) => <code>{c.file}</code> },
                  {
                    title: "Rows",
                    numeric: true,
                    render: (c) => number(c.rows),
                  },
                  {
                    title: "Evidence",
                    render: (c) => (
                      <details>
                        <summary>Hash & missing values</summary>
                        <p className="hash mono">SHA-256: {c.sha256}</p>
                        <pre>{JSON.stringify(c.nulls, null, 2)}</pre>
                      </details>
                    ),
                  },
                ]}
              />
            </Section>
            <div className="reference-links">
              <a
                href="/api/reference/architecture"
                target="_blank"
                rel="noreferrer"
              >
                Data lineage & ERD ↗
              </a>
              <a href="/api/reference/kpis" target="_blank" rel="noreferrer">
                Metric methodology ↗
              </a>
              <a
                href="/api/reference/provenance"
                target="_blank"
                rel="noreferrer"
              >
                Provenance & licence ↗
              </a>
              <a
                href="/api/reference/data-dictionary"
                target="_blank"
                rel="noreferrer"
              >
                Data dictionary ↗
              </a>
            </div>
          </>
        )}
      </State>
    </>
  );
}

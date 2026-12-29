import { tr, sourceStatus, getLocale } from "../i18n";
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
        title={tr("Data quality monitoring")}
        description={tr(
          "Global source snapshot. Dashboard filters do not apply to this view.",
        )}
      />
      <State {...r}>
        {d && (
          <>
            <KPIs
              items={[
                {
                  label: tr("Publication checks passed"),
                  value: `${checks.filter((c) => c.failures === 0).length} / ${checks.length}`,
                  note: tr("Gates evaluated before publication"),
                },
                {
                  label: tr("Source warnings"),
                  value: number(warnings.filter((c) => c.failures > 0).length),
                  note: tr("Retained source limitations"),
                },
                {
                  label: tr("Source rows"),
                  value: number(d.manifest.reduce((n, f) => n + f.rows, 0)),
                  note: tr("{v0} original CSV files", {
                    v0: d.manifest.length,
                  }),
                },
              ]}
            />
            <div className="ingestion-banner">
              <CheckCircle2 size={19} className="positive" />
              <div>
                <strong>{tr("Last successful ingestion")} </strong>
                <p>
                  {new Date(d.finished_at).toLocaleString(getLocale())}{" "}
                  {tr(
                    "· Published warehouse preserved until the next successful load.",
                  )}{" "}
                </p>
              </div>
            </div>
            <Section
              title={tr("Publication-gating checks")}
              description={tr(
                "Validation errors must be zero before a warehouse version can be published.",
              )}
            >
              <Table
                caption={tr("Publication validation")}
                rows={checks}
                keyOf={(c) => c.name}
                columns={[
                  { title: tr("Check"), render: (c) => c.name },
                  {
                    title: tr("Result"),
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
                        {c.failures ? tr("Failed") : tr("Passed")}
                      </span>
                    ),
                  },
                  {
                    title: tr("Failures"),
                    numeric: true,
                    render: (c) => number(c.failures),
                  },
                ]}
              />
            </Section>
            <Section
              title={tr("Source warnings & reconciliation")}
              description={tr(
                "These observations are retained, reported and never silently repaired.",
              )}
            >
              <Table
                caption={tr("Source warning evidence")}
                rows={warnings}
                keyOf={(c) => c.name}
                columns={[
                  { title: tr("Observation"), render: (c) => c.name },
                  {
                    title: tr("Status"),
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
                        {c.failures
                          ? tr("Source warning")
                          : tr("No affected rows")}
                      </span>
                    ),
                  },
                  {
                    title: tr("Affected rows"),
                    numeric: true,
                    render: (c) => number(c.failures),
                  },
                ]}
              />
              <p className="chart-note">
                {tr(
                  "Payment totals reconcile from raw to the order fact. Payment-versus-basket discrepancies are a separate source observation, not a failed aggregation check.",
                )}{" "}
              </p>
            </Section>
            <Section
              title={tr("Recent ingestion attempts")}
              description={tr(
                "Failed attempts retain the previous published warehouse; historical failures remain visible.",
              )}
            >
              <Table
                caption={tr("Ingestion attempt history")}
                rows={d.attempts}
                keyOf={(c) => c.started_at}
                columns={[
                  {
                    title: tr("Started"),
                    render: (c) =>
                      new Date(c.started_at).toLocaleString(getLocale()),
                  },
                  {
                    title: tr("Finished"),
                    render: (c) =>
                      c.finished_at
                        ? new Date(c.finished_at).toLocaleString(getLocale())
                        : tr("Not finished"),
                  },
                  {
                    title: tr("Status"),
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
                        {sourceStatus(c.status)}
                      </span>
                    ),
                  },
                  {
                    title: tr("Technical evidence"),
                    render: (c) => <code>{c.error ?? "—"}</code>,
                  },
                ]}
              />
              <p className="chart-note">
                {tr(
                  "DivisionByZero entries are retained resilience-test failures. Interrupted attempts can remain marked running and require investigation.",
                )}{" "}
              </p>
            </Section>
            <Section
              title={tr("Source manifest")}
              description={tr(
                "Original file counts, SHA-256 hashes and per-column missing values.",
              )}
            >
              <Table
                caption={tr("Source provenance manifest")}
                rows={d.manifest}
                keyOf={(c) => c.file}
                columns={[
                  { title: tr("File"), render: (c) => <code>{c.file}</code> },
                  {
                    title: tr("Rows"),
                    numeric: true,
                    render: (c) => number(c.rows),
                  },
                  {
                    title: tr("Evidence"),
                    render: (c) => (
                      <details>
                        <summary>{tr("Hash & missing values")} </summary>
                        <p className="hash mono">
                          {tr("SHA-256:")} {c.sha256}
                        </p>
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
                {tr("Data lineage & ERD ↗")}{" "}
              </a>
              <a href="/api/reference/kpis" target="_blank" rel="noreferrer">
                {tr("Metric methodology ↗")}{" "}
              </a>
              <a
                href="/api/reference/provenance"
                target="_blank"
                rel="noreferrer"
              >
                {tr("Provenance & licence ↗")}{" "}
              </a>
              <a
                href="/api/reference/data-dictionary"
                target="_blank"
                rel="noreferrer"
              >
                {tr("Data dictionary ↗")}{" "}
              </a>
            </div>
          </>
        )}
      </State>
    </>
  );
}

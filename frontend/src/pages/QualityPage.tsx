import { useAPI, type Quality } from "../api";
import { State, Table, number } from "../components";
export function QualityPage() {
  const r = useAPI<Quality>("quality");
  const d = r.data;
  return (
    <State {...r}>
      <h2>Data quality monitoring</h2>
      <p>
        Global source snapshot: dashboard filters do not apply. Error checks
        gate publication. Warnings describe retained source limitations.
      </p>
      {d && (
        <>
          <p>
            Last successful load: {new Date(d.finished_at).toLocaleString()} ·{" "}
            <span className="badge">
              {
                d.checks.filter(
                  (x) => x.severity === "error" && x.failures === 0,
                ).length
              }{" "}
              checks passed
            </span>
          </p>
          <section className="card">
            <h3>Validation & reconciliation</h3>
            <Table
              rows={d.checks}
              keyOf={(r) => r.name}
              columns={[
                { title: "Check", render: (r) => r.name },
                { title: "Severity", render: (r) => r.severity },
                {
                  title: "Affected rows / failures",
                  render: (r) => (
                    <span className={r.failures ? "warning" : "pass"}>
                      {number(r.failures)}
                    </span>
                  ),
                },
              ]}
            />
          </section>
          <section className="card">
            <h3>Recent ingestion attempts</h3>
            <p>
              A failed attempt retains the previous published warehouse.
              Interrupted runs may remain marked running and should be
              investigated.
            </p>
            <Table
              rows={d.attempts}
              keyOf={(r) => r.started_at}
              columns={[
                {
                  title: "Started",
                  render: (r) => new Date(r.started_at).toLocaleString(),
                },
                { title: "Status", render: (r) => r.status },
                { title: "Error", render: (r) => r.error ?? "—" },
              ]}
            />
          </section>
          <section className="card">
            <h3>Source manifest</h3>
            <Table
              rows={d.manifest}
              keyOf={(r) => r.file}
              columns={[
                {
                  title: "File",
                  render: (r) => <span className="mono">{r.file}</span>,
                },
                { title: "Rows", render: (r) => number(r.rows) },
                {
                  title: "Evidence",
                  render: (r) => (
                    <details>
                      <summary>Hash & missing values</summary>
                      <p className="mono hash">SHA-256: {r.sha256}</p>
                      <pre>{JSON.stringify(r.nulls, null, 2)}</pre>
                    </details>
                  ),
                },
              ]}
            />
          </section>
        </>
      )}
    </State>
  );
}

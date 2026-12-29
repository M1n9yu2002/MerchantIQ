import { tr } from "../i18n";
import { useEffect, useState } from "react";
import { PageHeading, State } from "../components";
const docs = [
  ["kpis", "KPI contracts"],
  ["architecture", "Architecture & lineage"],
  ["data-dictionary", "Data dictionary"],
  ["provenance", "Provenance & licence"],
  ["phase2.1-design-system", "Design system"],
  ["frontend-architecture", "Frontend architecture"],
];
export function MethodologyPage() {
  const [document, setDocument] = useState("kpis");
  const [result, setResult] = useState({ key: "", text: "", error: "" });
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/reference/" + document, { signal: c.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(tr("Reference is temporarily unavailable."));
        return r.text();
      })
      .then((text) => {
        if (!c.signal.aborted) setResult({ key: document, text, error: "" });
      })
      .catch((e) => {
        if (!c.signal.aborted)
          setResult({ key: document, text: "", error: e.message });
      });
    return () => c.abort();
  }, [document]);
  return (
    <>
      <PageHeading
        title="Methodology & references"
        description={tr(
          "Auditable definitions, source limitations and technical documentation.",
        )}
      />
      <label className="document-select">
        {tr("Reference document")}{" "}
        <select value={document} onChange={(e) => setDocument(e.target.value)}>
          {docs.map(([id, label]) => (
            <option key={id} value={id}>
              {tr(label)}
            </option>
          ))}
        </select>
      </label>
      <State loading={result.key !== document} error={result.error}>
        <article className="panel documentation">
          <a
            href={"/api/reference/" + document}
            target="_blank"
            rel="noreferrer"
          >
            {tr("Open original Markdown reference ↗")}{" "}
          </a>
          <small>{tr("Original English technical source")}</small>
          <pre lang="en-GB">{result.text}</pre>
        </article>
      </State>
    </>
  );
}

import { tr } from "../i18n";
import { useAPI, params, type Filters, type Summary, type Trend } from "../api";
import { State, KPIs, number, money, PageHeading } from "../components";
import { KeyInsights } from "../analytics/KeyInsights";
import { TrendChart } from "../analytics/TrendChart";
export function Overview({ filters }: { filters: Filters }) {
  const r = useAPI<{ summary: Summary; trends: Trend[] }>(
    "overview?" + params(filters),
  );
  const d = r.data;
  return (
    <>
      <PageHeading
        title={tr("Executive overview")}
        description={tr(
          "Merchandise performance across the selected marketplace scope.",
        )}
      />
      <State {...r}>
        {d && (
          <>
            <KPIs
              items={[
                {
                  label: "GMV",
                  value: money(d.summary.gmv),
                  note: tr("Booked merchandise · excludes freight"),
                },
                {
                  label: tr("Eligible orders"),
                  value: number(d.summary.orders),
                  note: tr("Excludes cancelled / unavailable"),
                },
                {
                  label: tr("Average order value"),
                  value: money(d.summary.aov),
                  note: tr("GMV / distinct eligible orders"),
                },
                {
                  label: tr("Active merchants"),
                  value: number(d.summary.active_merchants),
                  note: tr("With an eligible contribution"),
                },
              ]}
            />
            <TrendChart rows={d.trends} filters={filters} />
            <KeyInsights filters={filters} />
            <details className="method-note">
              <summary>{tr("Scope & metric definitions")} </summary>
              <p>
                {tr(
                  "GMV is booked merchandise value in BRL, not net revenue or collected cash. Eligible orders have items and are neither cancelled nor unavailable. A merchant-state filter selects matching seller contributions while counting each order once. Missing denominators remain unavailable (—). Growth is available at merchant level when a valid prior baseline exists.",
                )}{" "}
              </p>
              <a href="?view=methodology">
                {tr("Read the full KPI methodology")}{" "}
              </a>
            </details>
          </>
        )}
      </State>
    </>
  );
}

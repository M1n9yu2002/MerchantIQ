import { tr } from "../i18n";
import { useState } from "react";
import { Search } from "lucide-react";
import { useAPI, params, type Filters, type MerchantResult } from "../api";
import { State, Pager, PageHeading, Section, number } from "../components";
import { MerchantTable } from "../analytics/MerchantTable";
export function Merchants({
  filters,
  onMerchant,
}: {
  filters: Filters;
  onMerchant: (id: string) => void;
}) {
  const [offset, setOffset] = useState(0),
    [sort, setSort] = useState("gmv"),
    [size, setSize] = useState(50),
    [search, setSearch] = useState(""),
    [query, setQuery] = useState("");
  const r = useAPI<MerchantResult>(
    `merchants?${params(filters)}&offset=${offset}&limit=${size}&sort=${sort}&q=${encodeURIComponent(query)}`,
  );
  const d = r.data;
  return (
    <>
      <PageHeading
        title={tr("Merchant performance")}
        description={tr(
          "Compare merchandise contribution, growth and customer outcomes.",
        )}
      />
      <Section
        className="ranking-table"
        title={tr("Merchant ranking")}
        description={tr(
          "Merchant order counts are not additive: an order can contain items from more than one seller.",
        )}
      >
        <div className="table-toolbar">
          <form
            className="search-form"
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(search.trim());
              setOffset(0);
            }}
          >
            <label className="search-field">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">{tr("Search merchants")} </span>
              <input
                value={search}
                placeholder={tr("Merchant ID, city or state")}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <button type="submit">{tr("Search")} </button>
            {query && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setQuery("");
                  setOffset(0);
                }}
              >
                {tr("Clear search")}{" "}
              </button>
            )}
          </form>
          <label className="inline-label">
            {tr("Sort by")}{" "}
            <select
              aria-label={tr("Sort by")}
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setOffset(0);
              }}
            >
              <option value="gmv">{tr("GMV")} </option>
              <option value="growth">{tr("GMV growth")} </option>
              <option value="risk">{tr("Number of risk signals")} </option>
            </select>
          </label>
        </div>
        <State {...r}>
          {d && (
            <>
              <p className="comparison-note">
                {number(d.total)}{" "}
                {tr("matching merchants · Growth compares with")}{" "}
                {d.comparison.start} {tr("to")} {d.comparison.end}{" "}
                {tr(
                  "(equal day span, not seasonally adjusted). A dash means no positive prior GMV baseline.",
                )}{" "}
              </p>
              <MerchantTable
                rows={d.rows}
                onMerchant={onMerchant}
                sort={sort}
                onSort={(key) => {
                  setSort(key);
                  setOffset(0);
                }}
              />
              <Pager
                offset={offset}
                total={d.total}
                size={size}
                onChange={setOffset}
                onSize={(n) => {
                  setSize(n);
                  setOffset(0);
                }}
              />
            </>
          )}
        </State>
      </Section>
    </>
  );
}

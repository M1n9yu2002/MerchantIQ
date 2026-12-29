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
        title="Merchant performance"
        description="Compare merchandise contribution, growth and customer outcomes."
      />
      <Section
        title="Merchant ranking"
        description="Merchant order counts are not additive: an order can contain items from more than one seller."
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
              <span className="sr-only">Search merchants</span>
              <input
                value={search}
                placeholder="Merchant ID, city or state"
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <button type="submit">Search</button>
            {query && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setQuery("");
                  setOffset(0);
                }}
              >
                Clear search
              </button>
            )}
          </form>
          <label className="inline-label">
            Sort by
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setOffset(0);
              }}
            >
              <option value="gmv">GMV</option>
              <option value="growth">GMV growth</option>
              <option value="risk">Number of risk signals</option>
            </select>
          </label>
        </div>
        <State {...r}>
          {d && (
            <>
              <p className="comparison-note">
                {number(d.total)} matching merchants · Growth compares with{" "}
                {d.comparison.start} to {d.comparison.end} (equal day span, not
                seasonally adjusted). A dash means no positive prior GMV
                baseline.
              </p>
              <MerchantTable rows={d.rows} onMerchant={onMerchant} />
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

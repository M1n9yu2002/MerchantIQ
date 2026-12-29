import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { defaults, useAPI, type Filters } from "./api";
import { FilterBar } from "./components";
import {
  Overview,
  Merchants,
  MerchantDetail,
  FulfilmentPage,
  CohortsPage,
  QualityPage,
  OrderModal,
} from "./pages";
import "./styles.css";
const tabs = [
  ["overview", "Overview"],
  ["merchants", "Merchants"],
  ["cohorts", "Customers"],
  ["fulfilment", "Fulfilment"],
  ["risk", "Risk signals"],
  ["quality", "Data quality"],
];
function readURL() {
  const p = new URLSearchParams(location.search);
  return {
    view: p.get("view") ?? "overview",
    filters: Object.fromEntries(
      Object.entries(defaults).map(([k, v]) => [k, p.get(k) ?? v]),
    ) as Filters,
  };
}
function App() {
  const [page, setPage] = useState(readURL);
  const [order, setOrder] = useState("");
  const meta = useAPI<{ start: string; end: string; states: string[] }>("meta");
  useEffect(() => {
    const back = () => {
      setPage(readURL());
      setOrder("");
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  const navigate = (view: string, filters = page.filters) => {
    const p = new URLSearchParams({
      view,
      ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)),
    });
    history.pushState(null, "", "?" + p.toString());
    setPage({ view, filters });
    setOrder("");
  };
  const onMerchant = (merchant: string) => {
    navigate("merchant", { ...page.filters, merchant });
    window.scrollTo(0, 0);
  };
  return (
    <>
      <header>
        <div>
          <span className="eyebrow">Marketplace analytics · Olist, Brazil</span>
          <h1>Merchant Intelligence Platform</h1>
          <p>Merchant performance, customer behaviour and fulfilment quality</p>
        </div>
        <a href="/api/docs" target="_blank" rel="noreferrer">
          API docs ↗
        </a>
      </header>
      <nav aria-label="Main navigation">
        {tabs.map(([v, label]) => (
          <button
            key={v}
            aria-current={page.view === v ? "page" : undefined}
            onClick={() => navigate(v, { ...page.filters, merchant: "" })}
          >
            {label}
          </button>
        ))}
      </nav>
      <main>
        <div className="source-note">
          Real, anonymised Olist transactions ·{" "}
          {meta.data ? `${meta.data.start} – ${meta.data.end}` : "2016–2018"} ·
          Historical ecommerce portfolio; not Uber Eats data.
        </div>
        <FilterBar
          value={page.filters}
          states={meta.data?.states ?? []}
          onApply={(filters) => navigate(page.view, filters)}
          onReset={() =>
            navigate(
              "overview",
              meta.data
                ? { ...defaults, start: meta.data.start, end: meta.data.end }
                : defaults,
            )
          }
        />
        {meta.error && (
          <p className="error" role="alert">
            Data service unavailable. Run the ingestion pipeline and check the
            API. {meta.error}
          </p>
        )}
        {page.view === "overview" ? (
          <Overview filters={page.filters} />
        ) : page.view === "merchants" ? (
          <Merchants filters={page.filters} onMerchant={onMerchant} />
        ) : page.view === "merchant" ? (
          <MerchantDetail filters={page.filters} onOrder={setOrder} />
        ) : page.view === "cohorts" ? (
          <CohortsPage filters={page.filters} />
        ) : page.view === "fulfilment" ? (
          <FulfilmentPage filters={page.filters} />
        ) : page.view === "risk" ? (
          <Merchants
            key="risk"
            filters={page.filters}
            onMerchant={onMerchant}
            risk
          />
        ) : page.view === "quality" ? (
          <QualityPage />
        ) : (
          <p>Unknown page. Select a view above.</p>
        )}
      </main>
      <footer>
        Source:{" "}
        <a href="https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce">
          Olist Brazilian E-Commerce Public Dataset
        </a>{" "}
        · CC BY-NC-SA 4.0 · BRL, nominal values · Dates follow source-local
        timestamps.
      </footer>
      {order && <OrderModal id={order} onClose={() => setOrder("")} />}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

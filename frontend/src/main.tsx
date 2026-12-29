import { MotionConfig } from "motion/react";
import { tr, useLocale } from "./i18n";
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { defaults, useAPI, type Filters } from "./api";
import { FilterBar } from "./components";
import { Shell } from "./Shell";
import {
  Overview,
  Merchants,
  MerchantDetail,
  FulfilmentPage,
  CohortsPage,
  QualityPage,
  OrderModal,
  RiskPage,
  MethodologyPage,
} from "./pages";
import "./tokens.css";
import "./styles.css";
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
  const locale = useLocale();
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = "MerchantIQ — " + tr("Merchant Intelligence & Analytics");
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        "content",
        tr(
          "MerchantIQ is an independent historical ecommerce portfolio by Mingyu Wang. No affiliation with Uber, Uber Eats or Olist.",
        ),
      );
  }, [locale]);
  const [page, setPage] = useState(readURL),
    [order, setOrder] = useState("");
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
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const scopeKey = JSON.stringify(page.filters);
  return (
    <Shell
      view={page.view}
      onNavigate={(view) => {
        navigate(view, { ...page.filters, merchant: "" });
        window.scrollTo({ top: 0, behavior: "instant" });
      }}
      source={meta.data}
    >
      {page.view !== "quality" && page.view !== "methodology" && (
        <FilterBar
          value={page.filters}
          states={meta.data?.states ?? []}
          bounds={meta.data ?? defaults}
          onApply={(filters) =>
            navigate(
              page.view === "merchant" && !filters.merchant
                ? "merchants"
                : page.view,
              filters,
            )
          }
          onReset={() =>
            navigate(
              "overview",
              meta.data
                ? { ...defaults, start: meta.data.start, end: meta.data.end }
                : defaults,
            )
          }
        />
      )}
      {meta.error && (
        <p className="error data-state" role="alert">
          {tr("Data service unavailable.")} {meta.error}
        </p>
      )}
      {page.view === "overview" ? (
        <Overview filters={page.filters} />
      ) : page.view === "merchants" ? (
        <Merchants
          key={scopeKey}
          filters={page.filters}
          onMerchant={onMerchant}
        />
      ) : page.view === "merchant" ? (
        <MerchantDetail
          key={scopeKey}
          filters={page.filters}
          onOrder={setOrder}
          onBack={() =>
            navigate("merchants", { ...page.filters, merchant: "" })
          }
        />
      ) : page.view === "cohorts" ? (
        <CohortsPage key={scopeKey} filters={page.filters} />
      ) : page.view === "fulfilment" ? (
        <FulfilmentPage filters={page.filters} />
      ) : page.view === "risk" ? (
        <RiskPage
          key={scopeKey}
          filters={page.filters}
          onMerchant={onMerchant}
        />
      ) : page.view === "quality" ? (
        <QualityPage />
      ) : page.view === "methodology" ? (
        <MethodologyPage />
      ) : (
        <p>{tr("Unknown page. Select a view in the navigation.")} </p>
      )}
      {order && (
        <OrderModal
          id={order}
          merchant={page.filters.merchant}
          onClose={() => setOrder("")}
          onMerchant={(id) => {
            setOrder("");
            onMerchant(id);
          }}
        />
      )}
    </Shell>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </StrictMode>,
);

import { tr } from "./i18n";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Store,
  Users,
  Truck,
  ShieldAlert,
  Database,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  ArrowUpRight,
  BookOpen,
  Code2,
  ChartNoAxesCombined,
  SunMoon,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { LanguageControl } from "./LanguageControl";
import { Dialog } from "./components";
import { useAppearance, usePreference, useDismiss } from "./ui";
const destinations = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "merchants", label: "Merchants", icon: Store },
  { id: "cohorts", label: "Customers", icon: Users },
  { id: "fulfilment", label: "Fulfilment", icon: Truck },
  { id: "risk", label: "Risk signals", icon: ShieldAlert },
  { id: "quality", label: "Data quality", icon: Database },
];
export function Shell({
  view,
  onNavigate,
  children,
  source,
}: {
  view: string;
  onNavigate: (view: string) => void;
  children: ReactNode;
  source?: { start: string; end: string };
}) {
  const [collapsed, setCollapsed] = usePreference<boolean>(
    "mip-sidebar-collapsed",
    false,
  );
  const [appearance, setAppearance] = useAppearance();
  const [mobile, setMobile] = useState(false);
  const navMotion = useDismiss(() => setMobile(false));
  const menuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const media = matchMedia("(min-width: 961px)");
    const close = () => {
      if (media.matches) setMobile(false);
    };
    media.addEventListener("change", close);
    return () => media.removeEventListener("change", close);
  }, []);
  const navigate = (id: string) => {
    onNavigate(id);
    setMobile(false);
  };
  const contents = (isMobile = false) => (
    <>
      <div className="brand-row">
        <BrandMark />
        <span className="brand-text">
          {tr("Merchant Intelligence")} <span>{tr("Platform")} </span>
        </span>
        {isMobile && (
          <button
            className="icon-button drawer-close"
            aria-label={tr("Close navigation")}
            onClick={navMotion.dismiss}
          >
            <X size={20} />
          </button>
        )}
      </div>
      <div className="sidebar-section-label">{tr("Workspace")} </div>
      <nav
        aria-label={tr("Main navigation")}
        onKeyDown={(e) => {
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
          const buttons = [...e.currentTarget.querySelectorAll("button")];
          const i = buttons.indexOf(
            document.activeElement as HTMLButtonElement,
          );
          e.preventDefault();
          buttons[
            e.key === "Home"
              ? 0
              : e.key === "End"
                ? buttons.length - 1
                : (i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
                  buttons.length
          ]?.focus();
        }}
      >
        {destinations.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            aria-label={tr(label)}
            aria-current={
              view === id || (view === "merchant" && id === "merchants")
                ? "page"
                : undefined
            }
            onClick={() => navigate(id)}
            data-tooltip={tr(label)}
          >
            <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
            <span className="nav-label">{tr(label)}</span>
            <span className="nav-tooltip" aria-hidden="true">
              {tr(label)}
            </span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-section-label">{tr("Resources")} </div>
        <nav aria-label={tr("Resources")}>
          <button
            aria-label={tr("Methodology")}
            onClick={() => navigate("methodology")}
            aria-current={view === "methodology" ? "page" : undefined}
            data-tooltip={tr("Methodology")}
          >
            <BookOpen size={18} aria-hidden="true" />
            <span className="nav-label">{tr("Methodology")} </span>
            <span className="nav-tooltip" aria-hidden="true">
              {tr("Methodology")}{" "}
            </span>
          </button>
          <a
            href="/api/docs"
            target="_blank"
            rel="noreferrer"
            aria-label={tr("API documentation (opens in new tab)")}
          >
            <Code2 size={18} aria-hidden="true" />
            <span className="nav-label">
              {tr("API docs")} <ArrowUpRight size={13} />
            </span>
            <span className="nav-tooltip" aria-hidden="true">
              {tr("API documentation")}{" "}
            </span>
          </a>
          <a
            href="https://m1n9yu2002.github.io/zh/"
            target="_blank"
            rel="noreferrer"
            aria-label={tr("Mingyu Wang portfolio (opens in new tab)")}
          >
            <ArrowUpRight size={18} aria-hidden="true" />
            <span className="nav-label">{tr("Mingyu Wang")} </span>
            <span className="nav-tooltip" aria-hidden="true">
              {tr("Personal portfolio")}{" "}
            </span>
          </a>
        </nav>
        <LanguageControl />
        <label className="appearance-control" title={tr("Appearance")}>
          <SunMoon size={18} aria-hidden="true" />
          <span className="sr-only">{tr("Appearance")} </span>
          <select
            aria-label={tr("Appearance")}
            value={appearance}
            onChange={(e) => setAppearance(e.target.value as typeof appearance)}
          >
            <option value="system">{tr("System appearance")} </option>
            <option value="light">{tr("Light appearance")} </option>
            <option value="dark">{tr("Dark appearance")} </option>
          </select>
        </label>
        {!isMobile && (
          <button
            className="collapse-control"
            aria-label={
              collapsed ? tr("Expand sidebar") : tr("Collapse sidebar")
            }
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} />
            ) : (
              <PanelLeftClose size={18} />
            )}
            <span className="nav-label">{tr("Collapse sidebar")} </span>
            <span className="nav-tooltip" aria-hidden="true">
              {tr("Expand sidebar")}{" "}
            </span>
          </button>
        )}
      </div>
    </>
  );
  return (
    <div className={"app-shell " + (collapsed ? "sidebar-collapsed" : "")}>
      <a className="skip-link" href="#main-content">
        {tr("Skip to main content")}{" "}
      </a>
      <aside className="sidebar" aria-label={tr("Workspace sidebar")}>
        {contents()}
      </aside>
      <header className="mobile-topbar">
        <span>
          <BrandMark />
          {tr("Merchant Intelligence")}{" "}
        </span>
        <button
          ref={menuRef}
          className="icon-button"
          aria-label={tr("Open navigation")}
          aria-expanded={mobile}
          onClick={() => {
            navMotion.reset();
            setMobile(true);
          }}
        >
          <Menu size={22} />
        </button>
      </header>
      {mobile && (
        <Dialog
          label={tr("Navigation menu")}
          onClose={navMotion.dismiss}
          className={
            "mobile-nav-drawer " + (navMotion.closing ? "is-closing" : "")
          }
        >
          {contents(true)}
        </Dialog>
      )}
      <div className="workspace">
        <div className="workspace-bar">
          <span>{tr("Olist / Brazil marketplace")} </span>
          <span className="source-period">
            {tr("Source history ·")} {source?.start ?? "2016-09-04"} —{" "}
            {source?.end ?? "2018-10-17"}
          </span>
        </div>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer>
          <span>
            {tr(
              "MerchantIQ is an independent historical ecommerce portfolio by Mingyu Wang. No affiliation with Uber, Uber Eats or Olist.",
            )}
          </span>
          <span>
            <a href="https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce">
              {tr("Olist source")}{" "}
            </a>{" "}
            {tr("· CC BY-NC-SA 4.0 · BRL")}{" "}
          </span>
        </footer>
      </div>
    </div>
  );
}

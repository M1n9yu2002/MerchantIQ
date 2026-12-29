import {
  motion,
  LayoutGroup,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";
import {
  NavigationLabel,
  transitionFor,
  navigationDistance,
  navigationFeedback,
  controlFeedback,
} from "./navigation-motion";
import { NavigationGroup } from "./NavigationGroup";
import { tr } from "./i18n";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useMemo,
  type ReactNode,
} from "react";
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
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { LanguageControl } from "./LanguageControl";
import { AppearanceControl } from "./AppearanceControl";
import { Dialog } from "./components";
import { useAppearance, usePreference } from "./ui";
const destinations = [
  { id: "overview", label: "Overview", icon: motion.create(LayoutDashboard) },
  { id: "merchants", label: "Merchants", icon: motion.create(Store) },
  { id: "cohorts", label: "Customers", icon: motion.create(Users) },
  { id: "fulfilment", label: "Fulfilment", icon: motion.create(Truck) },
  { id: "risk", label: "Risk signals", icon: motion.create(ShieldAlert) },
  { id: "quality", label: "Data quality", icon: motion.create(Database) },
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
  const [closedGroups, setClosedGroups] = usePreference<string>(
    "mqi-closed-nav-groups",
    "",
  );
  const closed =
    typeof closedGroups === "string" ? closedGroups.split(",") : [];
  const activeId = view === "merchant" ? "merchants" : view;
  const activeGroup =
    activeId === "overview"
      ? "Workspace"
      : ["merchants", "cohorts", "fulfilment"].includes(activeId)
        ? "Analytics"
        : ["risk", "quality"].includes(activeId)
          ? "Monitoring"
          : "Resources";
  useEffect(() => {
    setClosedGroups((previous) =>
      typeof previous === "string"
        ? previous
            .split(",")
            .filter((x) => x !== activeGroup)
            .join(",")
        : "",
    );
  }, [activeGroup, view, setClosedGroups]);
  const toggleGroup = (label: string) =>
    setClosedGroups((previous) => {
      const values =
        typeof previous === "string" ? previous.split(",").filter(Boolean) : [];
      return values.includes(label)
        ? values.filter((x) => x !== label).join(",")
        : [...values, label].join(",");
    });
  const [appearance, setAppearance] = useAppearance();
  const [mobile, setMobile] = useState(false);
  const reduced = useReducedMotion();
  const groupId = useId();
  const width = useMemo(
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue(
          collapsed ? "--sidebar-collapsed" : "--sidebar-expanded",
        )
        .trim(),
    [collapsed],
  );
  const gestures = {
    initial: "rest",
    animate: "rest",
    whileHover: "hover",
    whileTap: "press",
  };
  const iconVariants = {
    rest: { x: 0 },
    hover: { x: reduced ? 0 : navigationDistance.icon },
    press: { x: 0 },
  };
  const hoverLayer = (
    <motion.span
      aria-hidden="true"
      className="nav-hover"
      variants={{
        rest: { opacity: 0 },
        hover: { opacity: 1 },
        press: { opacity: 0.8 },
      }}
      transition={transitionFor(reduced, "micro")}
    />
  );
  const indicator = (
    <motion.span
      aria-hidden="true"
      className="nav-active"
      layoutId="active-navigation"
      data-active-indicator
      style={{ borderRadius: 12 }}
      transition={transitionFor(reduced, "indicator")}
    />
  );
  const text = (children: ReactNode, isMobile: boolean, offset = 43) => (
    <AnimatePresence initial={false}>
      {(!collapsed || isMobile) && (
        <NavigationLabel offset={offset}>{children}</NavigationLabel>
      )}
    </AnimatePresence>
  );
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
    <LayoutGroup id={groupId + (isMobile ? "-mobile" : "-desktop")}>
      <div className="brand-row">
        <BrandMark />
        <AnimatePresence initial={false}>
          {(!collapsed || isMobile) && (
            <NavigationLabel className="brand-text" offset={48}>
              {tr("Merchant Intelligence")} <span>{tr("Platform")} </span>
            </NavigationLabel>
          )}
        </AnimatePresence>
        {isMobile && (
          <motion.button
            {...controlFeedback(reduced)}
            className="icon-button drawer-close"
            aria-label={tr("Close navigation")}
            onClick={() => setMobile(false)}
          >
            <X size={20} />
          </motion.button>
        )}
      </div>
      <motion.nav
        layout="position"
        transition={transitionFor(reduced, "sidebar")}
        aria-label={tr("Main navigation")}
        onKeyDown={(e) => {
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
          const buttons = [
            ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
              "button[data-tooltip]",
            ),
          ].filter(
            (b) => !b.closest("[inert]") && b.getClientRects().length > 0,
          );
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
        {["Workspace", "Analytics", "Monitoring"].map((label, index) => (
          <NavigationGroup
            key={label}
            label={label}
            compact={collapsed && !isMobile}
            open={!closed.includes(label)}
            onToggle={() => toggleGroup(label)}
            activeLabel={
              activeGroup === label
                ? destinations.find((d) => d.id === activeId)?.label
                : undefined
            }
          >
            {destinations
              .slice(
                index === 0 ? 0 : index === 1 ? 1 : 4,
                index === 0 ? 1 : index === 1 ? 4 : 6,
              )
              .map(({ id, label, icon: Icon }) => (
                <motion.button
                  {...gestures}
                  transition={transitionFor(reduced, "micro")}
                  style={{ backgroundColor: "transparent" }}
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
                  {hoverLayer}
                  {(view === id ||
                    (view === "merchant" && id === "merchants")) &&
                    indicator}
                  <Icon
                    size={19}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    variants={iconVariants}
                    transition={transitionFor(reduced, "micro")}
                  />
                  {text(tr(label), isMobile)}
                  <span className="nav-tooltip" aria-hidden="true">
                    {tr(label)}
                  </span>
                </motion.button>
              ))}
          </NavigationGroup>
        ))}
      </motion.nav>
      <div className="sidebar-bottom">
        <motion.nav
          layout="position"
          transition={transitionFor(reduced, "sidebar")}
          aria-label={tr("Resources")}
        >
          <NavigationGroup
            label="Resources"
            compact={collapsed && !isMobile}
            open={!closed.includes("Resources")}
            onToggle={() => toggleGroup("Resources")}
            activeLabel={view === "methodology" ? "Methodology" : undefined}
          >
            <motion.button
              {...gestures}
              transition={transitionFor(reduced, "micro")}
              style={{ backgroundColor: "transparent" }}
              aria-label={tr("Methodology")}
              onClick={() => navigate("methodology")}
              aria-current={view === "methodology" ? "page" : undefined}
              data-tooltip={tr("Methodology")}
            >
              {hoverLayer}
              {view === "methodology" && indicator}
              <BookOpen size={18} aria-hidden="true" />
              {text(<>{tr("Methodology")} </>, isMobile, 42)}
              <span className="nav-tooltip" aria-hidden="true">
                {tr("Methodology")}{" "}
              </span>
            </motion.button>
            <motion.a
              {...gestures}
              transition={transitionFor(reduced, "micro")}
              style={{ backgroundColor: "transparent" }}
              href="/api/docs"
              target="_blank"
              rel="noreferrer"
              aria-label={tr("API documentation (opens in new tab)")}
            >
              {hoverLayer}
              <Code2 size={18} aria-hidden="true" />
              {text(
                <>
                  {tr("API docs")} <ArrowUpRight size={13} />
                </>,
                isMobile,
                42,
              )}
              <span className="nav-tooltip" aria-hidden="true">
                {tr("API documentation")}{" "}
              </span>
            </motion.a>
            <motion.a
              {...gestures}
              transition={transitionFor(reduced, "micro")}
              style={{ backgroundColor: "transparent" }}
              href="https://m1n9yu2002.github.io/zh/"
              target="_blank"
              rel="noreferrer"
              aria-label={tr("Mingyu Wang portfolio (opens in new tab)")}
            >
              {hoverLayer}
              <ArrowUpRight size={18} aria-hidden="true" />
              {text(<>{tr("Mingyu Wang")} </>, isMobile, 42)}
              <span className="nav-tooltip" aria-hidden="true">
                {tr("Personal portfolio")}{" "}
              </span>
            </motion.a>
          </NavigationGroup>
        </motion.nav>
        <LanguageControl />
        <AppearanceControl value={appearance} onChange={setAppearance} />
        {!isMobile && (
          <motion.button
            {...controlFeedback(reduced)}
            className="collapse-control"
            aria-label={
              collapsed ? tr("Expand sidebar") : tr("Collapse sidebar")
            }
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            <span className="collapse-icon">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={collapsed ? "expand" : "collapse"}
                  initial={{
                    opacity: 0,
                    rotate: reduced ? 0 : -navigationDistance.iconRotation,
                  }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{
                    opacity: 0,
                    rotate: reduced ? 0 : navigationDistance.iconRotation,
                  }}
                  transition={transitionFor(reduced, "micro")}
                >
                  {collapsed ? (
                    <PanelLeftOpen size={18} />
                  ) : (
                    <PanelLeftClose size={18} />
                  )}
                </motion.span>
              </AnimatePresence>
            </span>
            {text(<>{tr("Collapse sidebar")} </>, isMobile, 42)}
            <span className="nav-tooltip" aria-hidden="true">
              {tr("Expand sidebar")}{" "}
            </span>
          </motion.button>
        )}
      </div>
    </LayoutGroup>
  );
  return (
    <motion.div
      data-motion-navigation
      className={
        "app-shell motion-navigation " + (collapsed ? "sidebar-collapsed" : "")
      }
      initial={false}
      animate={{ "--sidebar-width": width }}
      transition={transitionFor(reduced, "sidebar")}
    >
      <a className="skip-link" href="#main-content">
        {tr("Skip to main content")}{" "}
      </a>
      <motion.aside
        layoutRoot
        className="sidebar"
        aria-label={tr("Workspace sidebar")}
      >
        {contents()}
      </motion.aside>
      <header className="mobile-topbar">
        <span>
          <BrandMark />
          {tr("Merchant Intelligence")}{" "}
        </span>
        <motion.button
          {...controlFeedback(reduced)}
          ref={menuRef}
          className="icon-button"
          aria-label={tr("Open navigation")}
          aria-expanded={mobile}
          onClick={() => {
            setMobile(true);
          }}
        >
          <Menu size={22} />
        </motion.button>
      </header>
      <AnimatePresence initial={false}>
        {mobile && (
          <Dialog
            key="mobile-navigation"
            label={tr("Navigation menu")}
            onClose={() => setMobile(false)}
            className="mobile-nav-drawer"
            motionProps={{
              initial: {
                opacity: reduced ? 1 : 0,
                x: reduced ? 0 : -navigationDistance.drawer,
                "--nav-overlay-opacity": reduced ? 1 : 0,
              },
              animate: { opacity: 1, x: 0, "--nav-overlay-opacity": 1 },
              exit: {
                opacity: 0,
                x: reduced ? 0 : -navigationDistance.drawer,
                "--nav-overlay-opacity": 0,
              },
              transition: transitionFor(reduced, "drawer"),
            }}
          >
            {contents(true)}
          </Dialog>
        )}
      </AnimatePresence>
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
            <a href="https://m1n9yu2002.github.io/">
              {tr("Built by Mingyu Wang")}
            </a>
            {" · "}
            <a href="https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce">
              {tr("Olist ecommerce dataset")}
            </a>
            {" · "}
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
              CC BY-NC-SA 4.0
            </a>
          </span>
        </footer>
      </div>
    </motion.div>
  );
}

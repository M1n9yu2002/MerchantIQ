import { type ReactNode, useId } from "react";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import { ChevronDown } from "lucide-react";
import { tr } from "./i18n";
import { transitionFor } from "./navigation-motion";

function GroupPanel({ id, children }: { id: string; children: ReactNode }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.div
      id={id}
      className="nav-group-panel"
      inert={!present}
      aria-hidden={!present || undefined}
      initial={{ height: reduced ? "auto" : 0, opacity: reduced ? 1 : 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={transitionFor(reduced, "group")}
    >
      <div className="nav-group-items">{children}</div>
    </motion.div>
  );
}

/** Group preferences do not remove direct destinations in the icon-only sidebar. */
export function NavigationGroup({
  label,
  open,
  compact,
  activeLabel,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  compact: boolean;
  activeLabel?: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const reduced = useReducedMotion();
  return (
    <div
      className="nav-group"
      data-group={label}
      data-active-group={!!activeLabel || undefined}
    >
      {!compact && (
        <button
          className="nav-group-toggle"
          aria-expanded={open}
          aria-controls={id}
          aria-label={tr(label)}
          onClick={onToggle}
          onKeyDown={(e) => {
            if (
              (e.key === "ArrowRight" && !open) ||
              (e.key === "ArrowLeft" && open)
            ) {
              e.preventDefault();
              onToggle();
            }
          }}
        >
          <span>{tr(label)}</span>
          {!open && activeLabel && (
            <span className="nav-group-current">{tr(activeLabel)}</span>
          )}
          <motion.span
            aria-hidden="true"
            animate={{ rotate: open ? 0 : -90 }}
            transition={transitionFor(reduced, "micro")}
          >
            <ChevronDown size={12} />
          </motion.span>
        </button>
      )}
      {compact ? (
        <div id={id} className="nav-group-items">
          {children}
        </div>
      ) : (
        <AnimatePresence initial={false}>
          {open && (
            <GroupPanel key={id} id={id}>
              {children}
            </GroupPanel>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}

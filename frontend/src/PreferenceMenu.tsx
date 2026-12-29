import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useIsPresent,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";
import {
  transitionFor,
  navigationDistance,
  navigationFeedback,
  controlFeedback,
} from "./navigation-motion";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
function MenuSurface({ children, ...props }: HTMLMotionProps<"div">) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <motion.div
      {...props}
      data-motion-menu
      inert={!present || undefined}
      aria-hidden={!present || undefined}
      initial={{
        opacity: reduced ? 1 : 0,
        y: reduced ? 0 : navigationDistance.menu,
        scale: reduced ? 1 : navigationFeedback.menuScale,
      }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        y: reduced ? 0 : navigationDistance.menu,
        scale: reduced ? 1 : navigationFeedback.menuScale,
      }}
      transition={transitionFor(reduced, "menu")}
    >
      {children}
    </motion.div>
  );
}

type Option<T extends string> = { value: T; label: string; lang?: string };
export function PreferenceMenu<T extends string>({
  label,
  menuLabel,
  icon,
  value,
  options,
  onChange,
  compact = false,
}: {
  label: string;
  menuLabel: string;
  icon: ReactNode;
  value: T;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null),
    button = useRef<HTMLButtonElement>(null);
  const show = () => setOpen(true);
  const close = (restore = true) => {
    if (restore) button.current?.focus();
    setOpen(false);
  };
  useEffect(() => {
    if (!open) return;
    root.current
      ?.querySelector<HTMLButtonElement>('[role="menuitemradio"]')
      ?.focus();
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
      className={"preference-control " + (compact ? "preference-compact" : "")}
    >
      <motion.button
        {...controlFeedback(reduced)}
        ref={button}
        aria-label={label}
        aria-controls={open ? menuId : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show();
          }
        }}
      >
        {icon}
        <span className="preference-label">
          {options.find((option) => option.value === value)?.label}
        </span>
        <ChevronDown
          size={13}
          className="preference-chevron"
          aria-hidden="true"
        />
        <span className="nav-tooltip" aria-hidden="true">
          {label}
        </span>
      </motion.button>
      <LayoutGroup id={menuId}>
        <AnimatePresence initial={false}>
          {open && (
            <MenuSurface
              key="menu"
              className="preference-menu"
              role="menu"
              id={menuId}
              aria-label={menuLabel}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.stopPropagation();
                  e.preventDefault();
                  close();
                }
                if (["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
                  e.preventDefault();
                  const items = [
                      ...e.currentTarget.querySelectorAll<HTMLButtonElement>(
                        "button",
                      ),
                    ],
                    index = items.indexOf(
                      document.activeElement as HTMLButtonElement,
                    );
                  items[
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? items.length - 1
                        : (index +
                            (e.key === "ArrowDown" ? 1 : -1) +
                            items.length) %
                          items.length
                  ]?.focus();
                }
              }}
            >
              {options.map(({ value: id, label: optionLabel, lang }) => (
                <button
                  role="menuitemradio"
                  tabIndex={-1}
                  aria-checked={value === id}
                  lang={lang}
                  key={id}
                  onClick={() => {
                    onChange(id);
                    close();
                  }}
                >
                  <span>{optionLabel}</span>
                  <AnimatePresence initial={false}>
                    {value === id && (
                      <motion.span
                        layoutId="selected-option"
                        className="preference-check"
                        aria-hidden="true"
                        initial={{
                          opacity: 0,
                          scale: reduced ? 1 : navigationFeedback.checkScale,
                        }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={transitionFor(reduced, "indicator")}
                      >
                        <Check size={15} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              ))}
            </MenuSurface>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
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
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const root = useRef<HTMLDivElement>(null),
    button = useRef<HTMLButtonElement>(null);
  const show = () => {
    clearTimeout(timer.current);
    setClosing(false);
    setOpen(true);
  };
  const close = (restore = true) => {
    if (restore) button.current?.focus();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(false);
      setClosing(false);
      return;
    }
    setClosing(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 120);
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
      <button
        ref={button}
        aria-label={label}
        aria-controls={open ? menuId : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open && !closing ? close() : show())}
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
      </button>
      {open && (
        <div
          className={"preference-menu " + (closing ? "is-closing" : "")}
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
              {value === id && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

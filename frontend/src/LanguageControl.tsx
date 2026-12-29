import { useEffect, useRef, useState } from "react";
import { Languages, Check, ChevronDown } from "lucide-react";
import { tr, useLocale, setLocale, type Locale } from "./i18n";
export function LanguageControl({ compact = false }: { compact?: boolean }) {
  const locale = useLocale(),
    [open, setOpen] = useState(false);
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
      className={"language-control " + (compact ? "language-compact" : "")}
    >
      <button
        ref={button}
        aria-label={tr("Language")}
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
        <Languages size={18} />
        <span className="language-label">
          {locale === "en-GB" ? "English" : "繁體中文"}
        </span>
        <ChevronDown size={13} className="language-chevron" />
        <span className="nav-tooltip" aria-hidden="true">
          {tr("Language")}
        </span>
      </button>
      {open && (
        <div
          className={"language-menu " + (closing ? "is-closing" : "")}
          role="menu"
          aria-label={tr("Choose language")}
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
          {(
            [
              ["en-GB", "English"],
              ["zh-TW", "繁體中文"],
            ] as [Locale, string][]
          ).map(([id, label]) => (
            <button
              role="menuitemradio"
              aria-checked={locale === id}
              lang={id}
              key={id}
              onClick={() => {
                setLocale(id);
                close();
              }}
            >
              <span>{label}</span>
              {locale === id && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

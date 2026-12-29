import { useEffect, useState, useRef } from "react";
export function usePreference<T extends string | boolean>(
  key: string,
  initial: T,
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === null ? initial : JSON.parse(saved);
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Preferences still work for this session. */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
export function useAppearance() {
  const [appearance, setAppearance] = usePreference<
    "light" | "dark" | "system"
  >("mip-appearance", "system");
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        appearance === "system"
          ? media.matches
            ? "dark"
            : "light"
          : appearance;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [appearance]);
  return [appearance, setAppearance] as const;
}

/** Closing retains the native modal until its short exit finishes; navigation remains immediate. */
export function useDismiss(onClose: () => void) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    callback = useRef(onClose);
  callback.current = onClose;
  useEffect(() => () => clearTimeout(timer.current), []);
  const reset = () => {
    clearTimeout(timer.current);
    setClosing(false);
  };
  const dismiss = () => {
    if (closing) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      callback.current();
      return;
    }
    setClosing(true);
    timer.current = setTimeout(() => {
      callback.current();
      setClosing(false);
    }, 280);
  };
  return { closing, dismiss, reset };
}

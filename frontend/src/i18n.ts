import { useSyncExternalStore } from "react";
import { enGB, zhTW, type MessageKey } from "./messages";
export type Locale = "en-GB" | "zh-TW";
const reverseMessages = new Map<string, MessageKey>(
  [...Object.entries(enGB), ...Object.entries(zhTW)].map(([key, value]) => [
    value,
    key as MessageKey,
  ]),
);
const listeners = new Set<() => void>();
let locale: Locale = "en-GB";
try {
  const saved = localStorage.getItem("mqi-locale");
  if (saved === "zh-TW") locale = saved;
} catch {}
export const getLocale = () => locale;
export function setLocale(next: Locale) {
  locale = next;
  try {
    localStorage.setItem("mqi-locale", next);
  } catch {}
  document.documentElement.lang = next;
  for (const notify of listeners) notify();
}
export function useLocale() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getLocale,
    () => "en-GB" as Locale,
  );
}
/** Only known UI messages are localised. Source IDs, files and original technical evidence stay intact. */
export function tr(
  key: string,
  values: Record<string, string | number> = {},
): string {
  const canonical =
    key in enGB ? (key as MessageKey) : reverseMessages.get(key);
  let text = canonical
    ? locale === "zh-TW"
      ? zhTW[canonical]
      : enGB[canonical]
    : key;
  for (const [name, value] of Object.entries(values))
    text = text.replaceAll("{" + name + "}", String(value));
  const error = text.match(
    /^Data service returned (\d+)\. Please try again\.$/,
  );
  if (error && locale === "zh-TW")
    return tr("Data service returned {v0}. Please try again.", {
      v0: error[1],
    });
  return text;
}
export function sourceStatus(value: string) {
  const labels: Record<string, string> = {
    delivered: "Delivered",
    canceled: "Cancelled",
    shipped: "Shipped",
    unavailable: "Unavailable",
    invoiced: "Invoiced",
    processing: "Processing",
    created: "Created",
    approved: "Approved",
    running: "Running",
    succeeded: "Succeeded",
    failed: "Failed",
  };
  return tr(labels[value] ?? value);
}

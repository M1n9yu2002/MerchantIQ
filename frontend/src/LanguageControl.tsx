import { Languages } from "lucide-react";
import { tr, useLocale, setLocale } from "./i18n";
import { PreferenceMenu } from "./PreferenceMenu";

export function LanguageControl({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  return (
    <PreferenceMenu
      label={tr("Language")}
      menuLabel={tr("Choose language")}
      icon={<Languages size={18} aria-hidden="true" />}
      value={locale}
      options={[
        { value: "en-GB", label: "English", lang: "en-GB" },
        { value: "zh-TW", label: "繁體中文", lang: "zh-TW" },
      ]}
      onChange={setLocale}
      compact={compact}
    />
  );
}

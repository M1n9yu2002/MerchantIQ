import { SunMoon } from "lucide-react";
import { tr } from "./i18n";
import { PreferenceMenu } from "./PreferenceMenu";

type Appearance = "system" | "light" | "dark";
export function AppearanceControl({
  value,
  onChange,
}: {
  value: Appearance;
  onChange: (value: Appearance) => void;
}) {
  return (
    <PreferenceMenu
      label={tr("Appearance")}
      menuLabel={tr("Appearance")}
      icon={<SunMoon size={18} aria-hidden="true" />}
      value={value}
      options={[
        { value: "system", label: tr("System appearance") },
        { value: "light", label: tr("Light appearance") },
        { value: "dark", label: tr("Dark appearance") },
      ]}
      onChange={onChange}
    />
  );
}

"use client";

import { GlassTabs } from "@/components/liquid-glass";
import { useLocale } from "@/components/locale/locale-provider";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Language selector: a segmented control whose selection travels as a glass lens.
export function ThemeControl({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <GlassTabs<Locale>
      aria-label={t("language")}
      size="md"
      className={cn("shrink-0", className)}
      value={locale}
      onValueChange={setLocale}
      options={[
        { value: "vi", label: "VI", "aria-label": t("languageVi") },
        { value: "zh-TW", label: "繁中", "aria-label": t("languageZhTw") },
      ]}
    />
  );
}

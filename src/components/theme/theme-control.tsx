"use client";

import { GlassButtonGroup, GlassButtonGroupItem } from "@/components/liquid-glass";
import { useLocale } from "@/components/locale/locale-provider";
import { cn } from "@/lib/utils";

const selected = "rounded-full bg-moss text-white";

// Language selector: one body of glass, the chosen language filled with the brand colour.
export function ThemeControl({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <GlassButtonGroup aria-label={t("language")} className={cn("shrink-0", className)}>
      <GlassButtonGroupItem aria-label={t("languageVi")} aria-pressed={locale === "vi"} onClick={() => setLocale("vi")} className={cn("text-xs font-bold", locale === "vi" && selected)}>VI</GlassButtonGroupItem>
      <GlassButtonGroupItem aria-label={t("languageZhTw")} aria-pressed={locale === "zh-TW"} onClick={() => setLocale("zh-TW")} className={cn("text-xs font-bold", locale === "zh-TW" && selected)}>繁中</GlassButtonGroupItem>
    </GlassButtonGroup>
  );
}

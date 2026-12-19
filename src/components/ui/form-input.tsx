"use client";

import type { ComponentProps, ReactNode } from "react";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { useLocale } from "@/components/locale/locale-provider";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<typeof GlassInput>, "start" | "size"> & { icon?: ReactNode };

export function FormInput({ icon, placeholder, className, inputClassName, clearLabel, ...props }: Props) {
  const { t } = useLocale();
  return (
    <GlassInput
      size="lg"
      start={icon}
      className={cn("form-input w-full", className)}
      inputClassName={cn("text-ink", inputClassName)}
      placeholder={placeholder ?? t("inputPlaceholder")}
      clearLabel={clearLabel ?? t("clear")}
      {...props}
    />
  );
}

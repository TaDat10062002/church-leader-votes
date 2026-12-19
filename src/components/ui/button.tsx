"use client";

import type { ComponentProps } from "react";
import { GlassButton } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

/**
 * primary, danger: tinted glass in the brand / danger colour.
 * secondary, ghost: clear glass, which bends the page behind it.
 * soft: white tinted glass, for secondary actions on a dialog or sheet: once it draws, a glass pane
 * is see-through to the engine, so clear glass on it would bend the page under the pane instead.
 */
type Variant = "primary" | "secondary" | "ghost" | "danger" | "soft";
type Props = Omit<ComponentProps<typeof GlassButton>, "material"> & { variant?: Variant };

const tinted: Partial<Record<Variant, string>> = {
  primary: "bg-moss text-white",
  danger: "bg-[#d92d20] text-white",
  soft: "bg-white text-ink",
};

export function Button({ variant = "primary", size = "lg", className, ...props }: Props) {
  const tint = tinted[variant];
  return <GlassButton material={tint ? "tinted" : "clear"} size={size} className={cn(tint, className)} {...props} />;
}

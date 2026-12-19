"use client";

import type { ComponentProps } from "react";
import { GlassButton } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

const widths = { sm: "w-8", md: "w-10", lg: "w-12", xl: "w-16" } as const;

/** Round clear-glass button holding one icon; pass `aria-label`. */
export function IconButton({ size = "lg", className, ...props }: Omit<ComponentProps<typeof GlassButton>, "icon">) {
  return <GlassButton size={size} className={cn(widths[size], "!px-0", className)} {...props} />;
}

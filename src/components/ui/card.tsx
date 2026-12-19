"use client";

import type { ComponentProps, HTMLAttributes } from "react";
import { GlassCard } from "@/components/liquid-glass";
import { cn } from "@/lib/utils";

/** Frosted look without the glass engine, for items repeated in long lists. */
export const surfaceClassName = "border border-white/80 bg-white/70 text-foreground shadow-[0_1px_3px_rgba(15,23,42,.06)]";

/** A panel of liquid glass: it frosts and bends the page behind it. */
export function Card({ className, ...props }: ComponentProps<typeof GlassCard>) {
  return <GlassCard className={cn("rounded-3xl text-foreground", className)} {...props} />;
}

export function Surface({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl", surfaceClassName, className)} {...props} />;
}

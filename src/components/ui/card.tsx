"use client";

import type { ComponentProps, HTMLAttributes } from "react";
import { GlassCard } from "@/components/liquid-glass";
import type { GlassOptics } from "@/components/liquid-glass/glass-layer";
import { cn } from "@/lib/utils";

/** Frosted look without the glass engine, for items repeated in long lists. */
export const surfaceClassName = "border border-white/80 bg-white/70 text-foreground shadow-[0_1px_3px_rgba(15,23,42,.06)]";

/** A plain layout box that lets the page's colour through, for liquid glass to sit on (glass goes on the content, not the box). */
export const panelClassName = "rounded-3xl border border-white/70 bg-white/35 text-foreground shadow-[0_1px_3px_rgba(15,23,42,.05)]";

/**
 * Liquid glass: little tint and no frost, so the page shows sharp through it and the rounded
 * bezel at its rim bends it and splits its colours, with a shine along the rim.
 */
const LIQUID: GlassOptics = { bendMode: "bezel", rimShine: 0.9, borderColor: "#ffffff", borderAlpha: 0.55, saturation: 1.2 };
/** The same glass in the brand's blue, for something chosen. */
const LIQUID_SELECTED: GlassOptics = { ...LIQUID, tintColor: "#dbeafe", borderColor: "#93c5fd", borderAlpha: 0.9 };

type CardProps = ComponentProps<typeof GlassCard> & {
  /** `frosted` (default): readable over anything. `liquid`: clear glass that bends what is behind it. */
  look?: "frosted" | "liquid";
  /** With `liquid`: tinted in the brand's blue. */
  selected?: boolean;
};

/** A panel of liquid glass: it frosts (or, `liquid`, bends) the page behind it. */
export function Card({ className, look = "frosted", selected = false, ...props }: CardProps) {
  const liquid = look === "liquid" ? { tint: selected ? 0.7 : 0.4, blur: 0, optics: selected ? LIQUID_SELECTED : LIQUID } : {};
  return <GlassCard className={cn("rounded-3xl text-foreground", className)} {...liquid} {...props} />;
}

export function Surface({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl", surfaceClassName, className)} {...props} />;
}

export function Panel({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section className={cn(panelClassName, className)} {...props} />;
}

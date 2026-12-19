import type { HTMLAttributes } from "react";
import { surfaceClassName } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Decorative or textual chip; never introduces an interactive element. */
export function Chip({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} data-slot="chip" className={cn(surfaceClassName, className)} />;
}
